import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erroInterno,
  ErroPublico,
  naoEncontrado,
  semPermissao,
} from "../_shared/envelope.ts";

/**
 * Além de gerar o backup (corpo vazio: cron e botão "Gerar backup"), aceita as ações de leitura
 * da tela `/admin/backups`: `{ "acao": "listar" }` e `{ "acao": "baixar", "nome": "backup_AAAA-MM-DD.json" }`.
 * Vivem aqui, e não numa função própria, porque o projeto está no limite de funções do plano.
 * O bucket privado `backups` não tem policy em `storage.objects`: o navegador não enxerga nada,
 * quem lê é esta função com `service_role`, depois de checar o papel admin.
 */
const BUCKET = "backups";
/** Link curto: o arquivo tem dados operacionais. */
const VALIDADE_LINK_SEGUNDOS = 60;
const LIMITE_LISTA = 500;

const BackupAdminSchema = z.discriminatedUnion("acao", [
  z.object({ acao: z.literal("listar") }),
  z.object({
    acao: z.literal("baixar"),
    // Só o formato que esta função gera: impede caminho arbitrário no bucket.
    nome: z.string().regex(/^backup_\d{4}-\d{2}-\d{2}(_\d+)?\.json$/, "Nome de backup inválido"),
  }),
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }

  // Backup é dump de tabelas operacionais: só admin (cron e chamada interna passam em
  // `exigirAdmin`). Antes bastava qualquer sessão logada.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // O arquivo (e o bucket) traz TODOS os tenants: admin de outro tenant nao gera, lista nem
    // baixa. So o admin do tenant padrao (a empresa dona da instalacao), o cron e o interno.
    if (aut.tenantId) {
      const { data: tenantPadrao, error: erroTenant } = await supabase.rpc("default_tenant_id");
      if (erroTenant) throw erroTenant;
      if (aut.tenantId !== tenantPadrao) {
        return semPermissao(req, ["admin"], "Backup disponível só para o admin do tenant principal");
      }
    }

    const bruto = await req.clone().json().catch(() => null);
    if (bruto && typeof bruto === "object" && "acao" in bruto) {
      const corpo = await corpoValidado(req, BackupAdminSchema);
      if (!corpo.ok) return corpo.resposta;
      const resposta = (dados: unknown) =>
        new Response(JSON.stringify(dados), {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });

      if (corpo.data.acao === "listar") {
        const { data, error } = await supabase.storage.from(BUCKET).list("", {
          limit: LIMITE_LISTA,
          sortBy: { column: "created_at", order: "desc" },
        });
        if (error) throw error;
        const backups = (data ?? [])
          .filter((o) => o.name.startsWith("backup_") && o.name.endsWith(".json"))
          .map((o) => ({
            nome: o.name,
            tamanhoBytes: Number(o.metadata?.size ?? 0),
            criadoEm: o.created_at ?? null,
          }));
        return resposta({ backups });
      }

      const { nome } = corpo.data;
      const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(nome, VALIDADE_LINK_SEGUNDOS, { download: nome });
      if (error || !data?.signedUrl) return naoEncontrado(req, "Backup não encontrado");
      return resposta({ url: data.signedUrl, nome, expiraEmSegundos: VALIDADE_LINK_SEGUNDOS });
    }

    // `recebimentos` nao existe (o recebimento real e `receivings`).
    const tables = ["posicoes_estoque", "eventos_triagem", "receivings", "lotes", "tarefas"];
    const backup: Record<string, unknown[]> = {};
    const falhas: string[] = [];

    for (const table of tables) {
      const { data, error } = await supabase.from(table).select("*").limit(50000);
      if (error) falhas.push(`${table}: ${error.message}`);
      backup[table] = data ?? [];
    }

    const backupData = {
      timestamp: new Date().toISOString(),
      tables: Object.keys(backup),
      counts: Object.fromEntries(Object.entries(backup).map(([k, v]) => [k, v.length])),
      data: backup,
    };

    // Salvar no storage
    const fileName = `backup_${new Date().toISOString().split("T")[0]}.json`;
    const { error: erroUpload } = await supabase.storage
      .from("backups")
      .upload(fileName, JSON.stringify(backupData), {
        contentType: "application/json",
        upsert: true,
      });
    if (erroUpload) throw erroUpload;

    if (falhas.length > 0) {
      // Backup parcial nao e backup: o job precisa falhar para alguem ver.
      // ErroPublico: a tela do admin precisa ler quais tabelas ficaram de fora.
      return erroInterno(
        req,
        new ErroPublico(
          "Backup parcial: o arquivo foi gravado, mas faltam tabelas (" + falhas.join("; ") + ")",
          500,
          CODIGOS.INTERNAL_ERROR,
        ),
        "backup-database",
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        fileName,
        tables: backupData.tables,
        counts: backupData.counts,
        falhas,
        timestamp: backupData.timestamp,
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    return erroInterno(
      req,
      error instanceof Error ? error.message : String(error),
      "backup-database",
    );
  }
});
