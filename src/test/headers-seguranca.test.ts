import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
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

  const csp = cabecalhos.get("content-security-policy") ?? "";
  const diretivas = new Map(
    csp.split(";").map((d) => {
      const [nome, ...fontes] = d.trim().split(/\s+/);
      return [nome, fontes];
    })
  );

  it("nao libera eval nem script inline, e nao volta com terceiros mortos", () => {
    expect(diretivas.get("default-src")).toEqual(["'self'"]);
    expect(diretivas.get("script-src")).not.toContain("'unsafe-inline'");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).not.toContain("gpteng.co");
    expect(csp).not.toContain("lovable.app");
  });

  it("repete no connect-src os hosts que o service worker busca por fetch()", () => {
    // O sw-extra.js refaz todo GET com fetch(), inclusive imagem, fonte e CDN de outra origem.
    const conexoes = diretivas.get("connect-src") ?? [];
    for (const nome of ["script-src", "style-src", "img-src", "font-src"]) {
      for (const fonte of diretivas.get(nome) ?? []) {
        if (fonte.startsWith("https://")) expect(conexoes).toContain(fonte);
      }
    }
  });

  it.each(["index.html", "public/offline.html"])(
    "%s nao tem script inline que a politica bloqueie",
    (arquivo) => {
      const html = readFileSync(resolve(process.cwd(), arquivo), "utf8");
      const documento = new DOMParser().parseFromString(html, "text/html");
      const atributos = [...documento.querySelectorAll("*")].flatMap((el) =>
        el.getAttributeNames()
      );
      expect(atributos.filter((nome) => nome.startsWith("on"))).toEqual([]);
      for (const script of documento.querySelectorAll("script:not([src])")) {
        if (script.getAttribute("type") === "application/ld+json") continue;
        const hash = createHash("sha256")
          .update(script.textContent ?? "")
          .digest("base64");
        expect(diretivas.get("script-src")).toContain(`'sha256-${hash}'`);
      }
    }
  );

  it("nginx.conf envia a mesma politica", () => {
    const nginx = readFileSync(resolve(process.cwd(), "nginx.conf"), "utf8");
    expect(/set \$csp "([^"]+)";/.exec(nginx)?.[1]).toBe(csp);
    const comCabecalhos = nginx.match(/add_header Permissions-Policy/g)?.length;
    expect(nginx.match(/add_header Content-Security-Policy \$csp always;/g)?.length).toBe(
      comCabecalhos
    );
  });

  it("deixa o zod sem eval antes de qualquer schema", async () => {
    await import("@/lib/zodSemEval");
    const { z } = await import("zod");
    expect(z.config().jitless).toBe(true);
    const main = readFileSync(resolve(process.cwd(), "src/main.tsx"), "utf8");
    expect(/^import [^\n]*;/m.exec(main)?.[0]).toBe('import "./lib/zodSemEval";');
  });

  it("aplica os headers em todas as rotas", () => {
    expect(vercel.headers.some((bloco) => bloco.source === "/(.*)")).toBe(true);
  });
});
