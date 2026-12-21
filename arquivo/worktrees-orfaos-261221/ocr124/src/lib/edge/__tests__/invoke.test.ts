import { describe, it, expect, vi, beforeEach } from "vitest";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke: (...args: unknown[]) => invoke(...args) } },
}));

import {
  EdgeHttpError,
  EdgeValidationError,
  fieldErrorsToForm,
  invokeFn,
  mensagemParaUsuario,
  normalizarCampos,
} from "../invoke";

const req422 = {
  error: { code: "validation_error", message: "Payload inválido" },
  details: { tracking_number: ["too_small"] },
  request_id: "req-1",
};

function erroDe(response: Response) {
  return Object.assign(new Error("Failed to send a request"), { context: response });
}

beforeEach(() => invoke.mockReset());

describe("invokeFn", () => {
  it("devolve o corpo quando não há erro", async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null });
    await expect(invokeFn("carrier-track", { tracking_number: "X" })).resolves.toEqual({
      success: true,
    });
  });

  it("lança EdgeValidationError com os campos do 422", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: erroDe(new Response(JSON.stringify(req422), { status: 422 })),
    });
    const erro = await invokeFn("carrier-track", {}).catch((e) => e);
    expect(erro).toBeInstanceOf(EdgeValidationError);
    expect(erro.fields).toEqual([{ path: "tracking_number", message: "too_small" }]);
    expect(erro.requestId).toBe("req-1");
  });

  it("lança EdgeHttpError quando o corpo não tem campos", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: erroDe(new Response(JSON.stringify({ error: "não encontrado" }), { status: 404 })),
    });
    const erro = await invokeFn("carrier-track", {}).catch((e) => e);
    expect(erro).toBeInstanceOf(EdgeHttpError);
    expect(erro.status).toBe(404);
    expect(erro.message).toBe("não encontrado");
  });

  it("preserva os campos extras do corpo de erro em details (motivo do 503)", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: erroDe(
        new Response(
          JSON.stringify({
            error: { code: "dependency_error", message: "Rastreio indisponível" },
            details: {
              mode: "indisponivel",
              motivo: "credencial da transportadora nao configurada",
            },
          }),
          { status: 503 }
        )
      ),
    });
    const erro = await invokeFn("carrier-track", {}).catch((e) => e);
    expect(erro).toBeInstanceOf(EdgeHttpError);
    expect(erro.status).toBe(503);
    expect(erro.details).toMatchObject({
      mode: "indisponivel",
      motivo: "credencial da transportadora nao configurada",
    });
  });

  it("não quebra quando a resposta de erro não é JSON", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: erroDe(new Response("boom", { status: 500 })),
    });
    const erro = await invokeFn("carrier-track", {}).catch((e) => e);
    expect(erro).toBeInstanceOf(EdgeHttpError);
    expect(erro.status).toBe(500);
  });

  it("não quebra quando o erro não tem context", async () => {
    invoke.mockResolvedValue({ data: null, error: new Error("network") });
    const erro = await invokeFn("carrier-track", {}).catch((e) => e);
    expect(erro).toBeInstanceOf(EdgeHttpError);
    expect(erro.message).toBe("network");
  });
});

describe("normalizarCampos", () => {
  it("prefere fields quando existem", () => {
    expect(normalizarCampos({ fields: [{ path: "a", code: "x" }], details: { b: ["y"] } })).toEqual(
      [{ path: "a", code: "x" }]
    );
  });

  it("converte details em fields com as mensagens juntas", () => {
    expect(normalizarCampos({ details: { a: ["um", "dois"] } })).toEqual([
      { path: "a", message: "um; dois" },
    ]);
  });

  it("devolve vazio sem corpo", () => {
    expect(normalizarCampos(null)).toEqual([]);
  });
});

describe("fieldErrorsToForm", () => {
  it("aplica cada campo no setError e conta aplicados", () => {
    const setError = vi.fn();
    const n = fieldErrorsToForm(
      [
        { path: "email", message: "inválido" },
        { path: "endereco.cep", message: "obrigatório" },
      ],
      setError
    );
    expect(n).toBe(2);
    expect(setError).toHaveBeenCalledWith("email", { type: "server", message: "inválido" });
    expect(setError).toHaveBeenCalledWith("endereco", { type: "server", message: "obrigatório" });
  });
});

describe("mensagemParaUsuario", () => {
  it("inclui a referência quando há request_id", () => {
    const msg = mensagemParaUsuario(new EdgeHttpError("f", "falhou", 500, "req-9"));
    expect(msg).toBe("falhou (ref. req-9)");
  });

  it("devolve mensagem padrão para valor desconhecido", () => {
    expect(mensagemParaUsuario("x")).toBe("Erro inesperado");
  });
});
