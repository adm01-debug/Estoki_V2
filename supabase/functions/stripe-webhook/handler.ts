/**
 * Handler do webhook da Stripe (etapas E-030, E-034, E-036, E-040, E-041 e E-066 do PLANO_190).
 *
 * O QUE ESTAVA AQUI, medido em 02/12/2026 no `index.ts` anterior:
 *   - `exigirSessao(req)` (:12-13): exigia JWT de usuario. A Stripe nao manda JWT; todo evento real
 *     tomava 401 antes de qualquer verificacao. A rota nunca funcionou como webhook.
 *   - `GenericPayloadSchema` (:5): `z.record(z.unknown())` — qualquer objeto passava.
 *   - resposta `{ success: true, function: "stripe-webhook", ...v.data }` (:23-31): ecoava de volta
 *     o corpo recebido. Eco com `success: true` e pior que erro: quem integrou conclui que o evento
 *     foi processado.
 *   - `createClient` com `service_role` (:19-22) criado e NUNCA usado — nada era gravado.
 *
 * O QUE PASSA A VALER:
 *   1. Autenticacao e a ASSINATURA da Stripe (`Stripe-Signature`), verificada com
 *      `constructEventAsync` + `STRIPE_WEBHOOK_SECRET`. Segredo ausente RECUSA com 503 (nunca 200):
 *      e a regra de `_shared/webhooks.ts`, para "nao configurado" nao virar "autenticacao
 *      desligada". Por isso esta funcao NAO chama `exigirSessao` — a assinatura e a credencial.
 *   2. O corpo e lido como TEXTO antes de qualquer parse: a assinatura cobre bytes, e
 *      reserializar o JSON muda espacos e ordem de chave e invalidaria assinatura legitima.
 *   3. Idempotencia por `event.id` em `webhook_events` (UNIQUE(source, external_id)): replay
 *      devolve 200 `duplicate: true`, nao 4xx. A Stripe retenta 4xx/5xx por dias; punir reenvio
 *      correto e o jeito de transformar um evento duplicado em tempestade.
 *   4. Tipo de evento fora de `EVENTOS_TRATADOS` e gravado e marcado `ignorado`, com 200
 *      `ignored: true`.
 *
 * POR QUE ESTE ARQUIVO E SEPARADO DO `index.ts`: o `index.ts` so chama `Deno.serve`. Importar o
 * `index.ts` num teste subiria um servidor de verdade; importando este modulo o contract test
 * injeta o cliente do banco (`criarHandler(() => fake.client)`) e exercita a `Response` real, sem
 * rede e sem mock do caminho de assinatura — a assinatura dos testes e gerada com HMAC de verdade.
 */
import Stripe from "https://esm.sh/stripe@13.0.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import type { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import {
  ContratoStripeWebhook,
  ehEventoTratado,
  ORIGEM_STRIPE,
  type StripeEventoV1,
  StripeEventoV1Schema,
} from "../_shared/contracts/webhooks/stripe-webhook.v1.ts";
import {
  aplicarUpcasts,
  comHeadersDeVersao,
  HEADER_VERSAO_CONTRATO,
  resolveVersion,
  versaoNoPath,
} from "../_shared/contracts/registry.ts";
import { registrarVersaoAtendida } from "../_shared/contracts/telemetria.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  erro,
  erroInterno,
  metodoNaoPermitido,
  semValidacao,
  type ValidationDetails,
} from "../_shared/envelope.ts";
import { type Logger, withLogging } from "../_shared/logger.ts";
import {
  corpoExcedeLimite,
  limiteDeCorpoExcedido,
  opcoesWebhook,
  rateLimit,
  rateLimitResponse,
} from "../_shared/rate-limit.ts";
import {
  assinaturaRecusada,
  type ClienteEventos,
  exigirSegredo,
  FalhaEventoWebhook,
  falhaPersistencia,
  markProcessed,
  recordEvent,
  SegredoAusente,
  semSegredoConfigurado,
} from "../_shared/webhooks.ts";

/** Header em que a Stripe manda `t=<unix>,v1=<hmac>`. */
export const HEADER_ASSINATURA_STRIPE = "stripe-signature";

/** Nome da variavel de ambiente com o segredo do endpoint. O VALOR e posto pelo dono
 *  (`supabase secrets set`); aqui so o nome, nunca o valor. */
export const ENV_SEGREDO_STRIPE = "STRIPE_WEBHOOK_SECRET";

/** Janela anti-replay da assinatura, em segundos. Mesmo default da Stripe. */
export const TOLERANCIA_ASSINATURA_SEGUNDOS = 300;

/**
 * A chave de API nao e usada para verificar assinatura — `constructEventAsync` so faz HMAC. Passar
 * string vazia evita exigir `STRIPE_SECRET_KEY` num endpoint que nunca chama a API da Stripe (medido:
 * o construtor aceita chave vazia no stripe@13.0.0). `createFetchHttpClient` porque o cliente HTTP
 * padrao do stripe-node e o do Node e nao existe no Deno.
 */
