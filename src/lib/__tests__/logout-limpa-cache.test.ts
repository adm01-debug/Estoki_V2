import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it } from "vitest";
import { queryClient, limparCacheDeQueries } from "@/lib/queryClient";

const authContext = readFileSync(resolve(process.cwd(), "src/contexts/AuthContext.tsx"), "utf8");

describe("F272 — logout nao pode deixar dado do operador anterior no cache", () => {
  beforeEach(() => {
    queryClient.clear();
  });

  it("limparCacheDeQueries esvazia as queries em cache", () => {
    const qc: QueryClient = queryClient;
    qc.setQueryData(["produtos"], [{ id: "segredo-do-operador-anterior" }]);
    qc.setQueryData(["dashboard"], { total: 42 });
    expect(qc.getQueryCache().getAll().length).toBe(2);

    limparCacheDeQueries();

    expect(qc.getQueryCache().getAll().length).toBe(0);
    expect(qc.getQueryData(["produtos"])).toBeUndefined();
  });

  it("o signOut limpa o cache antes de devolver sucesso", () => {
    const signOutBlock = authContext.slice(authContext.indexOf("const signOut = async"));
    const corpo = signOutBlock.slice(0, signOutBlock.indexOf("return { error: null };"));
    expect(corpo).toContain("limparCacheDeQueries()");
  });

  it("a troca de sessao (evento sem usuario) tambem limpa o cache", () => {
    const elseBlock = authContext.slice(authContext.indexOf("setProfile(null);"));
    expect(elseBlock.slice(0, 400)).toContain("limparCacheDeQueries()");
  });
});
