/**
 * E-016 do PLANO_190: matriz de contrato do envelope de erro.
 *
 * Nenhum teste garantia que funcoes diferentes respondem o mesmo shape.
 * Esta matriz roda o caminho real (validateInput de schemas.ts + envelope)
 * sobre um schema de referencia e cobra, em cada caso: status, success,
 * code, error, details por campo, x-request-id e Content-Type.
 */
import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { CarrierTrackSchema, validateInput } from "../schemas.ts";
import { CODIGOS, erroInterno, metodoNaoPermitido, semValidacao } from "../envelope.ts";

const REQ = new Request("https://teste.local/carrier-track", { method: "POST" });

async function corpo(res: Response) {
  return await res.json();
}

/** Caminho real: o que toda funcao migrada faz depois de validateInput. */
function validar(raw: unknown): Response {
  const v = validateInput(CarrierTrackSchema, raw);
  if (!v.success) return semValidacao(REQ, v.details ?? {}, "Dados invalidos");
  return new Response(JSON.stringify({ ok: true }));
}

interface Caso {
  nome: string;
  entrada: unknown;
  status: number;
  code?: string;
  campo?: string;
}

const CASOS: Caso[] = [
  { nome: "campo ausente", entrada: {}, status: 422, code: CODIGOS.VALIDATION_ERROR, campo: "tracking_number" },
  { nome: "tipo incorreto", entrada: { tracking_number: 123 }, status: 422, code: CODIGOS.VALIDATION_ERROR, campo: "tracking_number" },
  { nome: "string vazia", entrada: { tracking_number: "" }, status: 422, code: CODIGOS.VALIDATION_ERROR, campo: "tracking_number" },
  { nome: "null", entrada: null, status: 422, code: CODIGOS.VALIDATION_ERROR },
  { nome: "array no lugar do objeto", entrada: [], status: 422, code: CODIGOS.VALIDATION_ERROR },
  { nome: "body valido", entrada: { tracking_number: "BR123" }, status: 200 },
];

Deno.test("contrato: shape e status de cada caso", async (t) => {
  for (const caso of CASOS) {
    await t.step(caso.nome, async () => {
      const res = validar(caso.entrada);
      assertEquals(res.status, caso.status, `${caso.nome}: status`);

      const b = await corpo(res);
      if (caso.status === 200) {
        // caminho de sucesso nao passa pelo envelope: so o dado importa
        assertEquals(b.ok, true);
        return;
      }

      const ct = res.headers.get("content-type") ?? "";
      assertEquals(ct.includes("application/json"), true, `${caso.nome}: content-type`);
      assertExists(res.headers.get("x-request-id"), `${caso.nome}: x-request-id`);
      assertEquals(b.success, false, `${caso.nome}: success`);
      assertEquals(b.code, caso.code, `${caso.nome}: code`);
      assertEquals(typeof b.error, "string", `${caso.nome}: error`);
      // zod sem issues de campo (root) nao gera details; envelope omite o vazio
      if (caso.campo) assertExists(b.details, `${caso.nome}: details`);
      if (caso.campo) {
        assertExists(b.details[caso.campo], `${caso.nome}: details.${caso.campo}`);
        assertEquals(Array.isArray(b.details[caso.campo]), true);
      }
    });
  }
});

Deno.test("contrato: metodo errado devolve 405 com Allow", async () => {
  const res = metodoNaoPermitido(REQ, ["POST"]);
  assertEquals(res.status, 405);
  assertEquals(res.headers.get("allow"), "POST");
  const b = await corpo(res);
  assertEquals(b.code, CODIGOS.METHOD_NOT_ALLOWED);
  assertEquals(b.success, false);
  assertExists(res.headers.get("x-request-id"));
});

Deno.test("contrato: excecao interna devolve 500, nunca 400", async () => {
  const res = erroInterno(REQ, new Error("falha no banco"), "funcao-teste");
  assertEquals(res.status, 500);
  const b = await corpo(res);
  assertEquals(b.code, CODIGOS.INTERNAL_ERROR);
  assertExists(res.headers.get("x-request-id"));
});

Deno.test("contrato: details vazio nao vai no corpo", async () => {
  const b = await corpo(semValidacao(REQ, {}, "Dados invalidos"));
  assertEquals(b.details, undefined);
  assertEquals(b.code, CODIGOS.VALIDATION_ERROR);
});

Deno.test("contrato: x-request-id respeita o cabecalho de entrada", async () => {
  const req = new Request("https://teste.local/x", {
    headers: { "x-request-id": "abc-123" },
  });
  const res = semValidacao(req, { a: ["x"] });
  assertEquals(res.headers.get("x-request-id"), "abc-123");
});
