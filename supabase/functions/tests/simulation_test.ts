/**
 * Script de estresse contra os Edge Functions e Webhooks do ambiente apontado por SUPABASE_URL.
 * Nao e gate de CI: a entrada e um arquivo `_test.ts` (deno exige que tenha ao menos um
 * Deno.test), e os testes de rede ficam desligados (ignore = true). Para rodar a carga, suba o
 * servidor com `deno run --allow-net --allow-env supabase/functions/tests/simulation_test.ts`
 * ou chame a funcao `webhook-handler` pela rede de teste.
 */

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
const WEBHOOK_SECRET = Deno.env.get("WEBHOOK_SECRET") || "test-secret";

const scenarios = [
  { event: "order.created", data: { id: "ORD-001", items: [{ sku: "SKU-123", qty: 10 }] } },
  { event: "stock.low", data: { sku: "SKU-999", current: 2, min: 5 } },
  { event: "quality.failed", data: { lot: "LOT-A1", inspector: "AI-Test" } },
  { event: "malformed.data", data: { invalid: true }, expectedStatus: 200 }, // Should still log
];

type ErroSimulacao = { i: number; scenario: (typeof scenarios)[number]; error: string };

async function runSimulation(count = 10) {
  console.log(`🚀 Iniciando simulação de ${count} eventos...`);
  const results: { success: number; failure: number; errors: ErroSimulacao[] } = {
    success: 0,
    failure: 0,
    errors: [],
  };

  for (let i = 0; i < count; i++) {
    const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];

    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/webhook-handler`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": WEBHOOK_SECRET,
        },
        body: JSON.stringify(scenario),
      });

      if (response.ok) {
        results.success++;
      } else {
        results.failure++;
        const errorText = await response.text();
        results.errors.push({ i, scenario, error: errorText });
      }
    } catch (e) {
      results.failure++;
      results.errors.push({ i, scenario, error: e instanceof Error ? e.message : String(e) });
    }

    if (i % 50 === 0 && i > 0) console.log(`Processed ${i}/${count}...`);
  }

  return results;
}

// O gate de CI so type-checa este arquivo: o teste abaixo falha de proposito se for executado,
// porque o script abre servidor com Deno.serve e dispara carga contra o ambiente real.
Deno.test({
  name: "carga contra webhook-handler (somente manual, fora do CI)",
  ignore: true,
  fn: async () => {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      throw new Error("Defina SUPABASE_URL e SUPABASE_ANON_KEY para rodar a carga.");
    }
    const report = await runSimulation(parseInt(Deno.args[0] ?? "10", 10));
    console.log(JSON.stringify(report));
  },
});
