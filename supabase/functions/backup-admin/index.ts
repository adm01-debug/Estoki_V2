/**
 * POST /backup-admin — lista os backups do bucket privado `backups` e gera link assinado de
 * download. Só admin: o bucket não tem policy em `storage.objects`, então o cliente do navegador
 * não enxerga nada; quem lê é esta função, com `service_role`, depois de checar o papel.
 *
 * Corpo: `{ "acao": "listar" }` ou `{ "acao": "baixar", "nome": "backup_AAAA-MM-DD.json" }`.
 * O backup é global (todas as tabelas, sem filtro de tenant) — hoje o banco tem 1 tenant.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  corpoValidado,
  erroInterno,
  metodoNaoPermitido,
  naoEncontrado,
} from "../_shared/envelope.ts";
import { withLogging } from "../_shared/logger.ts";

const BUCKET = "backups";
/** Link curto: o arquivo tem dados operacionais. */
const VALIDADE_LINK_SEGUNDOS = 60;
const LIMITE_LISTA = 500;

const BackupAdminSchema = z.discriminatedUnion("acao", [
  z.object({ acao: z.literal("listar") }),
  z.object({
    acao: z.literal("baixar"),
    // Só o formato que backup-database gera: impede caminho arbitrário no bucket.
    nome: z.string().regex(/^backup_\d{4}-\d{2}-\d{2}(_\d+)?\.json$/, "Nome de backup inválido"),
  }),
]);

function json(req: Request, corpo: unknown): Response {
  return new Response(JSON.stringify(corpo), {
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
  });
}

async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  try {
    const corpo = await corpoValidado(req, BackupAdminSchema);
    if (!corpo.ok) return corpo.resposta;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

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
      return json(req, { backups });
    }

    const { nome } = corpo.data;
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(nome, VALIDADE_LINK_SEGUNDOS, { download: nome });
    if (error || !data?.signedUrl) {
      return naoEncontrado(req, "Backup não encontrado");
    }
    return json(req, { url: data.signedUrl, nome, expiraEmSegundos: VALIDADE_LINK_SEGUNDOS });
  } catch (error) {
    return erroInterno(req, error, "backup-admin");
  }
}

Deno.serve(withLogging("backup-admin", handler));
