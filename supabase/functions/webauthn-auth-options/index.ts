// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { usuarioDaSessao } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { validateInput, WebAuthnAuthOptionsSchema } from "../_shared/schemas.ts";
import { buildAuthenticationOptions, resolveRp } from "../_shared/webauthn.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const sessaoUserId = await usuarioDaSessao(req);
  if (!sessaoUserId) {
    return new Response(JSON.stringify({ error: "sessao obrigatoria" }), {
      status: 401,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }

  // Guarda de sessao real: a checagem de prefixo Bearer aceitava a chave publica do site
  // como se fosse sessao, e qualquer visitante pedia as opcoes de qualquer email.

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const __raw = await req.json();
    const __v = validateInput<z.infer<typeof WebAuthnAuthOptionsSchema>>(
      WebAuthnAuthOptionsSchema,
      __raw,
    );
    if (!__v.success) {
      return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    }
    const { email } = __v.data;

    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const { data: authUser, error: authError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", sessaoUserId)
      .ilike("email", email)
      .single();

    if (authError || !authUser) {
      return new Response(JSON.stringify({ error: "No passkeys registered for this user" }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const userId = authUser.id;

    const { data: credentials, error: credError } = await supabase
      .from("passkey_credentials")
      .select("credential_id, public_key, transports")
      .eq("user_id", userId);

    if (credError || !credentials?.length) {
      return new Response(JSON.stringify({ error: "No passkeys registered for this user" }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const { rpId } = resolveRp(req);

    // generateAuthenticationOptions produz challenge base64url (32 bytes) e allowCredentials no
    // formato PublicKeyCredentialRequestOptionsJSON. Antes o retorno vinha achatado e sem
    // "options", então o cliente sempre caía em "Resposta inválida do servidor".
    const options = await buildAuthenticationOptions({
      rpId,
      allowCredentials: credentials.map((cred) => ({
        id: cred.credential_id,
        transports: cred.transports ?? ["internal"],
      })),
    });

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    const { data: challengeData, error: challengeError } = await supabase
      .from("webauthn_challenges")
      .insert({
        user_id: userId,
        challenge: options.challenge,
        type: "authentication",
        expires_at: expiresAt,
      })
      .select("id")
      .single();

    if (challengeError || !challengeData) {
      return new Response(JSON.stringify({ error: "Failed to create challenge" }), {
        status: 500,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ options, challengeId: challengeData.id, userId }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
