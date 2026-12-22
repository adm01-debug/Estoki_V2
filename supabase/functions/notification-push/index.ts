import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { chavesVapidDoAmbiente, enviarPush, type AssinaturaPush } from "../_shared/webpush.ts";

/**
 * Envia notificacao Web Push para as inscricoes ativas.
 *
 * Substitui o envelope vazio que existia aqui (`success: true, function:
 * "notification-push"`, sem envio nenhum). A criptografia aes128gcm e o JWT
 * VAPID vivem em `_shared/webpush.ts`.
 *
 * Regras de acesso:
 *  - usuario comum so envia para si mesmo (`user_id` forcado a propria sessao);
 *  - service role / cron (`veioDoInterno`) pode enviar para qualquer usuario,
 *    que e o caso de alerta de estoque e aviso de operacao.
 *
 * Assinatura respondida com 404/410 significa navegador desinstalado/site
 * limpo: a linha e marcada `ativo = false` para nao tentar de novo.
 */
const NotificationPushSchema = z.object({
  user_id: z.string().uuid().optional(),
  user_ids: z.array(z.string().uuid()).min(1).max(500).optional(),
  titulo: z.string().min(1).max(200),
  corpo: z.string().max(2000).optional(),
  url: z.string().max(500).optional(),
  tag: z.string().max(100).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const interno = veioDoInterno(req);
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, NotificationPushSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const chaves = chavesVapidDoAmbiente((nome) => Deno.env.get(nome));
    if (!chaves) {
      return erro(req, 503, "INTERNAL_ERROR", "Push nao configurado (VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY)");
    }

    let destinatarios: string[];
    if (interno) {
      destinatarios = dados.user_ids ?? (dados.user_id ? [dados.user_id] : []);
      if (destinatarios.length === 0) {
        return erro(req, 400, "VALIDATION_ERROR", "informe user_id ou user_ids");
      }
    } else {
      const proprio = await usuarioDaSessao(req);
      if (!proprio) return erro(req, 401, "UNAUTHORIZED", "sessao obrigatoria");
      if (dados.user_id && dados.user_id !== proprio) {
        return erro(req, 403, "FORBIDDEN", "usuario comum so envia push para si mesmo");
      }
      destinatarios = [proprio];
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: inscricoes, error } = await supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth")
      .in("user_id", destinatarios)
      .eq("ativo", true)
      .limit(2000);
    if (error) throw error;

    if (!inscricoes?.length) {
      return new Response(
        JSON.stringify({ success: true, function: "notification-push", enviados: 0, total: 0 }),
        { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }

    const mensagem = { titulo: dados.titulo, corpo: dados.corpo, url: dados.url, tag: dados.tag };
    const morte: string[] = [];
    const falhas: { id: string; status: number; motivo: string }[] = [];
    let enviados = 0;

    for (const inscricao of inscricoes) {
      const assinatura: AssinaturaPush = {
        endpoint: inscricao.endpoint,
        p256dh: inscricao.p256dh,
        auth: inscricao.auth,
      };
      const resultado = await enviarPush(assinatura, mensagem, chaves);
      if (resultado.ok) {
        enviados += 1;
        continue;
      }
      if (resultado.expirada) morte.push(inscricao.id);
      else falhas.push({ id: inscricao.id, status: resultado.status, motivo: resultado.motivo });
    }

    const agora = new Date().toISOString();
    if (morte.length) {
      await supabase
        .from("push_subscriptions")
        .update({ ativo: false, ultima_falha_em: agora, ultimo_erro: "endpoint expirado (404/410)" })
        .in("id", morte);
    }
    const ok = inscricoes.map((i) => i.id).filter((id) => !morte.includes(id) && !falhas.some((f) => f.id === id));
    if (ok.length) {
      await supabase
        .from("push_subscriptions")
        .update({ ultimo_sucesso_em: agora, ultimo_erro: null })
        .in("id", ok);
    }
    for (const falha of falhas) {
      await supabase
        .from("push_subscriptions")
        .update({ ultima_falha_em: agora, ultimo_erro: `${falha.status}: ${falha.motivo}`.slice(0, 400) })
        .eq("id", falha.id);
    }

    return new Response(
      JSON.stringify({
        success: enviados > 0 || inscricoes.length === 0,
        function: "notification-push",
        total: inscricoes.length,
        enviados,
        expiradas: morte.length,
        falhas: falhas.length,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "notification-push");
  }
});
