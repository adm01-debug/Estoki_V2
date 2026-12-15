/**
 * Testes do registry de contratos (E-052 e E-053 do PLANO_190).
 *
 * Os contratos usados aqui sao de brinquedo, definidos no proprio arquivo de proposito: o teste
 * prova o MECANISMO. Os contratos reais (`contracts/webhooks/<nome>.ts`) tem os testes deles, e a
 * politica de todos eles e varrida por `registry_policy_test.ts`.
 */
import {
  assertEquals,
  assertNotEquals,
  assertStringIncludes,
  assertThrows,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import {
  aplicarUpcasts,
  CODIGO_VERSAO_NAO_SUPORTADA,
  comHeadersDeVersao,
  defineContract,
  DOC_DEPRECACAO_PADRAO,
  ehContrato,
  HEADER_VERSAO_CONTRATO,
  resolveVersion,
  sunsetHttpDate,
  versaoMaisAntigaAtiva,
} from "./registry.ts";

const DIA = 24 * 60 * 60 * 1000;
const noFuturo = (dias: number) => new Date(Date.now() + dias * DIA).toISOString();

// v1 e v2 ativas: o caso em que o default TEM de ser a v1, nao a mais nova.
const PedidoV1 = z.object({ cliente: z.string(), total: z.number() }).strict();
const PedidoV2 = z.object({
  cliente: z.string(),
  total: z.number(),
  moeda: z.string(),
}).strict();

const ContratoPedido = defineContract({
  nome: "pedido-brinquedo",
  versoes: [
    {
      versao: "1",
      schema: PedidoV1,
      status: "ativa",
      upcast: (dados: z.infer<typeof PedidoV1>) => ({ ...dados, moeda: "BRL" }),
    },
    { versao: "2", schema: PedidoV2, status: "ativa" },
  ],
});

// v1 depreciada com sunset no futuro: o caso dos headers de depreciacao.
const ContratoDepreciado = defineContract({
  nome: "depreciado-brinquedo",
  versoes: [
    {
      versao: "1",
      schema: PedidoV1,
      status: "depreciada",
      sunset: noFuturo(90),
      doc: "https://exemplo.test/docs/depreciacao",
      upcast: (dados: z.infer<typeof PedidoV1>) => ({ ...dados, moeda: "BRL" }),
    },
    { versao: "2", schema: PedidoV2, status: "ativa" },
  ],
});

const pedido = (headers: Record<string, string> = {}, url = "https://exemplo.test/pedido") =>
  new Request(url, { method: "POST", headers });

// --- Caso 1 do aceite: sem header -> default -------------------------------------------------

Deno.test("sem header, resolve a versao default (a mais antiga ativa)", () => {
  const r = resolveVersion(pedido(), ContratoPedido);
  if (!r.ok) throw new Error("deveria ter resolvido no default");

  assertEquals(r.data.versao.versao, "1");
  assertEquals(r.data.veioDoPadrao, true);
  assertEquals(r.data.origem, "padrao");
  assertEquals(r.data.headers[HEADER_VERSAO_CONTRATO], "1");
  // Sem depreciacao, nenhum dos tres headers de prazo aparece.
  assertEquals(r.data.headers["Deprecation"], undefined);
  assertEquals(r.data.headers["Sunset"], undefined);
  assertEquals(r.data.headers["Link"], undefined);
});

// --- Caso 2 do aceite: header valido --------------------------------------------------------

Deno.test("header valido resolve aquela versao e ela volta anunciada na resposta", async () => {
  const r = resolveVersion(pedido({ [HEADER_VERSAO_CONTRATO]: "2" }), ContratoPedido);
  if (!r.ok) throw new Error("a versao 2 existe e deveria resolver");

  assertEquals(r.data.versao.versao, "2");
  assertEquals(r.data.veioDoPadrao, false);
  assertEquals(r.data.origem, "header");

  const resposta = comHeadersDeVersao(
    new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    }),
    r.data.versao,
  );
  assertEquals(resposta.headers.get(HEADER_VERSAO_CONTRATO), "2");
  // Injetar header nao pode mexer no corpo nem no status.
  assertEquals(resposta.status, 201);
  assertEquals((await resposta.json()).success, true);
});

