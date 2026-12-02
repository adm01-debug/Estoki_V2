/**
 * E-015 — compatibilidade de `validateInput` com `validateInputResponse`.
 *
 * O adaptador deve converter o retorno legado no envelope 422 do E-013, sem
 * mudar o formato de `validateInput` (145 funções ainda dependem dele).
 */
import {
  assert,
  assertEquals,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { validateInput, validateInputResponse } from "../schemas.ts";

const Schema = z.object({ quantidade: z.number().int().positive() });

function req(): Request {
  return new Request("https://teste.local/fn", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ quantidade: -1 }),
  });
}

Deno.test("E-015 validateInput mantém o formato legado", () => {
  const ok = validateInput(Schema, { quantidade: 3 });
  assertEquals(ok.success, true);
  assert(ok.success && ok.data.quantidade === 3);

  const falha = validateInput(Schema, { quantidade: -1 });
  assertEquals(falha.success, false);
  assert(!falha.success && Array.isArray(falha.details.quantidade));
});

Deno.test("E-015 validateInputResponse devolve 422 no envelope único", async () => {
  const falha = validateInput(Schema, { quantidade: -1 });
  assert(!falha.success);

  const r = validateInputResponse(req(), falha, Schema);
  assertEquals(r.status, 422);
  assertEquals(r.headers.get("content-type")?.includes("application/json"), true);
  assert(r.headers.get("x-request-id"));

  const corpo = await r.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.code, "VALIDATION_ERROR");
  assertEquals(typeof corpo.error, "string");
  assert(Array.isArray(corpo.details.quantidade));
});

Deno.test("E-015 validateInputResponse não responde 200 nem 400", () => {
  const falha = validateInput(Schema, {});
  assert(!falha.success);
  const r = validateInputResponse(req(), falha);
  assert(r.status !== 200 && r.status !== 400);
  assertEquals(r.status, 422);
});
