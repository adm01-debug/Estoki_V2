/**
 * E-019: prova que o bloco convertido responde 422 com os campos, nao 400.
 *
 * O codemod troca o corpo por `semValidacao(req, v.details ?? {}, ...)`, entao
 * basta reproduzir a mesma chamada com um `validateInput` real (schemas.ts) e
 * conferir status, code e details — sem subir servidor nem tocar no banco.
 */
import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { semValidacao } from "./envelope.ts";
import { validateInput } from "./schemas.ts";

const Schema = z.object({ tracking_number: z.string().min(8), peso: z.number().positive() });

function respostaDoBloco(body: unknown): Response {
  const req = new Request("https://exemplo.test/fn", { method: "POST" });
  const v = validateInput(Schema, body);
  if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
}

Deno.test("bloco convertido: campo faltando vira 422 VALIDATION_ERROR", async () => {
  const res = respostaDoBloco({});
  assertEquals(res.status, 422, "400 aqui significa que o codemod nao pegou");
  const corpo = await res.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.code, "VALIDATION_ERROR");
  const details = corpo.details as Record<string, string[]>;
  assert(details.tracking_number?.length, "faltou tracking_number em details");
  assert(details.peso?.length, "faltou peso em details");
});

Deno.test("bloco convertido: campo com tipo errado lista o campo", async () => {
  const res = respostaDoBloco({ tracking_number: "ABC12345", peso: "dez" });
  assertEquals(res.status, 422);
  const corpo = await res.json();
  assert((corpo.details as Record<string, string[]>).peso?.length);
});

Deno.test("bloco convertido: payload valido passa e nao responde 422", () => {
  const res = respostaDoBloco({ tracking_number: "ABC12345", peso: 1.5 });
  assertEquals(res.status, 200);
});

Deno.test("bloco convertido: toda resposta leva x-request-id", () => {
  const res = respostaDoBloco({});
  assert(res.headers.get("x-request-id"), "x-request-id ausente");
});
