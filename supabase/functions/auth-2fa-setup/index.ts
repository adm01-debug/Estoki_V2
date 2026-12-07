import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { TwoFactorSetupSchema, validateInput } from "../_shared/schemas.ts";
import { rateLimit, rateLimitResponse, RateLimitPresets } from "../_shared/rate-limit.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }
  const rl = rateLimit(req, { key: "auth-2fa-setup", ...RateLimitPresets.auth });
  if (!rl.ok) return rateLimitResponse(rl, req);

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: req.headers.get("Authorization")! } } }
    );

    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      console.error("Auth error:", userError);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const v = validateInput(TwoFactorSetupSchema, body);
    if (!v.success) {
      return new Response(JSON.stringify({ error: v.error, details: v.details }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }
    const { action, factorId } = v.data;
    console.log("2FA Setup action:", action, "for user:", user.id);

    if (action === "enroll") {
      // Start MFA enrollment - generates TOTP secret
      const { data, error } = await supabaseClient.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Estoki TOTP",
      });

      if (error) {
        console.error("MFA enroll error:", error);
        return new Response(JSON.stringify({ error: error.message }), {
          status: 400,
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }

      console.log("MFA enrollment started, factor_id:", data.id);

      return new Response(
        JSON.stringify({
          success: true,
          factorId: data.id,
          qrCode: data.totp.qr_code,
          secret: data.totp.secret,
          uri: data.totp.uri,
        }),
        {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        }
      );
    }

    if (action === "list") {
      // List all MFA factors for the user
      const { data, error } = await supabaseClient.auth.mfa.listFactors();

      if (error) {
        console.error("MFA list error:", error);
        return new Response(JSON.stringify({ error: error.message }), {
          status: 400,
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({
          success: true,
          factors: data.totp || [],
          all: data.all || [],
        }),
        {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        }
      );
    }

    if (action === "unenroll") {
      if (!factorId) {
        return new Response(JSON.stringify({ error: "Factor ID required" }), {
          status: 400,
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }

      const { error } = await supabaseClient.auth.mfa.unenroll({ factorId });

      if (error) {
        console.error("MFA unenroll error:", error);
        return new Response(JSON.stringify({ error: error.message }), {
          status: 400,
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }

      console.log("MFA factor unenrolled:", factorId);

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("2FA Setup error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
