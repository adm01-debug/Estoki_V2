/** E-014 — `consultaValidada` fecha a query string no envelope único 422. */
import {
  assert,
  assertEquals,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { consultaValidada } from "../envelope.ts";

const Filtro = z.object({
  limite: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["ativo", "inativo"]).optional(),
});

Deno.test("consultaValidada aceita query válida e aplica default", () => {
  const r = consultaValidada(new Request("https://x/fn?limite=5"), Filtro);
  assertEquals(r.ok, true);
  assert(r.ok && r.data.limite === 5);

  const semParam = consultaValidada(new Request("https://x/fn"), Filtro);
  assert(semParam.ok && semParam.data.limite === 20);
});

Deno.test("consultaValidada devolve 422 com fields na query inválida", async () => {
  const r = consultaValidada(new Request("https://x/fn?limite=0&status=xyz"), Filtro);
  assertEquals(r.ok, false);
  assert(!r.ok);
  assertEquals(r.resposta.status, 422);
  assert(r.resposta.headers.get("x-request-id"));
  const corpo = await r.resposta.json();
  assertEquals(corpo.code, "VALIDATION_ERROR");
  assert(Array.isArray(corpo.details.limite));
  assert(Array.isArray(corpo.details.status));
});
