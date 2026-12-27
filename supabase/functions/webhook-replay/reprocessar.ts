/**
 * Logica do `webhook-replay` (E-043). Separada do `index.ts` para o teste de contrato importar
 * `processarReplay` e chamar com `Request` de verdade, sem subir servidor.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirAdmin, type SeamsAutorizacao } from "../_shared/auth.ts";
import { comHeadersDeVersao, resolveVersion } from "../_shared/contracts/registry.ts";
import { ContratoWebhookReplay } from "../_shared/contracts/webhooks/webhook-replay.v1.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  erro,
  erroInterno,
  metodoNaoPermitido,
  semValidacao,
} from "../_shared/envelope.ts";
import type { Logger } from "../_shared/logger.ts";
import {
  assinarHmacSha256,
  lerCarrier,
  mensagemAssinada,
  nomeSegredoCarrier,
} from "../_shared/webhooks.ts";

/** Linha de `webhook_events` que o replay precisa. */
export interface EventoGravado {
  id: string;
  source: string;
  external_id: string | null;
  event_type: string;
  payload: unknown;
  status: string;
}

/** Minimo do cliente Supabase usado aqui — estrutural para o dublê do teste servir. */
export interface ClienteLeitura {
  from(tabela: string): {
    select(colunas: string): {
      eq(coluna: string, valor: string): {
        maybeSingle(): PromiseLike<{ data: unknown; error: { message: string } | null }>;
      };
    };
  };
}

export interface OpcoesReplay {
  cliente?: ClienteLeitura;
  /** Reenvio para o handler. Injetavel para o teste nao depender de rede. */
  enviar?: (url: URL, init: RequestInit) => Promise<Response>;
  lerEnv?: (nome: string) => string | undefined;
  /** Costuras da guarda de papel: o teste exercita o caminho de sessao sem consultar o banco. */
  seams?: SeamsAutorizacao;
}

/**
 * De `source` (como gravado em `webhook_events`) para a funcao que sabe processar aquele
 * payload, e como assinar o reenvio para ela.
 *
 * `webhook-receiver` e `shipping-track-webhook` ficam de fora de proposito: os dois so auditam
 * (nao tem efeito a reprocessar), entao reprocessa-los daria 200 sem mudar nada.
 */
export interface Destino {
  funcao: string;
  /** `false` = a origem nao usa o HMAC padrao do projeto. */
  assinatura: boolean;
  /** Nome da env var do segredo, ou o nome da transportadora (que vira `..._<CARRIER>`). */
  segredo?: string;
  porTransportadora?: boolean;
}

export function destinoDoEvento(source: string, payload: unknown): Destino | null {
  switch (source) {
    case "stripe":
      // A Stripe assina no formato dela (`t=...,v1=...`), que o replay nao consegue imitar sem o
      // evento original. Reenviar sem header esbarraria em 401 mesmo com o segredo certo.
      return { funcao: "stripe-webhook", assinatura: false };
    case "carrier":
    case "carrier-webhooks": {
      const carrier = lerCarrier(JSON.stringify(payload ?? {}));
      if (!carrier) return null;
      return {
        funcao: "carrier-webhooks",
        assinatura: true,
        segredo: carrier,
        porTransportadora: true,
      };
    }
    case "webhook-handler":
    case "interno":
      return { funcao: "webhook-handler", assinatura: true, segredo: "WEBHOOK_SECRET" };
    default:
      return null;
  }
}

