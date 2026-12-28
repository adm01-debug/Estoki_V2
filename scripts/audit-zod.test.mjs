import { test } from "node:test";
import assert from "node:assert/strict";

import { limpar } from "./audit-queries.mjs";
import { classificar } from "./audit-zod.mjs";

const cls = (corpo) => classificar(limpar(corpo));

test("GenericPayloadSchema citado so em comentario NAO conta como uso", () => {
  // Este e o caso real: 11 funcoes traziam o nome num comentario explicando como era ANTES, e o
  // relatorio as listava como "contrato vazio" (medido em 26/12/2026).
  const r = cls(`
    // Antes validava com GenericPayloadSchema (aceita qualquer objeto) e nada era gravado.
    /* O GenericPayloadSchema saiu daqui no E-008. */
    import { validateInput } from "../_shared/schemas.ts";
    const raw = await req.json();
    const v = validateInput(PedidoSchema, raw);
  `);
  assert.equal(r.usaGenerico, false);
  assert.equal(r.hasBody, true);
  assert.equal(r.hasZod, true);
});

test("GenericPayloadSchema usado de verdade continua sendo contrato vazio", () => {
  const r = cls(`
    import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
    const raw = await req.json();
    const v = validateInput(GenericPayloadSchema, raw);
  `);
  assert.equal(r.usaGenerico, true);
  assert.equal(r.hasZod, false, "generico sem safeParse nao e cobertura");
});

test("import de zod por URL sobrevive a limpeza de comentario", () => {
  // `limpar` precisa preservar o `//` de dentro da string: senao o proprio import de zod some.
  const r = cls(`
    import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
    const raw = await req.json();
    z.object({}).safeParse(raw);
  `);
  assert.equal(r.hasZod, true);
});

test("funcao que nao le corpo fica fora da conta", () => {
  const r = cls(`
    Deno.serve(() => new Response(JSON.stringify({ ok: true })));
  `);
  assert.equal(r.hasBody, false);
});

test("corpoValidado conta como leitura de corpo e como Zod", () => {
  const r = cls(`
    import { corpoValidado } from "../_shared/envelope.ts";
    const c = await corpoValidado(req, PedidoSchema);
  `);
  assert.equal(r.hasBody, true);
  assert.equal(r.hasZod, true);
});

test("req.json() mencionado so em comentario nao conta como leitura de corpo", () => {
  const r = cls(`
    // Trocado: antes era await req.json() + validateInput, hoje e cron sem corpo.
    Deno.serve(() => new Response("ok"));
  `);
  assert.equal(r.hasBody, false);
});

test("import morto de _shared nao conta como validacao", () => {
  // Caso real (picking-cancel e mais 8): envelope importado so pelo erroInterno, corpo lido cru.
  const r = cls(`
    import { erroInterno, semValidacao } from "../_shared/envelope.ts";
    import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
    const raw = await req.json();
    const x = JSON.parse(raw.texto);
  `);
  assert.equal(r.hasBody, true);
  assert.equal(r.hasZod, false);
});

test("parse direto de um schema conta como validacao", () => {
  assert.equal(cls(`const p = PedidoSchema.parse(await req.json());`).hasZod, true);
  assert.equal(cls(`const p = z.object({ id: z.string() }).parse(await req.json());`).hasZod, true);
});
