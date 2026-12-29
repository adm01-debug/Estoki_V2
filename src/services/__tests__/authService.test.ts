import { describe, it, expect, vi, beforeEach } from "vitest";
import { authService } from "../authService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

function roleChain(overrides: Record<string, unknown> = {}) {
  const base: any = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockResolvedValue({ data: null, error: null }),
    range: vi.fn().mockResolvedValue({ data: null, error: null }),
    ...overrides,
  };
  return base;
}

describe("authService.getRole fail-closed", () => {
  beforeEach(() => vi.clearAllMocks());

  it("retorna null quando o banco falha (nao libera operador)", async () => {
    const mock = roleChain({
      limit: vi.fn().mockResolvedValue({
        data: null,
        error: new Error("db indisponivel"),
      }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await expect(authService.getRole("user-1")).resolves.toBeNull();
  });

  it("retorna null quando usuario nao tem role cadastrada", async () => {
    const mock = roleChain({
      range: vi.fn().mockResolvedValue({ data: null, error: null }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await expect(authService.getRole("user-1")).resolves.toBeNull();
  });

  it("tenta de novo e devolve a role quando a 1a leitura falha por erro transitorio", async () => {
    const range = vi
      .fn()
      .mockResolvedValueOnce({ data: null, error: new Error("rede instavel") })
      .mockResolvedValueOnce({ data: [{ role: "supervisor" }], error: null });
    (supabase.from as unknown as { mockReturnValue: (v: unknown) => void }).mockReturnValue(
      roleChain({ range })
    );

    await expect(authService.getRole("user-1")).resolves.toBe("supervisor");
    expect(range).toHaveBeenCalledTimes(2);
  });

  it("retorna role legitima quando existe", async () => {
    const mock = roleChain({
      range: vi.fn().mockResolvedValue({ data: [{ role: "admin" }], error: null }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await expect(authService.getRole("user-1")).resolves.toBe("admin");
    // F402: trava a tabela consultada, nao so o retorno
    expect(supabase.from).toHaveBeenCalledWith("user_roles");
  });

  // Etapa 101: a tela precisa distinguir "nao consegui ler" de "nao tem papel".
  it("marca falha de leitura quando as tentativas esgotam", async () => {
    const mock = roleChain({
      range: vi.fn().mockResolvedValue({ data: null, error: new Error("500 do PostgREST") }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await expect(authService.getRole("user-1")).resolves.toBeNull();
    expect(authService.ultimaLeituraDePapelFalhou).toBe(true);
  });

  it("nao marca falha de leitura quando o usuario simplesmente nao tem papel", async () => {
    const mock = roleChain({
      range: vi.fn().mockResolvedValue({ data: [], error: null }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await expect(authService.getRole("user-1")).resolves.toBeNull();
    expect(authService.ultimaLeituraDePapelFalhou).toBe(false);
  });
});
