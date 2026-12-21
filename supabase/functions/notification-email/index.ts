// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

/** Envio de e-mail transacional pelo Resend, reaproveitando RESEND_API_KEY. */
const NotificationEmailSchema = z.object({
  to: z.union([z.string().email(), z.array(z.string().email()).min(1).max(50)]),
  subject: z.string().min(1).max(500).optional(),
  html: z.string().min(1).max(100000).optional(),
  text: z.string().max(50000).optional(),
  titulo: z.string().max(300).optional(),
  mensagem: z.string().max(50000).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  try {
    const parsed = await corpoValidado(req, NotificationEmailSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) {
      return erro(req, 503, "INTERNAL_ERROR", "Serviço de e-mail não configurado");
    }

    const html = dados.html ??
      (dados.mensagem
        ? `<h2>${dados.titulo ?? "ESTOKI WMS"}</h2><p>${dados.mensagem}</p>`
        : "<p>Notificação do ESTOKI WMS</p>");

    const resposta = await fetchExterno("https://api.resend.com/emails", {
      servico: "resend",
      timeoutMs: 15000,
      falharEmErroHttp: false,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        // Mesmo criterio de send-email-alert:78. `onboarding@resend.dev` e o sandbox do
        // Resend e so entrega para o dono da conta, entao fornecedor e destinatario
        // externo nunca recebiam. Com dominio verificado, RESEND_FROM resolve sem
        // redeploy de codigo.
        from: Deno.env.get("RESEND_FROM") ?? "ESTOKI WMS <onboarding@resend.dev>",
        to: Array.isArray(dados.to) ? dados.to : [dados.to],
        subject: dados.subject ?? dados.titulo ?? "[ESTOKI] Notificação",
        html,
        ...(dados.text ? { text: dados.text } : {}),
      }),
    });

    if (!resposta.ok) {
      console.error(
        `[notification-email] Resend ${resposta.status}: ${(await resposta.text()).slice(0, 300)}`,
      );
      return erro(req, 502, "INTERNAL_ERROR", "O serviço de e-mail recusou o envio");
    }

    const enviado = await resposta.json();
    return new Response(
      JSON.stringify({ success: true, function: "notification-email", id: enviado.id }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "notification-email");
  }
});