Deno.test("espaco em volta do header nao conta como versao diferente", () => {
  const r = resolveVersion(pedido({ [HEADER_VERSAO_CONTRATO]: "  2 " }), ContratoPedido);
  if (!r.ok) throw new Error("deveria aceitar a versao com espacos");
  assertEquals(r.data.versao.versao, "2");
});

// --- Caso 3 do aceite: header invalido -> 400 unsupported_version ----------------------------

Deno.test("versao desconhecida responde 400 UNSUPPORTED_VERSION, nao 422", async () => {
  const r = resolveVersion(pedido({ [HEADER_VERSAO_CONTRATO]: "9" }), ContratoPedido);
  if (r.ok) throw new Error("a versao 9 nao existe e nao deveria resolver");

  // 400 e proposital e diferente do 422 de validacao de corpo: o corpo nem foi lido.
  assertEquals(r.resposta.status, 400);
  assertNotEquals(r.resposta.status, 422);

  const corpo = await r.resposta.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.code, CODIGO_VERSAO_NAO_SUPORTADA);
  assertEquals(corpo.details.versao_recebida, "9");
  assertEquals(corpo.details.versoes_suportadas, ["1", "2"]);

  // Nada foi resolvido: anunciar uma versao aqui faria o cliente achar que foi atendido.
  assertEquals(r.resposta.headers.get(HEADER_VERSAO_CONTRATO), null);
  // Rastreabilidade igual a do envelope de erro.
  assertNotEquals(r.resposta.headers.get("x-request-id"), null);
});

Deno.test("versao em formato alheio (v2) tambem e 400, com a lista do que vale", async () => {
  const r = resolveVersion(pedido({ [HEADER_VERSAO_CONTRATO]: "v2" }), ContratoPedido);
  if (r.ok) throw new Error('"v2" nao e identificador declarado');
  assertEquals(r.resposta.status, 400);
  assertEquals((await r.resposta.json()).details.versoes_suportadas, ["1", "2"]);
});

// --- Caso 4 do aceite: depreciada -> Deprecation / Sunset / Link ------------------------------

Deno.test("versao depreciada responde com Deprecation, Sunset e Link", () => {
  const r = resolveVersion(pedido({ [HEADER_VERSAO_CONTRATO]: "1" }), ContratoDepreciado);
  if (!r.ok) throw new Error("versao depreciada continua atendendo, com aviso");

  const versaoUm = ContratoDepreciado.versoes[0];
  assertEquals(r.data.headers["Deprecation"], "true");
  assertEquals(r.data.headers["Sunset"], sunsetHttpDate(versaoUm.sunset ?? ""));
  // Sunset e HTTP-date (RFC 1123), nao ISO.
  assertStringIncludes(r.data.headers["Sunset"], "GMT");
  assertEquals(
    r.data.headers["Link"],
    '<https://exemplo.test/docs/depreciacao>; rel="deprecation"',
  );
  assertEquals(r.data.headers[HEADER_VERSAO_CONTRATO], "1");
});

Deno.test("sem doc proprio, o Link aponta para o runbook de sunset", () => {
  const contrato = defineContract({
    nome: "sem-doc-brinquedo",
    versoes: [
      {
        versao: "1",
        schema: PedidoV1,
        status: "depreciada",
        sunset: noFuturo(30),
        upcast: (dados: z.infer<typeof PedidoV1>) => ({ ...dados, moeda: "BRL" }),
      },
      { versao: "2", schema: PedidoV2, status: "ativa" },
    ],
  });
  const r = resolveVersion(pedido({ [HEADER_VERSAO_CONTRATO]: "1" }), contrato);
  if (!r.ok) throw new Error("deveria resolver a v1 depreciada");
  assertEquals(r.data.headers["Link"], `<${DOC_DEPRECACAO_PADRAO}>; rel="deprecation"`);
});

