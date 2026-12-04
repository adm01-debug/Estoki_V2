import { describe, it, expect, vi } from "vitest";

// mapCiclo so le a linha; o mock evita puxar o client do Supabase (que exige as envs do app).
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));

import { mapCiclo } from "../useInventarioCiclico/utils";

const linha = (acuracidade: number | null) => ({
  id: "c1",
  nome: "Ciclo",
  status: "concluido",
  tipo: "ciclico",
  data_agendada: "2026-12-01",
  total_posicoes: 10,
  posicoes_contadas: 10,
  divergencias_encontradas: 1,
  acuracidade,
  created_at: "2026-12-01T00:00:00Z",
});

describe("mapCiclo.acuracidade", () => {
  it("preserva 0 do banco em vez de transformar em ausente", () => {
    expect(mapCiclo(linha(0)).acuracidade).toBe(0);
  });

  it("devolve undefined quando o ciclo ainda nao foi avaliado", () => {
    expect(mapCiclo(linha(null)).acuracidade).toBeUndefined();
  });

  it("preserva o valor decimal do banco", () => {
    expect(mapCiclo(linha(92.5)).acuracidade).toBe(92.5);
  });
});
