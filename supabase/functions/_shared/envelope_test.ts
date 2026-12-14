import { assertEquals, assertNotEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  CODIGOS,
  erroInterno,
  naoImplementado,
  semPermissao,
  semSessao,
} from "./envelope.ts";
import { ErroExterno } from "./fetch-resiliente.ts";

const pedido = () => new Request("https://exemplo.test/x", { method: "POST" });

// `naoImplementado` existe porque 87 funcoes do repo respondem `success: true` com o eco do corpo
// (medido por scripts/edge-functions/medir-stubs.mjs). Um eco com sucesso faz o front dar a acao
// por feita. O contrato deste helper e o oposto: dizer que nao aconteceu.
Deno.test("naoImplementado responde 501 e NAO diz sucesso", async () => {
  const res = naoImplementado(pedido(), "Revogação de sessão ainda não foi construída.");
  assertEquals(res.status, 501);

  const corpo = await res.json();
  assertEquals(corpo.success, false, "o campo que o front olha nao pode dizer sucesso");
  assertEquals(corpo.code, CODIGOS.NOT_IMPLEMENTED);
  assertEquals(corpo.error, "Revogação de sessão ainda não foi construída.");
});

Deno.test("naoImplementado leva em details.falta o que precisa ser construido", async () => {
  const res = naoImplementado(pedido(), "Não construída.", "precisa de migration em auth.sessions");
  const corpo = await res.json();
  assertEquals(corpo.details?.falta, "precisa de migration em auth.sessions");
});

Deno.test("sem o motivo, naoImplementado nao inventa details", async () => {
  const res = naoImplementado(pedido(), "Não construída.");
  const corpo = await res.json();
  assertEquals(corpo.details, undefined);
});

// NOT_IMPLEMENTED tem de ser distinguivel de "sem sessao" e de "sem permissao": sao tres decisoes
// diferentes no front (logar de novo / pedir acesso / a capacidade nao existe).
Deno.test("501 nao se confunde com 401 nem com 403", async () => {
  const naoImpl = naoImplementado(pedido(), "x");
  const semSes = semSessao(pedido());
  const semPerm = semPermissao(pedido(), ["admin"]);

  assertEquals([naoImpl.status, semSes.status, semPerm.status], [501, 401, 403]);

  const [a, b, c] = await Promise.all([naoImpl.json(), semSes.json(), semPerm.json()]);
  assertEquals(a.code, CODIGOS.NOT_IMPLEMENTED);
  assertEquals(b.code, CODIGOS.UNAUTHORIZED);
  assertEquals(c.code, CODIGOS.FORBIDDEN);
  assertNotEquals(a.code, b.code);
  assertNotEquals(a.code, c.code);
});

// E-107: falha de terceiro tem de sair como 502/504, nao como 500. Sem isto, provedor lento ficava
// indistinguivel de bug nosso e o front pedia "erro interno" em vez de "tente de novo".
Deno.test("erroInterno mapeia timeout do terceiro (504) para 504", async () => {
  const res = erroInterno(pedido(), new ErroExterno("openai", 504, "sem resposta em 10000ms"), "x");
  assertEquals(res.status, 504);
  const corpo = await res.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.code, CODIGOS.DEPENDENCY_ERROR);
  assertEquals(corpo.error, "openai indisponível no momento");
  assertEquals(corpo.details?.servico, "openai");
});

Deno.test("erroInterno mapeia 5xx do terceiro para 502 e nao vaza o corpo de terceiro", async () => {
  const res = erroInterno(
    pedido(),
    new ErroExterno("correios", 503, "token=segredo no corpo"),
    "x",
  );
  assertEquals(res.status, 502);
  const texto = await res.text();
  assertEquals(texto.includes("segredo"), false);
});

Deno.test("erroInterno continua 500 para excecao desconhecida", async () => {
  const res = erroInterno(pedido(), new Error("boom"), "x");
  assertEquals(res.status, 500);
});
