import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { RegisterSchema, validateInput } from "../_shared/schemas.ts";
import { rateLimit, rateLimitResponse, RateLimitPresets } from "../_shared/rate-limit.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  const rl = rateLimit(req, { key: "auth-register", ...RateLimitPresets.auth });
  if (!rl.ok) return rateLimitResponse(rl, req);
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers,
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    // Criar conta e ato de admin: sem esta guarda qualquer visitante com a chave publica do
    // site criava usuario, que o trigger handle_new_user promove a operador. Vem antes do
    // corpo para a prova do deploy-functions.yml (POST {} com a chave publica -> 401).
    if (!veioDoInterno(req)) {
      const usuarioId = await usuarioDaSessao(req);
      if (!usuarioId) {
        return new Response(JSON.stringify({ error: "sessao obrigatoria" }), { status: 401, headers });
      }
      const { data: papeis, error: erroPapel } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", usuarioId);
      if (erroPapel || !(papeis ?? []).some((p: { role: string }) => p.role === "admin")) {
        return new Response(JSON.stringify({ error: "apenas admin cria contas" }), { status: 403, headers });
      }
    }

    const body = await req.json();
    const validation = validateInput(RegisterSchema, body);
    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: validation.error, details: validation.details }),
        { status: 400, headers }
      );
    }

    const { email, password, nome } = validation.data;
    // createUser (admin) pula a verificacao por e-mail. Com email_confirm: true,
    // qualquer visitante criava conta ja confirmada sem nunca provar posse do
    // endereco. O app nao usa esta function (o cadastro real e auth.signUp em
    // AuthContext.tsx), entao ela fica fechada: sem confirmacao automatica.
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: false,
      user_metadata: { nome: nome || email.split("@")[0] },
    });
    if (error) throw error;

    return new Response(JSON.stringify({ user: data.user }), { headers });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 400, headers });
  }
});