// --- Caso 5 (meu): o default NUNCA e a versao mais nova ---------------------------------------

Deno.test("com duas versoes ativas, o default e a mais antiga — nunca a canonica", () => {
  assertEquals(ContratoPedido.versaoPadrao, "1");
  assertEquals(ContratoPedido.versaoCanonica, "2");
  assertNotEquals(ContratoPedido.versaoPadrao, ContratoPedido.versaoCanonica);
  assertEquals(versaoMaisAntigaAtiva(ContratoPedido)?.versao, ContratoPedido.versaoPadrao);
});

Deno.test("quando a v1 ja esta depreciada, o default anda para a mais antiga AINDA ativa", () => {
  // Unico caso em que default e canonica coincidem sem quebrar ninguem: nao ha versao ativa
  // mais antiga para onde apontar.
  assertEquals(ContratoDepreciado.versaoPadrao, "2");
  assertEquals(versaoMaisAntigaAtiva(ContratoDepreciado)?.versao, "2");
});

// --- E-053: mecanismo de upcast ---------------------------------------------------------------

Deno.test("payload v1 valido, depois do upcast, passa no schema da v2", () => {
  const entradaV1 = { cliente: "ACME", total: 10 };
  assertEquals(PedidoV1.safeParse(entradaV1).success, true);
  // Antes do upcast o payload v1 NAO serve para a v2 — e por isso que o upcast existe.
  assertEquals(PedidoV2.safeParse(entradaV1).success, false);

  const canonico = aplicarUpcasts(ContratoPedido, "1", entradaV1);
  const validado = PedidoV2.safeParse(canonico);
  assertEquals(validado.success, true);
  assertEquals(validado.success && validado.data.moeda, "BRL");
});

Deno.test("upcast e cadeia: v1 atravessa v2 e chega na v3", () => {
  const V1 = z.object({ nome: z.string() }).strict();
  const V2 = z.object({ nome: z.string(), apelido: z.string() }).strict();
  const V3 = z.object({ nome: z.string(), apelido: z.string(), ativo: z.boolean() }).strict();

  const contrato = defineContract({
    nome: "cadeia-brinquedo",
    versoes: [
      {
        versao: "1",
        schema: V1,
        status: "ativa",
        upcast: (d: z.infer<typeof V1>) => ({ ...d, apelido: d.nome.toLowerCase() }),
      },
      {
        versao: "2",
        schema: V2,
        status: "ativa",
        upcast: (d: z.infer<typeof V2>) => ({ ...d, ativo: true }),
      },
      { versao: "3", schema: V3, status: "ativa" },
    ],
  });

  const canonico = aplicarUpcasts(contrato, "1", { nome: "ACME" });
  assertEquals(V3.safeParse(canonico).success, true);
  assertEquals(canonico, { nome: "ACME", apelido: "acme", ativo: true });
  // Pedir a propria canonica nao aplica upcast nenhum.
  assertEquals(aplicarUpcasts(contrato, "3", { nome: "x", apelido: "x", ativo: false }), {
    nome: "x",
    apelido: "x",
    ativo: false,
  });
});

Deno.test("upcast de versao que o contrato nao declara e erro de programacao", () => {
  assertThrows(
    () => aplicarUpcasts(ContratoPedido, "9", {}),
    Error,
    "nao declara a versao 9",
  );
});

// --- Alternativa por path (emissor que nao manda header custom, caso Stripe) -------------------

