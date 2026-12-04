import { describe, it, expect, vi, beforeEach } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import { exigeSegundoFator } from "@/lib/exigeSegundoFator";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { mfa: { getAuthenticatorAssuranceLevel: vi.fn() } } },
}));

const mockLevel = (data: unknown, error: unknown = null) =>
  vi.mocked(supabase.auth.mfa.getAuthenticatorAssuranceLevel).mockResolvedValue({
    data,
    error,
  } as never);

describe("exigeSegundoFator", () => {
  beforeEach(() => vi.clearAllMocks());

  it("exige /2fa quando o usuario tem fator verificado e a sessao esta em aal1", async () => {
    mockLevel({ currentLevel: "aal1", nextLevel: "aal2" });
    await expect(exigeSegundoFator()).resolves.toBe(true);
  });

  it("nao exige quando a sessao ja esta em aal2", async () => {
    mockLevel({ currentLevel: "aal2", nextLevel: "aal2" });
    await expect(exigeSegundoFator()).resolves.toBe(false);
  });

  it("nao exige quando o usuario nao tem 2FA habilitado", async () => {
    mockLevel({ currentLevel: "aal1", nextLevel: "aal1" });
    await expect(exigeSegundoFator()).resolves.toBe(false);
  });

  it("nao bloqueia o login quando a leitura do nivel falha", async () => {
    mockLevel(null, new Error("offline"));
    await expect(exigeSegundoFator()).resolves.toBe(false);
  });
});
