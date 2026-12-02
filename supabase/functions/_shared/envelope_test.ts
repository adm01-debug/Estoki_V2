import { assertEquals, assertNotEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { CODIGOS, naoImplementado, semPermissao, semSessao } from "./envelope.ts";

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
