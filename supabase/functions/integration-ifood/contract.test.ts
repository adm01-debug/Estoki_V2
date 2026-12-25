import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";

// F677: o merchant_id e exigido pelo handler (nao pelo schema), e passa a ser usado
// tambem no filtro do polling. O contrato aqui garante que o payload com merchant_id
// continua aceito pela validacao de entrada da acao.
Deno.test("integration-ifood: get_orders aceita merchant_id", async () => {
  const { IntegrationActionSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput(IntegrationActionSchema, {
    action: "get_orders",
    credentials: { access_token: "token" },
    data: { merchant_id: "abc-123" },
  });
  assertEquals(v.success, true);
});
