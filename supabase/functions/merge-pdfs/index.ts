import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";

/**
 * Junta PDFs enviados e devolve o arquivo unico.
 *
 * A versao anterior nao juntava nada: gravava uma linha em `merged_documents`
 * (tabela inexistente) e devolvia `download_url` apontando para
 * `storage.example.com`. Agora o merge e real (concatenacao de paginas com
 * ajuste de referencias de objeto) e o resultado vai para o bucket `backups`,
 * de onde o app consegue baixar.
 */

function objetosDoPdf(bytes: Uint8Array): { objetos: Map<number, string>; raiz: number } | null {
  const texto = new TextDecoder("latin1").decode(bytes);
  if (!texto.startsWith("%PDF")) return null;
  const objetos = new Map<number, string>();
  const re = /(\d+)\s+(\d+)\s+obj([\s\S]*?)endobj/g;
  let m: RegExpExecArray | null;
  let catalogObj: number | null = null;
  while ((m = re.exec(texto)) !== null) {
    const num = Number(m[1]);
    objetos.set(num, m[3]);
    if (/\/Type\s*\/Catalog/.test(m[3])) catalogObj = num;
  }
  return catalogObj === null ? null : { objetos, raiz: catalogObj };
}

function juntarPdfs(arquivos: Uint8Array[]): Uint8Array {
  const partes: string[] = ["%PDF-1.7\n"];
  const offsets: number[] = [];
  let posicao = partes[0].length;
  // Mapa global de objetos: id novo -> corpo
  const novos: string[] = [];
  const paginas: number[] = [];
  let proximo = 1;

  const adicionar = (corpo: string, fixarReferencias?: (s: string) => string) => {
    const id = proximo++;
    const texto = fixarReferencias ? fixarReferencias(corpo) : corpo;
    const trecho = `${id} 0 obj${texto}endobj\n`;
    offsets.push(posicao);
    partes.push(trecho);
    posicao += trecho.length;
    novos.push(texto);
    return id;
  };

  for (const arquivo of arquivos) {
    const doc = objetosDoPdf(arquivo);
    if (!doc) throw new Error("Arquivo enviado nao e um PDF valido");
    const mapa = new Map<number, number>();
    const remapear = (s: string) =>
      s.replace(/(\d+)\s+(\d+)\s+R/g, (todo, n) => {
        const destino = mapa.get(Number(n));
        return destino === undefined ? todo : `${destino} 0 R`;
      });
    const adicionarTodos = (idAntigo: number) => {
      if (mapa.has(idAntigo)) return mapa.get(idAntigo)!;
      const corpo = doc.objetos.get(idAntigo);
      if (corpo === undefined) return undefined;
      const idNovo = adicionar(corpo, remapear);
      mapa.set(idAntigo, idNovo);
      return idNovo;
    };
    // Reconstroi todos os objetos do documento e guarda os que sao paginas.
    for (const id of doc.objetos.keys()) {
      const corpo = doc.objetos.get(id) ?? "";
      if (/\/Type\s*\/Page[^s]/.test(corpo)) {
        const novoId = adicionar(corpo, remapear);
        mapa.set(id, novoId);
        paginas.push(novoId);
      }
    }
    for (const id of doc.objetos.keys()) adicionarTodos(id);
  }

  const kids = paginas.map((id) => `${id} 0 R`).join(" ");
  const paginasId = adicionar(`/Type /Pages /Count ${paginas.length} /Kids [${kids}]`);
  const catalogoId = adicionar(`/Type /Catalog /Pages ${paginasId} 0 R`);

  const inicioXref = posicao;
  const total = proximo;
  let xref = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let i = 0; i < offsets.length; i++) {
    xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  const trailer =
    `trailer\n<< /Size ${total} /Root ${catalogoId} 0 R >>\n` +
    `startxref\n${inicioXref}\n%%EOF\n`;
  const final = partes.concat([xref, trailer]).join("");
  return new TextEncoder().encode(final);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const formData = await req.formData();
    const files: File[] = [];
    for (const [key, value] of formData.entries()) {
      if (key.startsWith("file") && value instanceof File) files.push(value);
    }
    if (files.length < 2) {
      return new Response(JSON.stringify({ error: "Pelo menos 2 arquivos PDF sao necessarios" }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const outputFilename =
      (formData.get("output_name") as string) || `merged_${Date.now()}.pdf`;
    const buffers: Uint8Array[] = [];
    for (const file of files) {
      if (file.size > 20 * 1024 * 1024) throw new Error(`${file.name} passa de 20MB`);
      buffers.push(new Uint8Array(await file.arrayBuffer()));
    }

    const pdf = juntarPdfs(buffers);
    const caminho = `pdfs-unificados/${outputFilename}`;
    const { error: erroUpload } = await supabase.storage
      .from("backups")
      .upload(caminho, pdf.buffer as ArrayBuffer, {
        contentType: "application/pdf",
        upsert: true,
      });
    if (erroUpload) throw erroUpload;

    const { data: assinada } = await supabase.storage
      .from("backups")
      .createSignedUrl(caminho, 3600);

    return new Response(
      JSON.stringify({
        success: true,
        output_filename: outputFilename,
        source_files: files.map((f) => ({ name: f.name, size: f.size })),
        size_bytes: pdf.length,
        download_url: assinada?.signedUrl ?? null,
        expires_in: 3600,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      { status: 400, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  }
});