const stripe = new Stripe("", {
  apiVersion: "2023-10-16",
  httpClient: Stripe.createFetchHttpClient(),
});

/** `crypto.subtle` do Deno: o provedor sincrono do stripe-node depende do `crypto` do Node. */
const provedorCripto = Stripe.createSubtleCryptoProvider();

export type FabricaCliente = () => ClienteEventos;

/** Cliente `service_role`: a tabela `webhook_events` e admin-only por RLS e o emissor nao tem sessao. */
export function criarClienteServico(): ClienteEventos {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  ) as unknown as ClienteEventos;
}

/**
 * Identificador da versao como ele e gravado em `webhook_events.version`, cuja convencao e `v1`
 * (DEFAULT da coluna em `20261202160000_WEBHOOK_events.sql:27`), enquanto o registry identifica a
 * versao por `"1"` (ADR 0003, decisao 2).
 */
function versaoNaColuna(versao: string): string {
  return `v${versao}`;
}

/**
 * `details` do 422 a partir do erro do Zod.
 *
 * `flatten().fieldErrors` sozinho perde justamente o aceite do E-034: o issue
 * `unrecognized_keys` de `.strict()` nao tem `path`, entao cai em `formErrors` e o corpo do 422
 * sairia com `details` vazio. Aqui os nomes dos campos desconhecidos vao em
 * `details.unrecognized_keys`, que e o que o emissor precisa para corrigir.
 */
export function detalhesDeZod(erroZod: z.ZodError): ValidationDetails {
  const detalhes: ValidationDetails = {};
  const { fieldErrors, formErrors } = erroZod.flatten();
  for (const [campo, mensagens] of Object.entries(fieldErrors)) {
    if (mensagens?.length) detalhes[campo] = mensagens;
  }
  const desconhecidos = erroZod.issues.flatMap((issue) =>
    issue.code === "unrecognized_keys" ? issue.keys : []
  );
  if (desconhecidos.length) detalhes.unrecognized_keys = desconhecidos;
  if (formErrors.length) detalhes.corpo = formErrors;
  return detalhes;
}

interface RespostaSucesso {
  success: true;
  received: true;
  /** `event.id` da Stripe — a chave de idempotencia que ela mesma mandou. */
  id: string;
  /** `webhook_events.id` da linha gravada, para achar o evento no painel do E-042. */
  stored_id: string;
  /** `true` = a Stripe reenviou um evento que ja estava gravado. Nada foi reprocessado. */
  duplicate: boolean;
  /** `true` = tipo fora de `EVENTOS_TRATADOS`; gravado para auditoria e marcado `ignorado`. */
  ignored: boolean;
}

function sucesso(req: Request, corpo: RespostaSucesso): Response {
  return new Response(JSON.stringify(corpo), {
    status: 200,
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
  });
}

/**
 * Monta o handler. `fabrica` existe para o contract test injetar o cliente do banco; em producao
 * o default cria o cliente `service_role` por requisicao.
 */
/**
 * Versao que a requisicao recusada pediu. `resolveVersion` ja barrou, entao a resposta nao carrega
 * detalhe; o header e a fonte, e o path so quando o contrato aceita `-v<N>` no sufixo.
 */
export function versaoVersaoRecusada(req: Request): string {
  const doHeader = (req.headers.get(HEADER_VERSAO_CONTRATO) ?? "").trim();
  if (doHeader) return doHeader;
  return versaoNoPath(req.url) ?? "desconhecida";
}

