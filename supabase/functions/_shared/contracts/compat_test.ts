/**
 * Teste de compatibilidade por arquivo dourado (golden) — etapa E-057 do PLANO_190.
 *
 * O que existia: `registry_policy_test.ts` e `registry_test.ts` exercitam a mecanica do registry
 * (versao resolvida, upcast, 422), mas sempre com payload montado no proprio teste. Isso prova que
 * a maquina funciona; nao prova que um evento REAL da Stripe passa. A diferenca importa porque o
 * envelope e `.strict()`: quando a Stripe acrescenta um campo ao Event, todo evento dela passa a
 * levar 422 e nenhum pagamento entra — e nenhum teste antigo percebe.
 *
 * Como funciona: cada arquivo em `golden/<contrato>.v<versao>/validos/` e um evento no formato
 * oficial da Stripe. Ele tem de passar no schema daquela versao. Os de `invalidos/` tem de falhar,
 * e cada um representa uma das decisoes do contrato (campo novo no envelope = 422; `created` e unix,
 * nao ISO; `object` do envelope e `"event"`; `id` com prefixo `evt_`).
 *
 * Como atualizar: evento novo da Stripe que precise entrar vira um JSON em `validos/`, copiado do
 * painel dela (Events > payload). Nada de inventar campo: o golden vale o que a Stripe manda.
 *
 * Rodar: deno test --allow-read supabase/functions/_shared/contracts/compat_test.ts
 */
import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import { EVENTOS_TRATADOS, StripeEventoV1Schema, ehEventoTratado } from "./webhooks/stripe-webhook.v1.ts";

const DIR_GOLDEN = new URL("./golden/stripe-webhook.v1/", import.meta.url);

async function lerGoldens(pasta: "validos" | "invalidos"): Promise<{ nome: string; corpo: unknown }[]> {
  const out: { nome: string; corpo: unknown }[] = [];
  for await (const entrada of Deno.readDir(new URL(`${pasta}/`, DIR_GOLDEN))) {
    if (!entrada.isFile || !entrada.name.endsWith(".json")) continue;
    const texto = await Deno.readTextFile(new URL(`${pasta}/${entrada.name}`, DIR_GOLDEN));
    out.push({ nome: entrada.name, corpo: JSON.parse(texto) });
  }
  return out.sort((a, b) => a.nome.localeCompare(b.nome));
}

for (const { nome, corpo } of await lerGoldens("validos")) {
  Deno.test(`golden valido: ${nome} passa no contrato v1`, () => {
    const r = StripeEventoV1Schema.safeParse(corpo);
    assert(
      r.success,
      `${nome} deveria passar: ${r.success ? "" : JSON.stringify(r.error.issues)}`,
    );
  });
}

for (const { nome, corpo } of await lerGoldens("invalidos")) {
  Deno.test(`golden invalido: ${nome} e recusado pelo contrato v1`, () => {
    const r = StripeEventoV1Schema.safeParse(corpo);
    assertEquals(r.success, false, `${nome} deveria ser recusado`);
  });
}

Deno.test("golden: todo evento tratado tem pelo menos um arquivo dourado", async () => {
  const validos = await lerGoldens("validos");
  const tipos = new Set(
    validos.map((g) => (g.corpo as { type?: string }).type).filter((t): t is string => !!t),
  );
  const semGolden = EVENTOS_TRATADOS.filter((t) => !tipos.has(t));
  // Evento tratado sem golden e caminho de negocio sem prova de que o formato real entra.
  assertEquals(semGolden, [], `eventos tratados sem golden: ${semGolden.join(", ")}`);
});

Deno.test("golden: evento de tipo nao tratado e valido e vira ignorado (E-036)", async () => {
  const validos = await lerGoldens("validos");
  const naoTratado = validos.find((g) => !ehEventoTratado((g.corpo as { type: string }).type));
  assert(naoTratado, "falta um golden de tipo nao tratado");
  assertEquals(StripeEventoV1Schema.safeParse(naoTratado!.corpo).success, true);
});

Deno.test("golden: recurso com campo novo da Stripe NAO e recusado (aditivo no recurso)", () => {
  const base = {
    id: "evt_1QaBcDeFgHiJkLmD",
    object: "event",
    created: 1735000000,
    data: { object: { id: "pi_3Qa1B2c3D4e5F6g7", object: "payment_intent", campo_novo: "x" } },
    livemode: false,
    type: "payment_intent.succeeded",
  };
  assertEquals(StripeEventoV1Schema.safeParse(base).success, true);
});
