import { beforeEach, describe, expect, it, vi } from "vitest";

/** Colunas reais de `public.feature_flags` (a chave primária é `key`; não existe `id`). */
const COLUNAS = ["key", "enabled", "value", "description", "active", "updated_at", "updated_by"];

vi.mock("@/integrations/supabase/client", () => {
  let ordem = "";
  const consulta = {
    select: () => consulta,
    eq: () => consulta,
    order: (coluna: string) => {
      ordem = coluna;
      return consulta;
    },
    // Igual ao banco: ordenar por coluna que não existe devolve erro, não lista vazia.
    range: () =>
      Promise.resolve(
        COLUNAS.includes(ordem)
          ? { data: [{ key: "ui.beta_badge", enabled: true }], error: null }
          : { data: null, error: { message: `column feature_flags.${ordem} does not exist` } }
      ),
  };
  return {
    supabase: {
      from: () => consulta,
      auth: {
        getSession: () => Promise.resolve({ data: { session: { user: {} } } }),
        // O serviço se inicia sozinho ao ser importado e assina a troca de sessão.
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
    },
  };
});

import { featureFlags } from "../featureFlags";

describe("featureFlags", () => {
  beforeEach(() => featureFlags.setFlag("ui.beta_badge", false));

  it("a chave ligada no banco vale no app depois da leitura", async () => {
    await featureFlags.reload();
    expect(featureFlags.isEnabled("ui.beta_badge")).toBe(true);
  });
});
