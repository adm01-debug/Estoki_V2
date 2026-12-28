import { beforeEach, describe, expect, it, vi } from "vitest";

const { from, on, channel, rpc } = vi.hoisted(() => {
  const on = vi.fn();
  const canal = { on, subscribe: vi.fn() };
  on.mockReturnValue(canal);
  return { from: vi.fn(), on, channel: vi.fn(() => canal), rpc: vi.fn() };
});
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from, channel, rpc } }));

import { clienteDoKit } from "../clienteDoKit";

describe("clienteDoKit", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lê tarefas_kit quando o kit pede tarefas, e não a fila do armazém", () => {
    clienteDoKit.from("tarefas" as never);
    expect(from).toHaveBeenCalledWith("tarefas_kit");
  });

  it("não mexe nas outras tabelas nem nas funções", () => {
    clienteDoKit.from("tarefa_quadros" as never);
    void clienteDoKit.rpc("tarefas_pode_configurar_algum" as never);
    expect(from).toHaveBeenCalledWith("tarefa_quadros");
    expect(rpc).toHaveBeenCalledWith("tarefas_pode_configurar_algum");
  });

  it("escuta as mudanças de tarefas_kit", () => {
    const aoMudar = vi.fn();
    clienteDoKit
      .channel("x")
      .on("postgres_changes", { event: "*", schema: "public", table: "tarefas" }, aoMudar);
    expect(on).toHaveBeenCalledWith(
      "postgres_changes",
      expect.objectContaining({ table: "tarefas_kit" }),
      aoMudar
    );
  });
});
