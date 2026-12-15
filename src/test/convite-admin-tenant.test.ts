import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// A1 026: a guarda do convite precisa ser POR TENANT. `has_role()` global deixava
// admin de outro tenant convidar; `exigirAdmin` confere no tenant da sessao.
const caminho = resolve(process.cwd(), "supabase/functions/admin-convidar-usuario/index.ts");
const fonte = readFileSync(caminho, "utf8");

describe("admin-convidar-usuario — guarda de admin por tenant", () => {
  it("usa a guarda de papel escopada por tenant", () => {
    expect(fonte).toContain('from "../_shared/auth.ts"');
    expect(fonte).toMatch(/\bexigirAdmin\(req\)/);
  });

  it("nao consulta mais o papel global por RPC has_role", () => {
    expect(fonte).not.toMatch(/rpc\(\s*"has_role"/);
  });

  it("vincula o convidado ao tenant resolvido pela guarda", () => {
    expect(fonte).toMatch(/aut\.tenantId/);
    expect(fonte).toMatch(/tenant_members[\s\S]{0,200}papel: "member"/);
  });

  it("recusa chamada interna: convite exige autor humano identificado", () => {
    expect(fonte).toMatch(/!aut\.userId \|\| aut\.interno/);
    expect(fonte).toContain("semSessao");
  });
});
