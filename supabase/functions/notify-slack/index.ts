// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

/**
 * Aviso no Slack via webhook.
 *
 * `webhook` do body so e aceito com o service role (cron/edge interna): quem
 * chama com sessao usa o SLACK_WEBHOOK_URL do ambiente, senao a funcao vira
 * proxy para qualquer URL externa.
 */
const NotifySlackSchema = z.object({
  channel: z.string().max(100).optional(),
  message: z.string().min(1).max(4000),
  webhook: z.string().url().max(2048).optional(),
  blocks: z.array(z.record(z.unknown())).max(50).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  try {
    const parsed = await corpoValidado(req, NotifySlackSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
    const doInterno = Boolean(token) && token === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const webhook = dados.webhook && doInterno
      ? dados.webhook
      : Deno.env.get("SLACK_WEBHOOK_URL") ?? "";

    if (!webhook) {
      return erro(
        req,
        503,
        "INTERNAL_ERROR",
        "Slack nao configurado: defina SLACK_WEBHOOK_URL ou envie `webhook` com o service role",
      );
    }

    const resposta = await fetchExterno(webhook, {
      servico: "slack",
      timeoutMs: 15000,
      falharEmErroHttp: false,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: dados.message,
        ...(dados.channel ? { channel: dados.channel } : {}),
        ...(dados.blocks ? { blocks: dados.blocks } : {}),
      }),
    });

    if (!resposta.ok) {
      const detalhe = await resposta.text();
      console.error(
        `[notify-slack] webhook respondeu ${resposta.status}: ${detalhe.slice(0, 300)}`,
      );
      return erro(req, 502, "INTERNAL_ERROR", "O Slack recusou o aviso");
    }

    return new Response(
      JSON.stringify({ success: true, function: "notify-slack", enviado: true }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "notify-slack");
  }
});
