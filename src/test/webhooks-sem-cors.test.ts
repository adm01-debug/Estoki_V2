import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * E-048: webhook de entrada e chamada maquina-a-maquina (assinatura HMAC no corpo), nunca `fetch`
 * de navegador. Se uma dessas edges voltar a servir CORS, qualquer site passa a poder ler a
 * resposta refletida -- e o preflight OPTIONS deixa de ser 405.
 */
const EDGES = [
  "carrier-webhooks",
  "shipping-track-webhook",
  "stripe-webhook",
  "webhook-handler",
  "webhook-receiver",
];

const lerEdge = (slug: string) =>
  readFileSync(resolve(process.cwd(), "supabase/functions", slug, "index.ts"), "utf8");

describe("webhooks de entrada sem CORS (E-048)", () => {
  it.each(EDGES)("%s nao importa getCorsHeaders", (slug) => {
    expect(lerEdge(slug)).not.toMatch(/getCorsHeaders/);
  });

  it.each(EDGES)("%s nao trata preflight OPTIONS", (slug) => {
    expect(lerEdge(slug)).not.toMatch(/method\s*===\s*"OPTIONS"/);
  });

  it.each(EDGES)("%s nao devolve Access-Control-Allow-Origin", (slug) => {
    expect(lerEdge(slug)).not.toMatch(/Access-Control-Allow-Origin/);
  });

  it("carrier-webhooks aceita apenas POST", () => {
    expect(lerEdge("carrier-webhooks")).toMatch(/metodoNaoPermitido\(req, \["POST"\]\)/);
  });

  it("cors.ts nao reflete origem desconhecida", () => {
    const cors = readFileSync(resolve(process.cwd(), "supabase/functions/_shared/cors.ts"), "utf8");
    expect(cors).not.toMatch(/origin\s*\?\s*origin\s*:\s*"\*"/);
    expect(cors).toMatch(/permitidas\.includes\(origin\)\s*\?\s*origin\s*:\s*permitidas\[0\]/);
  });
});