Deno.test("com origemDaVersao header-ou-path, o sufixo -v2 do path resolve a versao", () => {
  const contrato = defineContract({
    nome: "stripe-brinquedo",
    origemDaVersao: "header-ou-path",
    versoes: [
      {
        versao: "1",
        schema: PedidoV1,
        status: "ativa",
        upcast: (d: z.infer<typeof PedidoV1>) => ({ ...d, moeda: "BRL" }),
      },
      { versao: "2", schema: PedidoV2, status: "ativa" },
    ],
  });

  const porPath = resolveVersion(
    pedido({}, "https://exemplo.test/functions/v1/stripe-brinquedo-v2"),
    contrato,
  );
  if (!porPath.ok) throw new Error("o path declara a v2");
  assertEquals(porPath.data.versao.versao, "2");
  assertEquals(porPath.data.origem, "path");

  // Path sem sufixo continua caindo no default.
  const semSufixo = resolveVersion(
    pedido({}, "https://exemplo.test/functions/v1/stripe-brinquedo"),
    contrato,
  );
  if (!semSufixo.ok) throw new Error("deveria cair no default");
  assertEquals(semSufixo.data.versao.versao, "1");

  // O header continua tendo precedencia sobre o path.
  const comHeader = resolveVersion(
    pedido(
      { [HEADER_VERSAO_CONTRATO]: "1" },
      "https://exemplo.test/functions/v1/stripe-brinquedo-v2",
    ),
    contrato,
  );
  if (!comHeader.ok) throw new Error("header manda");
  assertEquals(comHeader.data.versao.versao, "1");
});

Deno.test("sem optar por path, o sufixo -v2 e ignorado (default, nao 400)", () => {
  const r = resolveVersion(
    pedido({}, "https://exemplo.test/functions/v1/pedido-brinquedo-v2"),
    ContratoPedido,
  );
  if (!r.ok) throw new Error("path nao e fonte de versao neste contrato");
  assertEquals(r.data.versao.versao, "1");
  assertEquals(r.data.origem, "padrao");
});

// --- defineContract barra as declaracoes que quebrariam emissor antigo -------------------------

Deno.test("depreciada sem sunset nao e declaravel", () => {
  assertThrows(
    () =>
      defineContract({
        nome: "x",
        versoes: [
          {
            versao: "1",
            schema: PedidoV1,
            status: "depreciada",
            upcast: (d: z.infer<typeof PedidoV1>) => d,
          },
          { versao: "2", schema: PedidoV2, status: "ativa" },
        ],
      }),
    Error,
    'esta depreciada sem "sunset"',
  );
});

Deno.test("versoes declaradas fora de ordem nao sao declaraveis", () => {
  assertThrows(
    () =>
      defineContract({
        nome: "x",
        versoes: [
          {
            versao: "2",
            schema: PedidoV2,
            status: "ativa",
            upcast: (d: z.infer<typeof PedidoV2>) => d,
          },
          { versao: "1", schema: PedidoV1, status: "ativa" },
        ],
      }),
    Error,
    "da mais antiga para a mais nova",
  );
});

Deno.test("a versao canonica nao pode nascer depreciada", () => {
  assertThrows(
    () =>
      defineContract({
        nome: "x",
        versoes: [{ versao: "1", schema: PedidoV1, status: "depreciada", sunset: noFuturo(10) }],
      }),
    Error,
    "nao pode estar depreciada",
  );
});

Deno.test("versao nao canonica sem upcast nao e declaravel", () => {
  assertThrows(
    () =>
      defineContract({
        nome: "x",
        versoes: [
          { versao: "1", schema: PedidoV1, status: "ativa" },
          { versao: "2", schema: PedidoV2, status: "ativa" },
        ],
      }),
    Error,
    'precisa declarar "upcast"',
  );
});

Deno.test("versao repetida nao e declaravel", () => {
  assertThrows(
    () =>
      defineContract({
        nome: "x",
        versoes: [
          {
            versao: "1",
            schema: PedidoV1,
            status: "ativa",
            upcast: (d: z.infer<typeof PedidoV1>) => d,
          },
          { versao: "1", schema: PedidoV2, status: "ativa" },
        ],
      }),
    Error,
    "declarada duas vezes",
  );
});

Deno.test("ehContrato distingue contrato de objeto qualquer", () => {
  assertEquals(ehContrato(ContratoPedido), true);
  assertEquals(ehContrato({ nome: "pedido", versoes: [] }), false);
  assertEquals(ehContrato(null), false);
  assertEquals(ehContrato("pedido"), false);
});
