import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Guarda dos headers de seguranca servidos pelo Vercel (E-187). `Strict-Transport-Security` e
 * `X-DNS-Prefetch-Control` so funcionam como header HTTP — nao existe `<meta>` equivalente —,
 * entao a unica prova de que o produto os envia e o `vercel.json`.
 */
const vercel = JSON.parse(readFileSync(resolve(process.cwd(), "vercel.json"), "utf8")) as {
  headers: { source: string; headers: { key: string; value: string }[] }[];
};

const cabecalhos = new Map(
  (vercel.headers.flatMap((bloco) => bloco.headers) ?? []).map((h) => [
    h.key.toLowerCase(),
    h.value,
  ])
);

describe("headers de seguranca no vercel.json", () => {
  it("envia HSTS com validade longa", () => {
    const hsts = cabecalhos.get("strict-transport-security") ?? "";
    const maxAge = Number(/max-age=(\d+)/.exec(hsts)?.[1] ?? 0);
    expect(hsts).toContain("includeSubDomains");
    expect(maxAge).toBeGreaterThanOrEqual(31536000);
  });

  it("desliga DNS prefetch e mantem nosniff", () => {
    expect(cabecalhos.get("x-dns-prefetch-control")?.toLowerCase()).toBe("off");
    expect(cabecalhos.get("x-content-type-options")?.toLowerCase()).toBe("nosniff");
  });

  it("bloqueia enquadramento e limita referrer e permissoes", () => {
    expect(cabecalhos.get("x-frame-options")?.toUpperCase()).toBe("DENY");
    expect(cabecalhos.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(cabecalhos.get("permissions-policy")).toContain("camera=()");
    expect(cabecalhos.get("content-security-policy")).toContain("frame-ancestors 'none'");
  });

  it("aplica os headers em todas as rotas", () => {
    expect(vercel.headers.some((bloco) => bloco.source === "/(.*)")).toBe(true);
  });
});
