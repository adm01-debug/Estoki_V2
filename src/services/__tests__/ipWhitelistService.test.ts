import { beforeEach, describe, expect, it, vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import { LIMITE_IPS, ipValido, ipWhitelistService } from "../ipWhitelistService";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn(), auth: { getUser: vi.fn() } },
}));

describe("ipValido", () => {
  it.each(["203.0.113.10", "10.0.0.0/8", "2001:db8::1", "2001:db8::/32"])("aceita %s", (ip) => {
    expect(ipValido(ip)).toBe(true);
  });
  it.each(["", "abc", "256.1.1.1", "1.2.3", "1.2.3.4/33", "1.2.3.4/"])("recusa %s", (ip) => {
    expect(ipValido(ip)).toBe(false);
  });
});

describe("ipWhitelistService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lista da tabela ip_whitelist, mais recentes primeiro, com teto de 500", async () => {
    const q = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi
        .fn()
        .mockResolvedValue({ data: [{ id: "1", ip_address: "10.0.0.1" }], error: null }),
    };
    vi.mocked(supabase.from).mockReturnValue(q as never);
    const res = await ipWhitelistService.listar();
    expect(supabase.from).toHaveBeenCalledWith("ip_whitelist");
    expect(q.order).toHaveBeenCalledWith("created_at", { ascending: false });
    expect(q.limit).toHaveBeenCalledWith(LIMITE_IPS);
    expect(res[0].ip_address).toBe("10.0.0.1");
  });

  it("cria com autor e expiração no fim do dia", async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    vi.mocked(supabase.from).mockReturnValue({ insert } as never);
    vi.mocked(supabase.auth.getUser).mockResolvedValue({ data: { user: { id: "u1" } } } as never);
    await ipWhitelistService.criar({
      ip: " 10.0.0.1 ",
      descricao: " Matriz ",
      expiraEm: "2026-12-31",
    });
    const arg = insert.mock.calls[0][0];
    expect(arg).toMatchObject({ ip_address: "10.0.0.1", description: "Matriz", created_by: "u1" });
    expect(typeof arg.expires_at).toBe("string");
  });

  it("propaga erro do banco ao criar", async () => {
    vi.mocked(supabase.from).mockReturnValue({
      insert: vi.fn().mockResolvedValue({ error: new Error("duplicate") }),
    } as never);
    vi.mocked(supabase.auth.getUser).mockResolvedValue({ data: { user: null } } as never);
    await expect(ipWhitelistService.criar({ ip: "10.0.0.1" })).rejects.toThrow("duplicate");
  });

  it("alterna e exclui pelo id", async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: "a" }], error: null });
    const eq = vi.fn().mockReturnValue({ select });
    const update = vi.fn().mockReturnValue({ eq });
    const del = vi.fn().mockReturnValue({ eq });
    vi.mocked(supabase.from).mockReturnValue({ update, delete: del } as never);
    await ipWhitelistService.alternar("a", false);
    expect(update).toHaveBeenCalledWith({ is_active: false });
    await ipWhitelistService.excluir("a");
    expect(eq).toHaveBeenCalledWith("id", "a");
    expect(select).toHaveBeenCalledWith("id");
  });

  it("não dá sucesso quando a RLS bloqueia alternar ou excluir", async () => {
    const select = vi.fn().mockResolvedValue({ data: [], error: null });
    const eq = vi.fn().mockReturnValue({ select });
    vi.mocked(supabase.from).mockReturnValue({
      update: vi.fn().mockReturnValue({ eq }),
      delete: vi.fn().mockReturnValue({ eq }),
    } as never);
    await expect(ipWhitelistService.alternar("a", false)).rejects.toThrow(/Sem permissão/);
    await expect(ipWhitelistService.excluir("a")).rejects.toThrow(/Sem permissão/);
  });
});
