import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";
import { chavesVapid, enviarWebPush, registrarNotificacao } from "../_shared/notificacoes.ts";
import { NotificacaoEnvioSchema } from "../_shared/schemas.ts";

/**
 * `notification-push` — envio real de push (F181)
 *
 * Antes: validava com `GenericPayloadSchema` e devolvia 501 — o front dava a mensagem por
 * enviada e nada saia, nada ficava registrado. Agora a notificacao vira linha em `notificacoes`
 * (tipo `push`) e o Web Push sai de verdade por `_shared/notificacoes.ts`.
 *
 * `notification-push` e `notification-push`/`send-push` foram triplicata: o mesmo envio escrito tres
 * vezes. Este arquivo mantem o nome que o front ja chama; o envio e um so.
 *
 * Acesso: usuario comum so envia para si; service role/cron (`veioDoInterno`) para qualquer um.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const interno = veioDoInterno(req);
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, NotificacaoEnvioSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    let destinatarios: string[];
    if (interno) {
      destinatarios = dados.user_ids ?? (dados.user_id ? [dados.user_id] : []);
      if (destinatarios.length === 0) {
        return semValidacao(req, {
          user_id: ["informe user_id ou user_ids"],
          user_ids: ["informe user_id ou user_ids"],
        });
      }
    } else {
      const proprio = await usuarioDaSessao(req);
      if (!proprio) return erro(req, 401, CODIGOS.UNAUTHORIZED, "sessao obrigatoria");
      if (dados.user_id && dados.user_id !== proprio) {
        return erro(req, 403, CODIGOS.FORBIDDEN, "usuario comum so envia push para si mesmo");
      }
      destinatarios = [proprio];
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const ids = await registrarNotificacao(supabase, destinatarios, {
      canal: "push",
      titulo: dados.titulo,
      mensagem: dados.corpo ?? dados.titulo,
      url: dados.url,
      tag: dados.tag,
      referencia_tipo: dados.referencia_tipo,
      referencia_id: dados.referencia_id,
    });

    const chaves = chavesVapid((nome) => Deno.env.get(nome));
    if (!chaves) {
      // trilha em integration_logs (best-effort, nunca derruba o envio)
    try {
      await supabase.from("integration_logs").insert({
        integration: "notification-push",
        action: "push",
        request: { action: "push" },
        response: { ok: false, error: "VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY ausentes", notificacoes: ids.length },
        status: "error",
      });
    } catch { /* log best-effort */ }
      return erro(
        req,
        503,
        CODIGOS.INTERNAL_ERROR,
        "Push nao configurado (VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY). Notificacao registrada na caixa de entrada.",
        { notificacoes: ids.length },
      );
    }

    const resumo = await enviarWebPush(
      supabase,
      destinatarios,
      { titulo: dados.titulo, corpo: dados.corpo, url: dados.url, tag: dados.tag },
      chaves,
    );
    try {
      await supabase.from("integration_logs").insert({
        integration: "notification-push",
        action: "push",
        request: { action: "push" },
        response: {
          ok: resumo.estado !== "falhou",
          ...resumo,
          ...(resumo.estado === "falhou" ? { error: "todas as assinaturas falharam" } : {}),
        },
        status: resumo.estado === "falhou" ? "error" : "success",
      });
    } catch { /* log best-effort */ }

    return new Response(
      JSON.stringify({
        success: resumo.estado !== "falhou",
        function: "notification-push",
        notificacoes: ids.length,
        total: resumo.enviados + resumo.expiradas + resumo.falhas,
        enviados: resumo.enviados,
        expiradas: resumo.expiradas,
        falhas: resumo.falhas,
        push: resumo.estado,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "notification-push");
  }
});
