import { describe, it, expect, vi, beforeEach } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke: (...args: unknown[]) => invoke(...args) } },
}));

import {
  CODIGO_VERSAO_NAO_SUPORTADA,
  CONTRATOS_CLIENTE,
  HEADER_VERSAO_CONTRATO,
  versaoDoContrato,
} from "../contracts";
import { EdgeHttpError, invokeFn } from "../invoke";

function erroDe(status: number, corpo: unknown) {
  return Object.assign(new Error("Failed to send a request"), {
    context: new Response(JSON.stringify(corpo), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  });
}

beforeEach(() => invoke.mockReset());

describe("CONTRATOS_CLIENTE", () => {
  it("espelha o header do registry da edge", () => {
    const registry = readFileSync(
      join(process.cwd(), "supabase/functions/_shared/contracts/registry.ts"),
      "utf-8"
    );
    expect(registry).toContain(`"${HEADER_VERSAO_CONTRATO}"`);
    expect(registry).toContain(`"${CODIGO_VERSAO_NAO_SUPORTADA}"`);
  });

  it("aponta para um contrato que existe na edge", () => {
    const dir = join(process.cwd(), "supabase/functions/_shared/contracts/webhooks");
    const existentes = readdirSync(dir);
    for (const [fn, versao] of Object.entries(CONTRATOS_CLIENTE)) {
      // a versão pedida precisa ter arquivo `<função>.v<versão>.ts` no diretório de contratos
      expect(existentes, `${fn} não tem contrato versão ${versao}`).toContain(
        `${fn}.v${versao}.ts`
      );
    }
  });

  it("devolve undefined para função sem contrato versionado", () => {
    expect(versaoDoContrato("carrier-track")).toBeUndefined();
  });
});

describe("invokeFn com contrato versionado (E-061)", () => {
  it("envia X-Estoki-Contract-Version para função mapeada", async () => {
    invoke.mockResolvedValue({ data: { received: true }, error: null });
    await invokeFn("stripe-webhook", { id: "evt_1" });

    expect(invoke).toHaveBeenCalledWith("stripe-webhook", {
      body: { id: "evt_1" },
      headers: { [HEADER_VERSAO_CONTRATO]: "1" },
    });
  });

  it("não envia o header para função sem contrato", async () => {
    invoke.mockResolvedValue({ data: {}, error: null });
    await invokeFn("carrier-track", { tracking_number: "X" });

    expect(invoke).toHaveBeenCalledWith("carrier-track", { body: { tracking_number: "X" } });
  });

  it("400 UNSUPPORTED_VERSION vira erro legível", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: erroDe(400, {
        error: { code: "UNSUPPORTED_VERSION", message: "versao v1 nao suportada" },
        request_id: "req-9",
      }),
    });

    const erro = await invokeFn("stripe-webhook", {}).catch((e) => e);

    expect(erro).toBeInstanceOf(EdgeHttpError);
    expect(erro.code).toBe("UNSUPPORTED_VERSION");
    expect(erro.message).toMatch(/não é mais aceita pelo servidor/);
    expect(erro.message).toMatch(/Atualize a página/);
    expect(erro.requestId).toBe("req-9");
  });

  it("outro 400 continua usando a mensagem da função", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: erroDe(400, { error: { code: "BAD_REQUEST", message: "corpo inválido" } }),
    });

    const erro = await invokeFn("carrier-track", {}).catch((e) => e);

    expect(erro).toBeInstanceOf(EdgeHttpError);
    expect(erro.code).toBe("BAD_REQUEST");
    expect(erro.message).toBe("corpo inválido");
  });
});

describe("VERSOES.md", () => {
  it("documenta toda função de CONTRATOS_CLIENTE", () => {
    const doc = readFileSync(join(process.cwd(), "docs/webhooks/VERSOES.md"), "utf-8");
    for (const fn of Object.keys(CONTRATOS_CLIENTE)) {
      expect(doc, `${fn} não está na matriz de versões`).toContain(`\`${fn}\``);
    }
  });
});
