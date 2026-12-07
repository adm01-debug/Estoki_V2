import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { EdgeHttpError, EdgeValidationError } from "@/lib/edge/invoke";
import {
  atribuirTarefa,
  distribuirAutomaticamente,
  listarOperadores,
  mensagemErroDistribuicao,
} from "../distribuicaoTarefasService";

const { invokeFnMock } = vi.hoisted(() => ({ invokeFnMock: vi.fn() }));

vi.mock("@/lib/edge/invoke", async () => {
  const real = await vi.importActual<typeof import("@/lib/edge/invoke")>("@/lib/edge/invoke");
  return { ...real, invokeFn: invokeFnMock };
});

const OP = "11111111-1111-4111-8111-111111111111";
const TAREFA = "22222222-2222-4222-8222-222222222222";
const FILIAL = "33333333-3333-4333-8333-333333333333";

describe("distribuicaoTarefasService", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });
  beforeEach(() => invokeFnMock.mockReset());

  it("listarOperadores chama picking-assign (listar_operadores) e valida a resposta", async () => {
    invokeFnMock.mockResolvedValue({
      success: true,
      operadores: [{ id: OP, nome: "Ana", carga: 3 }],
    });
    await expect(listarOperadores()).resolves.toEqual({
      operadores: [{ id: OP, nome: "Ana", carga: 3 }],
      responsaveis: {},
    });
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", { listar_operadores: true });
  });

  it("listarOperadores devolve o mapa de responsáveis e envia a filial quando existe", async () => {
    invokeFnMock.mockResolvedValue({
      success: true,
      operadores: [],
      responsaveis: { [OP]: "Administrador", [TAREFA]: null },
    });
    const res = await listarOperadores(FILIAL);
    expect(res.responsaveis).toEqual({ [OP]: "Administrador", [TAREFA]: null });
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", {
      listar_operadores: true,
      warehouse_id: FILIAL,
    });
  });

  it("atribuirTarefa e distribuirAutomaticamente enviam warehouse_id só com filial", async () => {
    invokeFnMock.mockResolvedValue({ success: true, atribuidas: 1, operador_id: OP });
    await atribuirTarefa(TAREFA, OP, FILIAL);
    expect(invokeFnMock).toHaveBeenLastCalledWith("picking-assign", {
      tarefa_id: TAREFA,
      operador_id: OP,
      warehouse_id: FILIAL,
    });
    await distribuirAutomaticamente(3, FILIAL);
    expect(invokeFnMock).toHaveBeenLastCalledWith("picking-assign", {
      auto_assign: true,
      limite: 3,
      warehouse_id: FILIAL,
    });
    await distribuirAutomaticamente(3, null);
    expect(invokeFnMock).toHaveBeenLastCalledWith("picking-assign", {
      auto_assign: true,
      limite: 3,
    });
  });

  it("listarOperadores rejeita resposta fora do contrato", async () => {
    invokeFnMock.mockResolvedValue({ success: true, operadores: [{ id: "x", carga: -1 }] });
    await expect(listarOperadores()).rejects.toThrow();
  });

  it("atribuirTarefa envia tarefa_id e operador_id", async () => {
    invokeFnMock.mockResolvedValue({ success: true, atribuidas: 1, operador_id: OP });
    const res = await atribuirTarefa(TAREFA, OP);
    expect(res.atribuidas).toBe(1);
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", {
      tarefa_id: TAREFA,
      operador_id: OP,
    });
  });

  it("distribuirAutomaticamente envia auto_assign e limite", async () => {
    invokeFnMock.mockResolvedValue({
      success: true,
      automatico: true,
      operador_id: OP,
      atribuidas: 4,
    });
    const res = await distribuirAutomaticamente(4);
    expect(res.atribuidas).toBe(4);
    expect(invokeFnMock).toHaveBeenCalledWith("picking-assign", { auto_assign: true, limite: 4 });
  });

  it("distribuirAutomaticamente aceita atribuidas 0 (sem tarefas pendentes)", async () => {
    invokeFnMock.mockResolvedValue({
      success: true,
      atribuidas: 0,
      operador_id: OP,
      mensagem: "Sem tarefas pendentes.",
    });
    await expect(distribuirAutomaticamente(5)).resolves.toMatchObject({ atribuidas: 0 });
  });

  it.each([0, 51, -1, Number.NaN])(
    "distribuirAutomaticamente recusa limite %s sem chamar a edge",
    async (n) => {
      await expect(distribuirAutomaticamente(n)).rejects.toBeInstanceOf(RangeError);
      expect(invokeFnMock).not.toHaveBeenCalled();
    }
  );

  it("mapeia 403, 404 e 422 para mensagens do i18n", () => {
    const http = (status: number) => new EdgeHttpError("picking-assign", "x", status);
    expect(mensagemErroDistribuicao(http(403))).toBe(
      i18n.t("distribuicaoTarefas.erro.semPermissao")
    );
    expect(mensagemErroDistribuicao(http(404))).toBe(
      i18n.t("distribuicaoTarefas.erro.naoEncontrada")
    );
    expect(mensagemErroDistribuicao(http(422))).toBe(i18n.t("distribuicaoTarefas.erro.naoAceita"));
    expect(mensagemErroDistribuicao(new EdgeValidationError([]))).toBe(
      i18n.t("distribuicaoTarefas.erro.naoAceita")
    );
    expect(mensagemErroDistribuicao(http(500))).toBe(i18n.t("distribuicaoTarefas.erro.generico"));
    expect(mensagemErroDistribuicao(new Error("boom"))).toBe(
      i18n.t("distribuicaoTarefas.erro.generico")
    );
  });
});
