import { describe, it, expect, vi, beforeEach } from "vitest";
import { gamificacaoService } from "../gamificacaoService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

vi.mock("@/utils/logger", () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

describe("gamificacaoService.addXP", () => {
  beforeEach(() => vi.clearAllMocks());

  it("grava o historico com as colunas reais da tabela", async () => {
    const usuario: any = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { xp_total: 10, nivel: 1 }, error: null }),
      upsert: vi.fn().mockResolvedValue({ error: null }),
    };
    const historico: any = {
      insert: vi.fn().mockResolvedValue({ error: null }),
    };
    (supabase.from as any).mockImplementation((tabela: string) =>
      tabela === "xp_historico" ? historico : usuario
    );

    const ok = await gamificacaoService.addXP("u1", 25, "separacao concluida");

    expect(ok).toBe(true);
    expect(historico.insert).toHaveBeenCalledWith({
      user_id: "u1",
      quantidade: 25,
      descricao: "separacao concluida",
      tipo: "xp",
    });
    const payload = historico.insert.mock.calls[0][0];
    expect(payload).not.toHaveProperty("motivo");
    expect(usuario.upsert.mock.calls[0][0].xp_total).toBe(35);
  });

  it("nao devolve false quando o historico falha depois do saldo gravado", async () => {
    const usuario: any = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { xp_total: 0, nivel: 1 }, error: null }),
      upsert: vi.fn().mockResolvedValue({ error: null }),
    };
    const historico: any = {
      insert: vi.fn().mockResolvedValue({ error: new Error("rls") }),
    };
    (supabase.from as any).mockImplementation((tabela: string) =>
      tabela === "xp_historico" ? historico : usuario
    );

    await expect(gamificacaoService.addXP("u1", 5, "teste")).resolves.toBe(true);
  });
});
