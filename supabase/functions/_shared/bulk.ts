/**
 * Handler genérico das Edge Functions `bulk-*` (P2 #25).
 * Consolida CORS, validação Zod, client e erros — contratos inalterados.
 * Perf: client reutilizado por isolate + updates paralelos com concorrência limitada.
 */
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import type { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { getCorsHeaders } from "./cors.ts";
import { exigirAdmin } from "./auth.ts";
import { validateInput } from "./schemas.ts";
import { erroInterno, semValidacao } from "./envelope.ts";

/** Reutilizado entre requests do mesmo isolate — reduz latência de cold path. */
let cachedClient: SupabaseClient | null = null;
export function getServiceClient(): SupabaseClient {
  if (!cachedClient) {
    cachedClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
  }
  return cachedClient;
}

/** Executa `tasks` com no máximo `limit` promessas em voo simultaneamente. */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await fn(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

type Handler<S extends z.ZodTypeAny> = (
  data: z.infer<S>,
  supabase: SupabaseClient,
  req: Request
) => unknown | Promise<unknown>;

/** Cria o handler padrão: mesmos status codes e formatos de erro de antes. */
export function createBulkHandler<S extends z.ZodTypeAny>(schema: S, handler: Handler<S>) {
  return async (req: Request): Promise<Response> => {
    const cors = getCorsHeaders(req);
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

    // Escrita em massa com service role (BYPASSRLS): sem a guarda, qualquer portador
    // da chave publica apagava/alterava linhas de qualquer tabela da allowlist. Guarda
    // de PAPEL e nao so de sessao, porque bulk-delete apaga ate 500 linhas de uma vez
    // e sessao de operador nao deveria poder fazer isso.
    const aut = await exigirAdmin(req);
    if (aut instanceof Response) return aut;

    const headers = { ...cors, "Content-Type": "application/json" };
    try {
      const body = await req.json().catch(() => ({}));
      const v = validateInput(schema as unknown as z.ZodSchema<z.infer<S>>, body);
      if (!v.success) {
        return semValidacao(req, v.details, v.error);
      }
      const payload = await handler(v.data as z.infer<S>, getServiceClient(), req);
      return new Response(JSON.stringify(payload), { headers });
    } catch (error) {
      // Antes era 400: ensinava o cliente a reenviar um payload valido que falharia
      // sempre. Falha inesperada e 500.
      return erroInterno(req, error, "bulk");
    }
  };
}
