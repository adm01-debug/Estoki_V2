import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";

const estado = vi.hoisted(() => ({
  fotosExistentes: [] as string[],
  updateFotos: null as string[] | null,
}));

vi.mock("@/integrations/supabase/client", () => {
  const chain: any = {
    select: () => chain,
    eq: () => chain,
    maybeSingle: async () => ({ data: { fotos: estado.fotosExistentes }, error: null }),
    update: (valores: { fotos: string[] }) => {
      estado.updateFotos = valores.fotos;
      return chain;
    },
    upload: async () => ({ data: { path: "u/t/1-x-geral.png" }, error: null }),
    createSignedUrl: async (path: string) => ({
      data: { signedUrl: `https://x/${path}?token=1` },
      error: null,
    }),
    remove: async () => ({ error: null }),
    // O update termina em .select("id"): precisa devolver a linha para exigirLinhaAfetada.
    then: (resolve: (v: unknown) => unknown) =>
      Promise.resolve({ data: [{ id: "triagem-1" }], error: null }).then(resolve),
  };
  return {
    supabase: {
      from: () => chain,
      storage: { from: () => chain },
      auth: { getUser: async () => ({ data: { user: { id: "user-1" } } }) },
    },
  };
});

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "user-1" } }),
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

import { useTriagemFotos } from "../useTriagemFotos";

describe("F304 — fotos de triagem nao se perdem", () => {
  beforeEach(() => {
    estado.fotosExistentes = [];
    estado.updateFotos = null;
  });

  it("grava a uniao dos paths existentes com os novos, sem duplicar", async () => {
    estado.fotosExistentes = ["user-1/triagem-1/antiga-geral.jpg"];
    const { result } = renderHook(() => useTriagemFotos({ triagemId: "triagem-1" }));

    await waitFor(() => expect(result.current.fotos).toHaveLength(1));

    await act(async () => {
      await result.current.addFotoFromFile(
        new File([new Uint8Array(1)], "nova.png", { type: "image/png" }),
        "etiqueta"
      );
    });
    await act(async () => {
      await result.current.salvarFotosTriagem("triagem-1");
    });

    const gravado = estado.updateFotos ?? [];
    expect(gravado).toContain("user-1/triagem-1/antiga-geral.jpg");
    expect(gravado).toContain("u/t/1-x-geral.png");
    expect(gravado).toHaveLength(2);
  });

  it("carrega as fotos ja salvas ao montar a triagem", async () => {
    estado.fotosExistentes = ["user-1/triagem-1/antiga-etiqueta.jpg"];
    const { result } = renderHook(() => useTriagemFotos({ triagemId: "triagem-1" }));

    await waitFor(() => expect(result.current.fotos).toHaveLength(1));
    expect(result.current.fotos[0].id).toBe("user-1/triagem-1/antiga-etiqueta.jpg");
    expect(result.current.fotos[0].tipo).toBe("etiqueta");
    expect(result.current.fotos[0].url).toContain("token=1");
    expect(result.current.temFotoEtiqueta).toBe(true);
  });
});
