// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { usuarioDaSessao } from "../_shared/auth.ts";
import { semValidacao } from "../_shared/envelope.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { validateInput, WebAuthnRegisterVerifySchema } from "../_shared/schemas.ts";
import { resolveRp, verifyRegistrationCredential } from "../_shared/webauthn.ts";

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

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: sessao, error: authError } = await supabase.auth.admin.getUserById(sessaoUserId);

    if (authError || !sessao?.user) {
      return new Response(JSON.stringify({ error: "sessao obrigatoria" }), {
        status: 401,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const user = sessao.user;

    const __raw = await req.json();
    const __v = validateInput<z.infer<typeof WebAuthnRegisterVerifySchema>>(
      WebAuthnRegisterVerifySchema,
      __raw,
    );
    if (!__v.success) {
      return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    }
    const { credential, deviceName } = __v.data;

    if (
      !credential?.id || !credential?.response?.clientDataJSON ||
      !credential?.response?.attestationObject
    ) {
      return new Response(JSON.stringify({ error: "Invalid credential data" }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const { data: challengeData, error: challengeError } = await supabase
      .from("webauthn_challenges")
      .select("*")
      .eq("user_id", user.id)
      .eq("type", "registration")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (challengeError || !challengeData) {
      return new Response(JSON.stringify({ error: "Challenge not found or expired" }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    await supabase.from("webauthn_challenges").delete().eq("id", challengeData.id);

    if (new Date(challengeData.expires_at) < new Date()) {
      return new Response(JSON.stringify({ error: "Challenge expired" }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    // Verifica attestationObject + clientDataJSON contra o challenge salvo e extrai a chave
    // publica COSE. Sem isso qualquer string servia como public_key (comportamento antigo).
    const { rpId, expectedOrigin } = resolveRp(req);

    let verified;
    try {
      verified = await verifyRegistrationCredential({
        credential,
        expectedChallenge: challengeData.challenge,
        expectedOrigin,
        rpId,
      });
    } catch (verifyError: unknown) {
      const message = verifyError instanceof Error ? verifyError.message : "Verificacao falhou";
      return new Response(JSON.stringify({ error: `Registro rejeitado: ${message}` }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const { error: insertError } = await supabase.from("passkey_credentials").insert({
      user_id: user.id,
      credential_id: verified.credentialId,
      public_key: verified.publicKey,
      counter: verified.counter,
      device_name: deviceName || "Unknown Device",
      transports: verified.transports,
    });

    if (insertError) {
      console.error("Error storing credential:", insertError);
      if (insertError.code === "23505") {
        return new Response(JSON.stringify({ error: "This passkey is already registered" }), {
          status: 400,
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }
      throw insertError;
    }

    console.log("Passkey registered successfully for user:", user.id);

    return new Response(
      JSON.stringify({
        success: true,
        credentialId: verified.credentialId,
        message: "Passkey registered successfully",
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    console.error("Error verifying registration:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
