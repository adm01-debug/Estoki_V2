import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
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
      limit: vi.fn().mockReturnThis(),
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
      limit: vi.fn().mockReturnThis(),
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

describe("gamificacaoService.checkConquistas", () => {
  beforeEach(() => vi.clearAllMocks());

  function montar(definicoes: unknown[], obtidas: unknown[], usuario: unknown) {
    const defs: any = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range: vi.fn().mockResolvedValue({ data: definicoes, error: null }),
    };
    const obt: any = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range: vi.fn().mockResolvedValue({ data: obtidas, error: null }),
    };
    const gam: any = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: usuario, error: null }),
    };
    const insert = vi.fn().mockResolvedValue({ error: null });

    (supabase.from as any).mockImplementation((tabela: string) => {
      if (tabela === "conquistas_definicoes") return defs;
      if (tabela === "conquistas_usuarios") return { ...obt, insert };
      return gam;
    });
    return { defs, insert };
  }

  it("grava as conquistas desbloqueadas num unico insert (F431)", async () => {
    const { insert } = montar(
      [
        { id: "c1", nome: "Primeiro XP", criterio: "xp", meta: 10 },
        { id: "c2", nome: "Nivel 2", criterio: "nivel", meta: 2 },
        { id: "c3", nome: "Longe", criterio: "xp", meta: 999 },
      ],
      [],
      { xp_total: 50, nivel: 3 }
    );

    const novas = await gamificacaoService.checkConquistas("u1");

    expect(insert).toHaveBeenCalledTimes(1);
    expect(insert).toHaveBeenCalledWith([
      { user_id: "u1", conquista_id: "c1" },
      { user_id: "u1", conquista_id: "c2" },
    ]);
    expect(novas).toEqual(["Primeiro XP", "Nivel 2"]);
  });

  it("so consulta conquistas ativas e le todas as paginas", async () => {
    const { defs, insert } = montar([], [], { xp_total: 0, nivel: 1 });

    await gamificacaoService.checkConquistas("u1");

    expect(defs.eq).toHaveBeenCalledWith("ativo", true);
    // Sem teto: conquista fora das 500 primeiras deixava de ser premiada.
    expect(defs.range).toHaveBeenCalledWith(0, 499);
    expect(defs.limit).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
  });

  it("devolve lista vazia quando o insert falha", async () => {
    const { insert } = montar([{ id: "c1", nome: "X", criterio: "xp", meta: 1 }], [], {
      xp_total: 5,
      nivel: 1,
    });
    insert.mockResolvedValue({ error: new Error("rls") });

    expect(await gamificacaoService.checkConquistas("u1")).toEqual([]);
  });
});

describe("F403: erro de banco nao vira lista vazia", () => {
  afterEach(() => vi.restoreAllMocks());

  it("getRanking propaga o erro em vez de devolver []", async () => {
    const erro = { message: "permission denied for table gamificacao_usuarios", code: "42501" };
    vi.spyOn(supabase, "from").mockReturnValueOnce({
      select: () => ({
        order: () => ({ limit: () => Promise.resolve({ data: null, error: erro }) }),
      }),
    } as never);

    // Antes: resolvia `[]` e a tela mostrava "ranking vazio".
    await expect(gamificacaoService.getRanking()).rejects.toEqual(erro);
  });

  it("getDesafiosDiarios propaga o erro em vez de devolver []", async () => {
    const erro = { message: "timeout", code: "57014" };
    vi.spyOn(supabase, "from").mockReturnValueOnce({
      select: () => ({
        eq: () => ({
          order: () => ({ range: () => Promise.resolve({ data: null, error: erro }) }),
        }),
      }),
    } as never);

    await expect(gamificacaoService.getDesafiosDiarios("u1")).rejects.toEqual(erro);
  });
});
