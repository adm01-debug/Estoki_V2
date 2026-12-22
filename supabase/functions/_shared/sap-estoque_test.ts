// F680 — guarda e escolha de documento do update_stock do SAP.
// Roda com: deno test --config supabase/functions/deno.json supabase/functions/_shared/sap-estoque_test.ts
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  documentoParaQuantidade,
  linhaEstoqueSap,
  sinalDoMovimento,
} from "./sap-estoque.ts";
import { validarAtualizacaoEstoque } from "./sap-estoque-validacao.ts";

Deno.test("F680: update_stock aceita item_code + warehouse + quantity", () => {
  const r = validarAtualizacaoEstoque({ item_code: "IT-1", warehouse: "01", quantity: 5 });
  assertEquals(r, {
    ok: true,
    linha: { ItemCode: "IT-1", WarehouseCode: "01", Quantity: 5 },
  });
});

Deno.test("F680: guarda invertida — quem envia warehouse passa, quem omite e recusado", () => {
  // Antes: `data?.warehouse` sem `!` fazia exatamente o contrario do esperado.
  assertEquals(
    validarAtualizacaoEstoque({ item_code: "IT-1", warehouse: "01", quantity: 1 }).ok,
    true,
  );
  const semDeposito = validarAtualizacaoEstoque({ item_code: "IT-1", quantity: 1 });
  assertEquals(semDeposito.ok, false);
  if (!semDeposito.ok) assertEquals(semDeposito.erro, "item_code, warehouse e quantity sao obrigatorios");
});

Deno.test("F680: recusa quantity ausente, nao numerica ou zero", () => {
  assertEquals(validarAtualizacaoEstoque({ item_code: "IT-1", warehouse: "01" }).ok, false);
  assertEquals(
    validarAtualizacaoEstoque({ item_code: "IT-1", warehouse: "01", quantity: "5" }).ok,
    false,
  );
  assertEquals(
    validarAtualizacaoEstoque({ item_code: "IT-1", warehouse: "01", quantity: 0 }).ok,
    false,
  );
});

Deno.test("F680: quantidade positiva vira Goods Receipt e negativa vira Goods Issue", () => {
  assertEquals(documentoParaQuantidade(5), "InventoryGenEntries");
  assertEquals(documentoParaQuantidade(-5), "InventoryGenExits");
  assertEquals(sinalDoMovimento(-5), -1);
  assertEquals(sinalDoMovimento(5), 1);
});

Deno.test("F680: a linha vai com Quantity em modulo, para o sinal nao ser aplicado duas vezes", () => {
  const linha = validarAtualizacaoEstoque({ item_code: "IT-1", warehouse: "01", quantity: -7 });
  if (!linha.ok) throw new Error("payload valido foi recusado");
  assertEquals(documentoParaQuantidade(linha.linha.Quantity), "InventoryGenExits");
  assertEquals(linhaEstoqueSap(linha.linha), {
    ItemCode: "IT-1",
    WarehouseCode: "01",
    Quantity: 7,
  });
});
