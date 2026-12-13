import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import { BONUS_XP, bonusPorTipo } from "../_shared/xp.ts";

Deno.test("bonusPorTipo devolve a quantidade e a descricao do tipo pedido", () => {
  assertEquals(bonusPorTipo("triagem_aprovada"), {
    quantidade: 50,
    descricao: "Triagem aprovada",
  });
});

Deno.test("todo tipo de bonus tem quantidade positiva e descricao", () => {
  for (const [tipo, bonus] of Object.entries(BONUS_XP)) {
    if (bonus.quantidade <= 0) throw new Error(`${tipo} tem quantidade nao positiva`);
    if (bonus.descricao.length === 0) throw new Error(`${tipo} sem descricao`);
  }
});