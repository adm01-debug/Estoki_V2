import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { DeleteFileSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });

  // Guarda de PAPEL, nao so de sessao: esta funcao remove arquivo do storage com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof DeleteFileSchema>>(DeleteFileSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { path, bucket } = v.data;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { error } = await supabase.storage.from(bucket || "files").remove([path]);
    if (error) throw error;
    return new Response(JSON.stringify({ deleted: true }), { headers });
  } catch (error) {
    // Era 400 com `error.message` cru: exceção de servidor chegava ao cliente como
    // "você digitou errado" e vazava nome de tabela. `erroInterno` responde 500 do
    // envelope e manda a mensagem real só para o log.
    return erroInterno(req, error, "delete-file");
  }
});
