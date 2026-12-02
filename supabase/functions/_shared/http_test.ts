import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { CODIGOS, parseBody, parseMultipart, parseQuery, TAMANHO_MAXIMO_UPLOAD } from "./http.ts";

const PostSchema = z.object({ titulo: z.string().min(1), peso: z.number().positive() });
const QuerySchema = z.object({ page: z.coerce.number().int().positive().default(1) });
const URL_BASE = "https://exemplo.test/fn";

function req(body: string, init: RequestInit = {}): Request {
  return new Request(URL_BASE, { method: "POST", body, ...init });
}

function reqQuery(qs: string): Request {
  return new Request(`${URL_BASE}?${qs}`);
}

async function corpo(res: Response): Promise<Record<string, unknown>> {
  return await res.json();
}

Deno.test("parseBody: JSON válido passa pelo schema", async () => {
  const r = await parseBody(req(JSON.stringify({ titulo: "a", peso: 2 })), PostSchema);
  assert(r.ok, "deveria aceitar");
  assertEquals(r.data.titulo, "a");
});

Deno.test("parseBody: JSON quebrado responde 422 INVALID_JSON", async () => {
  const r = await parseBody(req("{nao é json"), PostSchema);
  assert(!r.ok);
  assertEquals(r.resposta.status, 422);
  const b = await corpo(r.resposta);
  assertEquals(b.code, CODIGOS.INVALID_JSON);
  assert(r.resposta.headers.get("x-request-id"), "toda resposta leva x-request-id");
});

Deno.test("parseBody: body vazio responde 422", async () => {
  const r = await parseBody(req(""), PostSchema);
  assert(!r.ok);
  assertEquals(r.resposta.status, 422);
});

Deno.test("parseBody: schema violado responde 422 VALIDATION_ERROR com os campos", async () => {
  const r = await parseBody(req(JSON.stringify({ titulo: "" })), PostSchema);
  assert(!r.ok);
  assertEquals(r.resposta.status, 422);
  const b = await corpo(r.resposta);
  assertEquals(b.code, CODIGOS.VALIDATION_ERROR);
  const details = b.details as Record<string, string[]>;
  assert(details.titulo?.length, "titulo deveria estar em details");
  assert(details.peso?.length, "peso ausente deveria estar em details");
});

Deno.test("parseQuery: string vira número pelo coerce e o default vale", () => {
  const ok = parseQuery(reqQuery("page=3"), QuerySchema);
  assert(ok.ok);
  assertEquals(ok.data.page, 3);

  const padrao = parseQuery(reqQuery(""), QuerySchema);
  assert(padrao.ok);
  assertEquals(padrao.data.page, 1);
});

Deno.test("parseQuery: valor inválido responde 422", () => {
  const r = parseQuery(reqQuery("page=-1"), QuerySchema);
  assert(!r.ok);
  assertEquals(r.resposta.status, 422);
});

Deno.test("parseQuery: chave repetida vira array", () => {
  const Multi = z.object({ id: z.array(z.string()) });
  const r = parseQuery(reqQuery("id=a&id=b"), Multi);
  assert(r.ok);
  assertEquals(r.data.id, ["a", "b"]);
});

function formReq(entradas: Record<string, string | File>, tipo = "multipart/form-data"): Request {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entradas)) fd.set(k, v);
  const r = new Request(URL_BASE, { method: "POST", body: fd });
  // Request.formData() define o boundary; trocar o header quebraria o parse.
  if (tipo !== "multipart/form-data") r.headers.set("content-type", tipo);
  return r;
}

Deno.test("parseMultipart: campos e arquivos separados", async () => {
  const arquivo = new File([new Uint8Array([1, 2, 3])], "a.png", { type: "image/png" });
  const r = await parseMultipart(formReq({ nome: "x", file: arquivo }), {
    obrigatorios: ["nome", "file"],
  });
  assert(r.ok);
  assertEquals(r.data.campos.nome, "x");
  assertEquals(r.data.arquivos.get("file")?.name, "a.png");
});

Deno.test("parseMultipart: campo obrigatório ausente responde 422", async () => {
  const r = await parseMultipart(formReq({ nome: "x" }), { obrigatorios: ["nome", "file"] });
  assert(!r.ok);
  assertEquals(r.resposta.status, 422);
  const b = await corpo(r.resposta);
  assert((b.details as Record<string, string[]>).file?.length, "file deveria falhar");
});

Deno.test("parseMultipart: MIME fora da lista responde 422", async () => {
  const arquivo = new File(["<html>"], "a.html", { type: "text/html" });
  const r = await parseMultipart(formReq({ file: arquivo }), { tipos: ["application/pdf"] });
  assert(!r.ok);
  assertEquals(r.resposta.status, 422);
});

Deno.test("parseMultipart: arquivo acima do limite responde 413", async () => {
  const grande = new File([new Uint8Array(64)], "g.pdf", { type: "application/pdf" });
  const r = await parseMultipart(formReq({ file: grande }), { tamanhoMaximo: 16 });
  assert(!r.ok);
  assertEquals(r.resposta.status, 413);
});

Deno.test("parseMultipart: content-type errado responde 400", async () => {
  const r = await parseMultipart(req("x", { headers: { "content-type": "application/json" } }));
  assert(!r.ok);
  assertEquals(r.resposta.status, 400);
});

Deno.test("TAMANHO_MAXIMO_UPLOAD vale 10 MB", () => {
  assertEquals(TAMANHO_MAXIMO_UPLOAD, 10 * 1024 * 1024);
});
