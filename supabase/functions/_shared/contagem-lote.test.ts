import { assertEquals } from "jsr:@std/assert@1";
import { contagemDoLote } from "./contagem-lote.ts";

Deno.test("nota importada e nao conferida nao tem contagem, com ou sem a coluna nova", () => {
  assertEquals(contagemDoLote({ status: "recebido", quantidade_atual: 0 }), null);
  assertEquals(
    contagemDoLote({ status: "recebido", quantidade_atual: 0, quantidade_conferida: null }),
    null,
  );
});

Deno.test("conferido antes da coluna: a contagem esta no saldo", () => {
  assertEquals(contagemDoLote({ status: "divergencia", quantidade_atual: 94 }), 94);
});

Deno.test("conferido depois: vale a contagem, mesmo com o saldo ja consumido", () => {
  assertEquals(
    contagemDoLote({ status: "conferido", quantidade_atual: 10, quantidade_conferida: 100 }),
    100,
  );
});
