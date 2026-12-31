import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { enviarWhatsapp } from "../_shared/canais.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";
import { registrarNotificacao } from "../_shared/notificacoes.ts";
import { MensagemExternaSchema } from "../_shared/schemas.ts";

/**
 * `send-whatsapp` — registro real de WhatsApp (F181)
 *
 * Antes: `GenericPayloadSchema` + 501. O front dava a mensagem por enviada, nada saia e nada
 * ficava registrado. Agora a mensagem entra em `notificacoes` (tipo `whatsapp`) — a
 * caixa de entrada que a tela /notificacoes le — e a resposta diz o estado real do canal
 * externo.
 *
 * Canal externo: sai por `_shared/canais.ts` quando `WHATSAPP_TOKEN` e `WHATSAPP_PHONE_ID` estao nos
 * secrets. Sem eles a resposta e 503 com `canal_externo: "nao_configurado"` e a notificacao
 * continua visivel para quem opera o sistema. Nunca mais "enviado" sem envio.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const interno = veioDoInterno(req);
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, MensagemExternaSchema);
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
        return erro(req, 403, CODIGOS.FORBIDDEN, "usuario comum so envia mensagem para si mesmo");
      }
      if (dados.telefone) {
        return erro(req, 403, CODIGOS.FORBIDDEN, "usuario comum nao escolhe o telefone de destino");
      }
      destinatarios = [proprio];
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const ids = await registrarNotificacao(supabase, destinatarios, {
      canal: "whatsapp",
      titulo: dados.titulo,
      mensagem: dados.corpo ?? dados.titulo,
      url: dados.url,
      tag: dados.tag,
      referencia_tipo: dados.referencia_tipo,
      referencia_id: dados.referencia_id,
    });
    const envio = await enviarWhatsapp(
      {
        telefone: dados.telefone,
        texto: dados.corpo ?? dados.titulo,
        modelo: dados.modelo,
        componentes: dados.componentes,
      },
      (nome) => Deno.env.get(nome),
    );
    const enviado = envio.estado === "enviado";
    // trilha em integration_logs (best-effort, nunca derruba o envio)
    try {
      await supabase.from("integration_logs").insert({
        integration: "send-whatsapp",
        action: "whatsapp",
        request: { action: "whatsapp" },
        response: { ok: enviado, canal_externo: envio.estado, notificacoes: ids.length },
        status: enviado ? "success" : "error",
      });
    } catch { /* log best-effort */ }

    if (enviado) {
      return new Response(
        JSON.stringify({
          success: true,
          notificacoes: ids.length,
          canal_externo: envio.estado,
          provedor_id: envio.provedor_id,
        }),
        { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }
    const motivo = {
      nao_configurado: "Canal de WhatsApp sem provedor configurado.",
      sem_telefone: "Telefone de destino ausente ou invalido.",
      falhou: "O provedor de WhatsApp recusou ou nao respondeu.",
    }[envio.estado as "nao_configurado" | "sem_telefone" | "falhou"];
    return erro(
      req,
      envio.estado === "falhou" ? 502 : 503,
      CODIGOS.INTERNAL_ERROR,
      `${motivo} Notificacao registrada na caixa de entrada.`,
      { notificacoes: ids.length, canal_externo: envio.estado },
    );
  } catch (error) {
    return erroInterno(req, error, "send-whatsapp");
  }
});
