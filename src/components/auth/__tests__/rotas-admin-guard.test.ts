import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const fonte = readFileSync(resolve(process.cwd(), "src/routes/adminRoutes.tsx"), "utf8");

/** Cada bloco de rota administrativa: do `path="admin/..."` ate o `/>` que fecha o <Route>. */
function blocosAdmin(): { path: string; corpo: string }[] {
  const out: { path: string; corpo: string }[] = [];
  const re = /<Route\s+path="(admin\/[^"]+)"([\s\S]*?)\n\s{4}\/>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(fonte))) out.push({ path: m[1], corpo: m[0] });
  return out;
}

describe("contrato de acesso das rotas administrativas", () => {
  it("o arquivo tem rotas admin/* para conferir", () => {
    expect(blocosAdmin().length).toBeGreaterThanOrEqual(5);
  });

  it("toda rota admin/* exige admin", () => {
    for (const { path, corpo } of blocosAdmin()) {
      expect(corpo, path).toContain("ProtectedRoute");
      expect(corpo, path).toMatch(/allowedRoles=\{\[[^\]]*"admin"/);
    }
  });
});