export async function processarReplay(
  req: Request,
  log: Logger,
  opcoes: OpcoesReplay = {},
): Promise<Response> {
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const aut = await exigirAdmin(req, opcoes.seams);
  if (aut instanceof Response) return aut;

  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return erro(req, 400, CODIGOS.INVALID_JSON, "Corpo não é JSON válido");
  }
  // Versao do contrato antes do parse: sem header vem a mais antiga ativa (v1). Como a v1 e a
  // unica, o comportamento de quem ja chamava o replay nao muda -- ganha so o header de versao.
  const versaoContrato = resolveVersion(req, ContratoWebhookReplay);
  if (!versaoContrato.ok) return versaoContrato.resposta;
  const { versao } = versaoContrato.data;

  const validado = versao.schema.safeParse(corpo);
  if (!validado.success) {
    return semValidacao(
      req,
      Object.fromEntries(
        validado.error.issues.map((i) => [i.path.join(".") || "(raiz)", [i.message]]),
      ),
    );
  }

  const lerEnv = opcoes.lerEnv ?? ((nome: string) => Deno.env.get(nome));
  const enviar = opcoes.enviar ?? fetch;

  try {
    // O cast e o que evita a inferencia recursiva do cliente real (TS2589) nesta uniao: o
    // `ClienteLeitura` descreve exatamente o que este arquivo usa.
    const supabase: ClienteLeitura = opcoes.cliente ??
      (createClient(
        lerEnv("SUPABASE_URL") ?? "",
        lerEnv("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      ) as unknown as ClienteLeitura);

    // Leitura por service_role: quem separa quem de quem e a guarda `admin` acima, que verifica o
    // papel DENTRO do tenant da sessao. `webhook_events` nao tem `tenant_id`, entao o evento nao
    // carrega dono — o replay e operacao de infraestrutura, nao de um tenant.
    const { data, error } = await supabase
      .from("webhook_events")
      .select("id, source, external_id, event_type, payload, status")
      .eq("id", validado.data.event_id)
      .maybeSingle();
    // Colunas explicitas de proposito: o payload cru e o que interessa, e `*` traria o resto
    // sem uso para dentro da edge.
    if (error) return erro(req, 503, CODIGOS.DEPENDENCY_ERROR, "Não foi possível ler o evento");
    const evento = data as EventoGravado | null;
    if (!evento) {
      return erro(req, 404, CODIGOS.NOT_FOUND, "Evento de webhook não encontrado");
    }
    if (evento.status === "processado" || evento.status === "ignorado") {
      return erro(
        req,
        409,
        CODIGOS.CONFLICT,
        "Evento já concluído; o replay não teria efeito",
        { status: evento.status },
      );
    }
    if (evento.status === "recebido") {
      // `recebido` = ainda em processamento por outra invocacao. Reprocessar aqui duplicaria os
      // efeitos enquanto a original corre, justamente o que a idempotencia existe para impedir.
      return erro(
        req,
        409,
        CODIGOS.CONFLICT,
        "Evento ainda em processamento; aguarde o resultado antes de reprocessar",
        { status: evento.status },
      );
    }

    const destino = destinoDoEvento(evento.source, evento.payload);
    if (!destino) {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        `Origem "${evento.source}" não tem handler de reprocessamento`,
        { source: evento.source },
      );
    }

    // O payload volta EXATAMENTE como chegou. O handler original reconstroi o envelope dele a
    // partir disso; transformar aqui criaria um segundo formato de entrada.
    const corpoReenvio = typeof evento.payload === "string"
      ? evento.payload
      : JSON.stringify(evento.payload ?? {});
    const headers = new Headers({
      "Content-Type": "application/json",
      "x-estoki-replay": evento.id,
    });

    // `webhook-handler` roda `exigirSessaoOuCron` ANTES de validar o HMAC, entao o reenvio
    // precisa levar a credencial que aquele handler aceita. Repassar o `Authorization` do
    // chamador nao amplia nada: quem chegou aqui ja passou por `exigirAdmin`. O `x-cron-secret`
    // cobre o replay disparado por cron, que nao tem sessao.
    const autorizacao = req.headers.get("authorization");
    if (autorizacao) headers.set("authorization", autorizacao);
    const cronSecret = req.headers.get("x-cron-secret");
    if (cronSecret) headers.set("x-cron-secret", cronSecret);

    if (destino.assinatura) {
      const nomeSegredo = destino.porTransportadora
        ? nomeSegredoCarrier(destino.segredo ?? "")
        : (destino.segredo ?? "");
      const segredo = lerEnv(nomeSegredo);
      if (!segredo) {
        return erro(
          req,
          503,
          CODIGOS.DEPENDENCY_ERROR,
          `${nomeSegredo} ausente; sem ele o replay não tem como assinar`,
        );
      }
      const timestamp = String(Math.floor(Date.now() / 1000));
      headers.set("x-webhook-timestamp", timestamp);
      headers.set(
        "x-webhook-signature",
        await assinarHmacSha256(mensagemAssinada(timestamp, corpoReenvio), segredo),
      );
    }

    const base = lerEnv("SUPABASE_URL") ?? "";
    const url = new URL(
      base.replace(/\/$/, "").endsWith("/functions/v1")
        ? `${base.replace(/\/$/, "")}/${destino.funcao}`
        : `${base.replace(/\/$/, "")}/functions/v1/${destino.funcao}`,
    );

    // Prazo curto: o replay roda dentro do limite da edge, e handler pendurado consumiria a cota.
    const resposta = await enviar(url, {
      method: "POST",
      headers,
      body: corpoReenvio,
      signal: AbortSignal.timeout(20_000),
    });
    const texto = await resposta.text();
    let resultado: unknown = texto;
    try {
      resultado = texto ? JSON.parse(texto) : null;
    } catch {
      // handler respondeu algo que nao e JSON; devolvemos cru para diagnostico
    }

    const duplicado = (resultado as { duplicate?: unknown } | null)?.duplicate === true;
    log.info("webhook.replay", {
      event_id: evento.id,
      source: evento.source,
      destino: destino.funcao,
      handler_status: resposta.status,
      duplicado,
    });

    if (duplicado) {
      return erro(
        req,
        409,
        CODIGOS.CONFLICT,
        "O handler já tinha este evento gravado; nada foi reprocessado",
        { handler_status: resposta.status },
      );
    }
    if (!resposta.ok) {
      return erro(req, 502, CODIGOS.DEPENDENCY_ERROR, "O handler recusou o reenvio", {
        handler_status: resposta.status,
        resultado,
      });
    }

    return comHeadersDeVersao(
      new Response(
        JSON.stringify({
          success: true,
          event_id: evento.id,
          source: evento.source,
          destino: destino.funcao,
          handler_status: resposta.status,
          resultado,
        }),
        { status: 200, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      ),
      versao,
    );
  } catch (error) {
    return erroInterno(req, error, "webhook-replay");
  }
}
