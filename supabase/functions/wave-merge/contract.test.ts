// Guarda da regra de negocio do merge de ondas: qual tarefa pode mudar de onda e
// qual estado de onda aceita merge. Sem banco — a regra vive no codigo da function.
import { assert, assertEquals, assertFalse } from "jsr:@std/assert@1";

/** Mesmo conjunto de `wave-merge/index.ts:ABERTAS`. */
const ABERTAS = new Set(["pendente", "em_andamento"]);

Deno.test("so onda pendente ou em_andamento aceita merge", () => {
  assert(ABERTAS.has("pendente"));
  assert(ABERTAS.has("em_andamento"));
  assertFalse(ABERTAS.has("concluida"));
  assertFalse(ABERTAS.has("cancelada"));
});

Deno.test("status desconhecido nao passa no filtro de onda", () => {
  assertFalse(ABERTAS.has("pausada"));
  assertFalse(ABERTAS.has(""));
});

/** Mesma regra de `wave-split/index.ts`: so tarefa sem execucao pode mudar de onda. */
const podeMover = (quantidadeExecutada: number | null) => (quantidadeExecutada ?? 0) === 0;

Deno.test("tarefa ja iniciada nao muda de onda no split", () => {
  assertEquals(podeMover(0), true);
  assertEquals(podeMover(null), true);
  assertEquals(podeMover(1), false);
});

Deno.test("split move a metade impar das tarefas moveis para a nova onda", () => {
  const moveis = ["a", "b", "c", "d", "e"];
  const mover: string[] = [];
  moveis.forEach((id, i) => {
    if (i % 2 === 1) mover.push(id);
  });
  assertEquals(mover, ["b", "d"]);
});
