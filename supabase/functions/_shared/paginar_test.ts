import { assertEquals, assertRejects } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { lerTodas } from "./paginar.ts";

const fonte = (n: number) => (de: number, ate: number) =>
  Promise.resolve({
    data: Array.from({ length: n }, (_, i) => i).slice(de, ate + 1),
    error: null,
  });

Deno.test("lerTodas junta várias páginas", async () => {
  assertEquals((await lerTodas(fonte(2500), 1000)).length, 2500);
});

Deno.test("lerTodas com total múltiplo do tamanho para na página vazia", async () => {
  assertEquals((await lerTodas(fonte(2000), 1000)).length, 2000);
});

Deno.test("lerTodas respeita o máximo", async () => {
  assertEquals((await lerTodas(fonte(5000), 1000, 2000)).length, 2000);
});

Deno.test("lerTodas propaga erro", async () => {
  await assertRejects(() => lerTodas(() => Promise.resolve({ data: null, error: new Error("x") })));
});