export function criarHandler(
  fabrica: FabricaCliente = criarClienteServico,
): (req: Request) => Promise<Response> {
  return withLogging("stripe-webhook", async (req: Request, log: Logger): Promise<Response> => {
    if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
    if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

    // E-040: balde por `webhook:stripe:<ip>`, para transportadora em retry nao gastar a cota da
    // cobranca, e teto de 256 KB conferido pelo `content-length` antes de ler o corpo.
    const limite = rateLimit(req, opcoesWebhook(ORIGEM_STRIPE));
    if (!limite.ok) return rateLimitResponse(limite, req);

    const corpoGrande = limiteDeCorpoExcedido(req);
    if (corpoGrande) return corpoGrande;

    // ADR 0003, decisao 5: a Stripe nao manda header customizado, entao o contrato aceita a versao
    // tambem pelo sufixo `-v<N>` do path. Sem header e sem sufixo, cai no default (versao "1").
    const versao = resolveVersion(req, ContratoStripeWebhook);
    if (!versao.ok) {
      // E-059: uma origem pedindo versao morta conta na serie — e o que mostra quem ficou para tras
      // depois de um sunset.
      registrarVersaoAtendida(ContratoStripeWebhook, versaoVersaoRecusada(req));
      return versao.resposta;
    }
    registrarVersaoAtendida(ContratoStripeWebhook, versao.data);
    const comVersao = (resposta: Response) => comHeadersDeVersao(resposta, versao.data.versao);

    try {
      let segredo: string;
      try {
        segredo = exigirSegredo(ENV_SEGREDO_STRIPE);
      } catch (e) {
        if (e instanceof SegredoAusente) return comVersao(semSegredoConfigurado(req, e));
        throw e;
      }

      const assinatura = req.headers.get(HEADER_ASSINATURA_STRIPE);
      if (!assinatura || assinatura.trim() === "") {
        return comVersao(
          assinaturaRecusada(req, {
            motivo: "ausente",
            detalhe: `header ${HEADER_ASSINATURA_STRIPE} ausente`,
          }),
        );
      }

      // Texto bruto: a assinatura e sobre bytes.
      const corpoBruto = await req.text();
      if (corpoExcedeLimite(corpoBruto)) {
        return comVersao(
          erro(req, 413, CODIGOS.VALIDATION_ERROR, "Corpo da requisição grande demais", {
            corpo: ["excede o limite de 262144 bytes"],
          }),
        );
      }

      let evento: unknown;
      try {
        evento = await stripe.webhooks.constructEventAsync(
          corpoBruto,
          assinatura,
          segredo,
          TOLERANCIA_ASSINATURA_SEGUNDOS,
          provedorCripto,
        );
      } catch (e) {
        // `constructEventAsync` verifica a assinatura e SO DEPOIS faz `JSON.parse`. Logo, um
        // SyntaxError aqui significa assinatura valida com corpo que nao e JSON — 400, nao 401.
        if (e instanceof SyntaxError) {
          log.warn("webhook.json_invalido", { erro: e.message });
          return comVersao(
            erro(req, 400, CODIGOS.INVALID_JSON, "Corpo da requisição não é JSON válido"),
          );
        }
        return comVersao(
          assinaturaRecusada(req, {
            motivo: "invalida",
            detalhe: e instanceof Error ? e.message : String(e),
          }),
        );
      }

      const validado = StripeEventoV1Schema.safeParse(evento);
      if (!validado.success) {
        return comVersao(
          semValidacao(req, detalhesDeZod(validado.error), "Evento da Stripe inválido"),
        );
      }

      // Com uma versao so a cadeia e vazia; a chamada fica para quando a v2 existir, para o
      // processamento continuar vendo um formato unico (ADR 0003, decisao 10).
      const canonico = aplicarUpcasts<StripeEventoV1>(
        ContratoStripeWebhook,
        versao.data.versao.versao,
        validado.data,
      );

      const supabase = fabrica();
      const tratado = ehEventoTratado(canonico.type);

      // E-041: campos da etapa num log so. O payload NAO entra: vai para a coluna `payload`.
      log.info("webhook.recebido", {
        source: ORIGEM_STRIPE,
        external_id: canonico.id,
        event_type: canonico.type,
        version: versao.data.versao.versao,
        version_origem: versao.data.origem,
        signature_valid: true,
        tratado,
      });

      try {
        const registrado = await recordEvent(supabase, {
          source: ORIGEM_STRIPE,
          externalId: canonico.id,
          eventType: canonico.type,
          version: versaoNaColuna(versao.data.versao.versao),
          payload: canonico,
          signatureValid: true,
        });

        // Replay: a linha original fica como esta. Remarcar o status sobrescreveria o resultado do
        // primeiro processamento e inflaria `tentativas` sem ninguem ter tentado de novo.
        if (registrado.duplicado) {
          log.info("webhook.duplicado", {
            source: ORIGEM_STRIPE,
            external_id: canonico.id,
            stored_id: registrado.id,
          });
          return comVersao(
            sucesso(req, {
              success: true,
              received: true,
              id: canonico.id,
              stored_id: registrado.id,
              duplicate: true,
              ignored: false,
            }),
          );
        }

        const marcacao = await markProcessed(supabase, registrado.id, {
          status: tratado ? "processado" : "ignorado",
        });
        if (!marcacao.encontrado) {
          log.warn("webhook.marcacao_sem_linha", { stored_id: registrado.id });
        }

        return comVersao(
          sucesso(req, {
            success: true,
            received: true,
            id: canonico.id,
            stored_id: registrado.id,
            duplicate: false,
            ignored: !tratado,
          }),
        );
      } catch (e) {
        // Banco recusou gravar: 503. Responder 200 sem gravar faria a Stripe dar o evento por
        // entregue e ele desapareceria.
        if (e instanceof FalhaEventoWebhook) return comVersao(falhaPersistencia(req, e));
        throw e;
      }
    } catch (e) {
      return comVersao(erroInterno(req, e, "stripe-webhook"));
    }
  });
}
