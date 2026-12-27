// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";

/**
 * Upload de foto (multipart, campo `file`) para um bucket que existe no projeto.
 * Antes escrevia no bucket `images`, que não existe; a app usa `triagem-fotos`
 * (`src/hooks/useTriagemFotos.ts`, `src/components/conferencia/AssinaturaConferenciaDialog.tsx`).
 */
const BUCKETS = new Set(["triagem-fotos", "backups"]);
const MAX_BYTES = 10 * 1024 * 1024;
const TIPOS = new Set(["image/jpeg", "image/png", "image/webp", "image/heic"]);

function limparNome(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .slice(-80);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const formulario = await req.formData().catch(() => null);
    if (!formulario) {
      return semValidacao(req, { campo: ["file"] }, "Envie multipart/form-data com o campo `file`.");
    }
    const arquivo = formulario.get("file");
    if (!(arquivo instanceof File)) {
      return semValidacao(req, { campo: ["file"] }, "Campo `file` ausente ou inválido.");
    }
    if (!TIPOS.has(arquivo.type)) {
      return semValidacao(
        req,
        { tipos_aceitos: [...TIPOS] },
        `Tipo não aceito: ${arquivo.type || "desconhecido"}.`,
      );
    }
    if (arquivo.size > MAX_BYTES) {
      return semValidacao(req, { tamanho_bytes: [`${arquivo.size}`] }, "Arquivo acima de 10 MB.");
    }

    const bucket = String(formulario.get("bucket") ?? "triagem-fotos");
    if (!BUCKETS.has(bucket)) {
      return semValidacao(req, { buckets: [...BUCKETS] }, `Bucket não aceito: ${bucket}`);
    }

    const pastaInformada = String(formulario.get("folder") ?? "").replace(/[^a-zA-Z0-9/_-]/g, "");
    const autor = (await usuarioDaSessao(req)) ?? "anonimo";
    const caminho = [
      pastaInformada.replace(/^\/+|\/+$/g, "") || autor,
      `${Date.now()}-${limparNome(arquivo.name)}`,
    ]
      .filter(Boolean)
      .join("/");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { error: erroUpload } = await supabase.storage
      .from(bucket)
      .upload(caminho, arquivo, { contentType: arquivo.type, upsert: false });
    if (erroUpload) throw erroUpload;

    const url = supabase.storage.from(bucket).getPublicUrl(caminho).data.publicUrl;

    return new Response(
      JSON.stringify({
        success: true,
        bucket,
        path: caminho,
        url,
        tamanho_bytes: arquivo.size,
        tipo: arquivo.type,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "upload-image");
  }
});
