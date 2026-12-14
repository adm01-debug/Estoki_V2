import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";

const jsonResponse = (body: unknown, status = 200, request?: Request) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...getCorsHeaders(request), "Content-Type": "application/json" },
  });

const EmailAlertSchema = z.object({
  // `to` so e aceito de chamada INTERNA (service_role/cron, ex.: relatorios-agendados-enviar
  // repassando `relatorios_agendados.destinatarios`); chamada externa (sessao admin) nunca escolhe
  // destinatario -- ver ALERT_EMAIL_TO abaixo.
  to: z.union([z.string().email(), z.array(z.string().email()).min(1)]).optional(),
  subject: z.string().min(1).max(500).optional(),
  html: z.string().max(100000).optional(),
  tipo: z.string().max(100).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // Guarda de PAPEL, nao so de sessao: esta funcao manda e-mail para destinatario arbitrario com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  // Teto por admin chamador: sem isto, uma sessao admin comprometida ou um retry em laco dispara
  // e-mail sem limite pelo gateway do Resend.
  const rl = rateLimit(req, {
    key: "send-email-alert",
    ...RateLimitPresets.write,
    scope: aut.userId ?? undefined,
  });
  if (!rl.ok) return rateLimitResponse(rl, req);

  try {
    const parsed = EmailAlertSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        400,
        req,
      );
    }

    const { to, subject, html, tipo } = parsed.data;

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) {
      return jsonResponse({ error: "Email service not configured" }, 503, req);
    }

    // Chamada externa (sessao admin) nunca escolhe destinatario -- vai sempre para o endereco
    // fixo do servidor, pra `to` do corpo nao virar canal de phishing com o remetente oficial.
    let destinatarios: string[];
    if (aut.interno) {
      if (!to) {
        return jsonResponse(
          { error: "Validation failed", details: { to: ["Required"] } },
          400,
          req,
        );
      }
      destinatarios = Array.isArray(to) ? to : [to];
    } else {
      const alertEmailTo = Deno.env.get("ALERT_EMAIL_TO");
      if (!alertEmailTo) {
        return jsonResponse({ error: "ALERT_EMAIL_TO not configured" }, 503, req);
      }
      destinatarios = [alertEmailTo];
    }

    const response = await fetchExterno("https://api.resend.com/emails", {
      servico: "resend",
      timeoutMs: 15000,
      falharEmErroHttp: false,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        // Remetente configuravel: `onboarding@resend.dev` e o sandbox do Resend e so entrega
        // para o dono da conta. Com dominio verificado, RESEND_FROM troca por
        // "ESTOKI WMS <no-reply@dominio>" sem redeploy de codigo.
        from: Deno.env.get("RESEND_FROM") ?? "ESTOKI WMS <onboarding@resend.dev>",
        to: destinatarios,
        subject: subject || `[ESTOKI] Alerta - ${tipo || "Sistema"}`,
        html: html || `<h2>Alerta do ESTOKI WMS</h2><p>Tipo: ${tipo}</p>`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Resend error: ${response.status} - ${errorText}`);
      return jsonResponse({ error: "Failed to send email" }, 502, req);
    }

    const data = await response.json();
    return jsonResponse({ success: true, id: data.id }, 200, req);
  } catch (error) {
    return erroInterno(req, error, "send-email-alert");
  }
});
