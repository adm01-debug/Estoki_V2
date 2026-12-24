import { describe, it, expect, vi, beforeEach } from "vitest";
import { pickingService } from "./pickingService";
import { supabase } from "@/integrations/supabase/client";
import { eventosPlugin } from "@/plugins/host/eventos";

vi.mock("@/plugins/host/eventos", () => ({
  eventosPlugin: { pickingConfirmado: vi.fn() },
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() },
}));

function chain(overrides: Record<string, any> = {}) {
  const base: any = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    single: vi.fn(),
    ...overrides,
  };
  return base;
}

describe("pickingService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("getTasks normaliza produto/posição ausentes", async () => {
    const rows = [
      { id: "1", tipo: "separacao", produto: null, posicao_origem: null },
      { id: "2", tipo: "separacao", produto: { nome: "SKU" }, posicao_origem: { codigo: "A1" } },
    ];
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: rows, error: null }),
    });
    (supabase.from as any).mockReturnValue(mock);
    const res = await pickingService.getTasks();
    expect(res[0].produto_nome).toBe("Produto Indefinido");
    expect(res[0].posicao_origem_codigo).toBe("---");
    expect(res[1].produto_nome).toBe("SKU");
    expect(res[1].posicao_origem_codigo).toBe("A1");
  });

  it("getTasks propaga erros do banco", async () => {
    const mock = chain({
      range: vi.fn().mockResolvedValue({ data: null, error: new Error("boom") }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await expect(pickingService.getTasks()).rejects.toThrow("boom");
  });

  // Etapa 108: a fila de picking passou a aceitar a filial. Sem filial o comportamento antigo
  // (sem filtro) tem de continuar, senao a tela zera enquanto o contexto carrega.
  // Cadeia que continua encadeavel DEPOIS do `.limit()`, como o builder real: o filtro de filial
  // entra no fim da cadeia e o resultado so e lido no `await`.
  const chainEncadeavel = () => {
    const base = chain({ range: vi.fn() });
    base.range.mockReturnValue(base);
    base.then = (resolve: (r: unknown) => unknown) =>
      Promise.resolve({ data: [], error: null }).then(resolve);
    return base;
  };

  it("getTasks filtra por warehouse_id quando a filial vem do chamador", async () => {
    const mock = chainEncadeavel();
    (supabase.from as any).mockReturnValue(mock);
    await pickingService.getTasks("arm-02");
    expect(mock.eq).toHaveBeenCalledWith("warehouse_id", "arm-02");
  });

  it("getTasks sem filial nao filtra por warehouse_id", async () => {
    const mock = chainEncadeavel();
    (supabase.from as any).mockReturnValue(mock);
    await pickingService.getTasks(null);
    expect(mock.eq).not.toHaveBeenCalledWith("warehouse_id", expect.anything());
  });

  it("updateTaskStatus usa RPC iniciar_tarefa_picking ao iniciar", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: null });
    await pickingService.updateTaskStatus("t1", "em_andamento", "user-1");
    expect(supabase.rpc).toHaveBeenCalledWith("iniciar_tarefa_picking", { p_tarefa_id: "t1" });
  });

  it("updateTaskStatus usa RPC concluir_tarefa_picking ao concluir", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: null });
    await pickingService.updateTaskStatus("t1", "concluida", "user-1", 5);
    expect(supabase.rpc).toHaveBeenCalledWith("concluir_tarefa_picking", {
      p_tarefa_id: "t1",
      p_quantidade: 5,
      p_codigo_lido: null,
    });
    expect(eventosPlugin.pickingConfirmado).toHaveBeenCalledWith("t1", "user-1");
  });

  it("updateTaskStatus exige quantidade ao concluir", async () => {
    await expect(pickingService.updateTaskStatus("t1", "concluida", "user-1")).rejects.toThrow(
      "Quantidade é obrigatória"
    );
  });

  it("updateTaskStatus propaga erro do RPC ao iniciar", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: new Error("rpc-fail") });
    await expect(pickingService.updateTaskStatus("t1", "em_andamento", "user-1")).rejects.toThrow(
      "rpc-fail"
    );
  });

  it("getTasks so traz tarefas vivas (pendente/em_andamento)", async () => {
    const mock = chain({ range: vi.fn().mockResolvedValue({ data: [], error: null }) });
    (supabase.from as any).mockReturnValue(mock);
    await pickingService.getTasks();
    expect(mock.in).toHaveBeenCalledWith("status", ["pendente", "em_andamento"]);
    expect(mock.limit).not.toHaveBeenCalled();
    expect(mock.order).toHaveBeenCalledWith("id");
  });

  // F120: a fila era cortada em 500 linhas; agora pagina ate a ultima tarefa.
  it("getTasks pagina a fila em vez de cortar em 500", async () => {
    const pagina = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ id: `t-${i}`, produto: null, posicao_origem: null }));
    const range = vi
      .fn()
      .mockResolvedValueOnce({ data: pagina(500), error: null })
      .mockResolvedValueOnce({ data: pagina(17), error: null });
    const mock = chain({ range });
    (supabase.from as any).mockReturnValue(mock);

    const res = await pickingService.getTasks();
    expect(res).toHaveLength(517);
    expect(range).toHaveBeenNthCalledWith(1, 0, 499);
    expect(range).toHaveBeenNthCalledWith(2, 500, 999);
