import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import { parseBody } from "../_shared/http.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";
import { EmailAlertSchema } from "../_shared/schemas.ts";

const jsonResponse = (body: unknown, status = 200, request?: Request) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...getCorsHeaders(request), "Content-Type": "application/json" },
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
    // Contrato unico de validacao (E-014/E-075): erro de schema sai no envelope padrao
    // (`VALIDATION_ERROR` + fieldErrors), igual as outras funcoes.
    const corpo = await parseBody(req, EmailAlertSchema);
    if (!corpo.ok) return corpo.resposta;

    const { to, subject, html, tipo } = corpo.data;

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
