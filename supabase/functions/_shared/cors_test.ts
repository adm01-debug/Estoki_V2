// Prova que o CORS nao reflete origem arbitraria e que APP_ORIGINS manda na lista.
// Sem isso, o site em producao recebia a origem do Lovable e o navegador bloqueava a resposta.

import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { getCorsHeaders, origensPermitidas } from "./cors.ts";

function comAppOrigins(valor: string | null): void {
  if (valor === null) Deno.env.delete("APP_ORIGINS");
  else Deno.env.set("APP_ORIGINS", valor);
}

function pedido(origin?: string): Request {
  return new Request("https://edge.test", origin ? { headers: { Origin: origin } } : {});
}

Deno.test("cors: origem conhecida e refletida", () => {
  comAppOrigins(null);
  assertEquals(getCorsHeaders(pedido("https://estoki.app"))["Access-Control-Allow-Origin"], "https://estoki.app");
  assertEquals(
    getCorsHeaders(pedido("https://estoki-v2.vercel.app"))["Access-Control-Allow-Origin"],
    "https://estoki-v2.vercel.app",
  );
});

Deno.test("cors: origem desconhecida nao e refletida", () => {
  comAppOrigins(null);
  const h = getCorsHeaders(pedido("https://atacante.test"));
  assert(h["Access-Control-Allow-Origin"] !== "https://atacante.test");
  assertEquals(h["Access-Control-Allow-Origin"], origensPermitidas()[0]);
});

Deno.test("cors: estoki-main (projeto Vercel apagado) nao e refletido", () => {
  // O projeto foi removido do team em 04/12/2026; o subdominio *.vercel.app fica livre para
  // qualquer conta da Vercel, entao nao pode continuar na lista de origens confiaveis.
  comAppOrigins(null);
  assert(!origensPermitidas().some((origem) => origem === "https://estoki-main.vercel.app"));
  assert(
    getCorsHeaders(pedido("https://estoki-main.vercel.app"))["Access-Control-Allow-Origin"] !==
      "https://estoki-main.vercel.app",
  );
});

Deno.test("cors: dominios do Lovable nao sao mais refletidos", () => {
  // A publicacao oficial e estoki-v2.vercel.app (.github/workflows/cd.yml). Os enderecos
  // Lovable ficaram orfaos na allowlist desde a migracao: id-preview--... e um preview do
  // projeto antigo e compra-vibe-connect.lovable.app nem e um app nosso. Deixar os dois ali
  // permitia que essas origens chamassem as 239 edges em nome do usuario.
  comAppOrigins(null);
  for (
    const origem of [
      "https://estoki.lovable.app",
      "https://id-preview--0b6dd81f-1d9c-4b9d-85ea-f3b4f874dadd.lovable.app",
      "https://compra-vibe-connect.lovable.app",
    ]
  ) {
    assert(!origensPermitidas().includes(origem), `${origem} ainda esta na lista padrao`);
    assert(
      getCorsHeaders(pedido(origem))["Access-Control-Allow-Origin"] !== origem,
      `${origem} ainda e refletida`,
    );
  }
});

Deno.test("cors: sem Origin nao vaza origem arbitraria", () => {
  comAppOrigins(null);
  assertEquals(getCorsHeaders(pedido())["Access-Control-Allow-Origin"], origensPermitidas()[0]);
});

Deno.test("cors: APP_ORIGINS sobrescreve a lista padrao", () => {
  comAppOrigins("https://novo.test, https://outro.test");
  try {
    assertEquals(origensPermitidas(), ["https://novo.test", "https://outro.test"]);
    assertEquals(getCorsHeaders(pedido("https://outro.test"))["Access-Control-Allow-Origin"], "https://outro.test");
    assert(getCorsHeaders(pedido("https://estoki.app"))["Access-Control-Allow-Origin"] !== "https://estoki.app");
  } finally {
    comAppOrigins(null);
  }
});