<<<<<<< ours
  });

  it("F284: com version informada, o UPDATE filtra pela versao lida (lock otimista)", async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: "t1" }], error: null });
    const mock = chain({ select });
    (supabase.from as any).mockReturnValue(mock);
    await pickingService.updateTaskStatus("t1", "bloqueada", "user-1", undefined, 7);
    expect(mock.eq).toHaveBeenCalledWith("version", 7);
    expect(select).toHaveBeenCalledWith("id");
  });

  it("F284: sem version o UPDATE continua sem filtro de versao", async () => {
    const mock = chain({
      select: vi.fn().mockResolvedValue({ data: [{ id: "t1" }], error: null }),
    });
    (supabase.from as any).mockReturnValue(mock);
    await pickingService.updateTaskStatus("t1", "bloqueada", "user-1");
    const filtros = mock.eq.mock.calls.map((c: any[]) => c[0]);
    expect(filtros).not.toContain("version");
  });

  it("F284: versao divergente (0 linhas) vira erro explicito de recarregar", async () => {
    const mock = chain({ select: vi.fn().mockResolvedValue({ data: [], error: null }) });
    (supabase.from as any).mockReturnValue(mock);
    await expect(
      pickingService.updateTaskStatus("t1", "bloqueada", "user-1", undefined, 7)
    ).rejects.toThrow(/recarregue a fila/);
=======
>>>>>>> theirs
  });

  it("cancelarTarefa chama a RPC cancelar_tarefa_picking com o motivo aparado", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: null });
    await pickingService.cancelarTarefa("t1", "  produto avariado ");
    expect(supabase.rpc).toHaveBeenCalledWith("cancelar_tarefa_picking", {
      p_tarefa_id: "t1",
      p_motivo: "produto avariado",
    });
  });

  it("cancelarTarefa sem motivo manda null e propaga o erro da RPC", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: new Error("Tarefa nao encontrada") });
    await expect(pickingService.cancelarTarefa("t1")).rejects.toThrow("Tarefa nao encontrada");
    expect(supabase.rpc).toHaveBeenCalledWith("cancelar_tarefa_picking", {
      p_tarefa_id: "t1",
      p_motivo: null,
    });
  });

  it("updateTaskStatus('cancelada') passa pela RPC e nao por UPDATE direto", async () => {
    (supabase.rpc as any).mockResolvedValue({ error: null });
    await pickingService.updateTaskStatus("t1", "cancelada");
    expect(supabase.rpc).toHaveBeenCalledWith("cancelar_tarefa_picking", {
      p_tarefa_id: "t1",
      p_motivo: null,
    });
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it("pularItem chama a RPC pular_item_picking e propaga o erro", async () => {
    (supabase.rpc as any).mockResolvedValueOnce({ error: null });
    await pickingService.pularItem("t1", " falta no estoque ");
    expect(supabase.rpc).toHaveBeenCalledWith("pular_item_picking", {
      p_tarefa_id: "t1",
      p_motivo: "falta no estoque",
    });
    (supabase.rpc as any).mockResolvedValueOnce({ error: new Error("sem permissao") });
    await expect(pickingService.pularItem("t1", "avaria")).rejects.toThrow("sem permissao");
  });
});
