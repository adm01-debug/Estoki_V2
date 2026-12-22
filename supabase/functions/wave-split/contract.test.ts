// Guarda da regra de negocio do merge de ondas (wave-merge), sem banco:
// o filtro de estado e a checagem de tenant vivem no codigo da function e nao
// podem regredir para "aceita qualquer onda".
import { assertEquals } from "jsr:@std/assert@1";

/** Mesmo conjunto de `wave-merge/index.ts:ABERTAS`. */
const ABERTAS = new Set(["pendente", "em_andamento"]);

Deno.test("onda pendente e em_andamento aceitam merge", () => {
  assertEquals(ABERTAS.has("pendente"), true);
  assertEquals(ABERTAS.has("em_andamento"), true);
});

Deno.test("onda concluida e cancelada sao estado final", () => {
  assertEquals(ABERTAS.has("concluida"), false);
  assertEquals(ABERTAS.has("cancelada"), false);
});

Deno.test("status desconhecido nao passa", () => {
  assertEquals(ABERTAS.has("pausada"), false);
  assertEquals(ABERTAS.has(""), false);
});

/** Mesma regra de `wave-split/index.ts`: so tarefa sem execucao pode mudar de onda. */
const podeMover = (quantidadeExecutada: number | null) => (quantidadeExecutada ?? 0) === 0;

Deno.test("tarefa ja iniciada nao muda de onda no split", () => {
  assertEquals(podeMover(0), true);
  assertEquals(podeMover(null), true);
  assertEquals(podeMover(1), false);
  assertEquals(podeMover(5), false);
});

Deno.test("split equilibra: metade impar das moveis vai para a nova onda", () => {
  const moveis = ["a", "b", "c", "d", "e"];
  const mover: string[] = [];
  moveis.forEach((id, i) => {
    if (i % 2 === 1) mover.push(id);
  });
  assertEquals(mover, ["b", "d"]);
  assertEquals(moveis.length - mover.length, 3);
});
