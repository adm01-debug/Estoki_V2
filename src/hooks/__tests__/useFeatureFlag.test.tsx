import { renderHook, waitFor, act } from "@testing-library/react";
import { useFeatureFlag } from "../useFeatureFlag";

const isEnabled = vi.fn();
const listeners = new Set<() => void>();
let versao = 0;
const subscribe = vi.fn((fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
});
const getVersion = () => versao;
const getAll = vi.fn(() => new Map());

vi.mock("@/lib/featureFlags", () => ({
  featureFlags: {
    isEnabled: (...a: unknown[]) => isEnabled(...a),
    subscribe: (fn: () => void) => subscribe(fn),
    getVersion: () => getVersion(),
    getAll: () => getAll(),
  },
}));

describe("useFeatureFlag (F360)", () => {
  beforeEach(() => {
    isEnabled.mockReset().mockImplementation((_chave: string, padrao = false) => padrao);
    versao = 0;
    listeners.clear();
  });

  it("le o valor do servico de flags e re-renderiza quando a tabela muda", async () => {
    const { result } = renderHook(() => useFeatureFlag("ui.x"));
    expect(result.current).toBe(false);
    expect(isEnabled).toHaveBeenCalledWith("ui.x", false);

    // Simula a leitura remota: o servico liga a flag e notifica.
    isEnabled.mockReturnValue(true);
    await act(async () => {
      versao += 1;
      listeners.forEach((fn) => fn());
    });

    await waitFor(() => expect(result.current).toBe(true));
  });

  it("devolve o default quando a flag nao existe e assina uma unica vez", () => {
    const a = renderHook(() => useFeatureFlag("nao.existe", true));
    const b = renderHook(() => useFeatureFlag("outra.chave", false));

    expect(a.result.current).toBe(true);
    expect(b.result.current).toBe(false);
    expect(subscribe).toHaveBeenCalledTimes(1);
  });
});
