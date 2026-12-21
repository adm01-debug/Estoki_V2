import { describe, it, expect, vi, beforeEach } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import {
  concluirTriagem,
  derivarResultado,
  MOTIVOS_REPROVACAO,
  ordemFila,
  podeRepescar,
  relatorioTriagem,
  repescarTriagem,
  validarConclusao,
  type GrupoReprovacao,
} from "../triagemConclusao";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: vi.fn() },
}));

const rpc = supabase.rpc as unknown as ReturnType<typeof vi.fn>;

const grupos: GrupoReprovacao[] = [
  { quantidade: 6, motivo: "rachadura", destino: "troca", foto_url: "https://x/1.jpg" },
  { quantidade: 8, motivo: "ziper", destino: "conserto", foto_url: "https://x/2.jpg" },
];

describe("RB-100 · regras da conclusao da triagem", () => {
  beforeEach(() => rpc.mockReset());

  it("inclui os 5 motivos que faltavam no Bitrix", () => {
    for (const motivo of [
      "rachadura",
      "rasgado_perfurado",
      "modelo_diferente",
      "ziper",
      "embalagem",
    ])
      expect(MOTIVOS_REPROVACAO).toContain(motivo);
  });

  it("deriva aprovado, aprovado parcial e reprovado das quantidades", () => {
    expect(derivarResultado(100, 0)).toBe("aprovado");
    expect(derivarResultado(86, 14)).toBe("aprovado_parcial");
    expect(derivarResultado(0, 14)).toBe("reprovado");
  });

  it("aceita triagem com 2 grupos de reprovacao e liberada ate o aprovado", () => {
    expect(validarConclusao({ aprovada: 86, liberada: 85, recebida: 100, grupos })).toBeNull();
  });

  it("recusa mais de 4 grupos", () => {
    const cinco = Array.from({ length: 5 }, () => grupos[0]);
    expect(validarConclusao({ aprovada: 0, liberada: 0, grupos: cinco })?.chave).toBe("maxGrupos");
  });

  it("recusa liberar mais do que foi aprovado", () => {
    expect(validarConclusao({ aprovada: 80, liberada: 90, grupos: [] })?.chave).toBe(
      "liberadaAcimaAprovada"
    );
  });

  it("recusa aprovado + reprovado acima do recebido", () => {
    expect(validarConclusao({ aprovada: 95, liberada: 95, recebida: 100, grupos })?.chave).toBe(
      "acimaRecebida"
    );
  });

  it("recusa grupo sem quantidade e conclusao vazia", () => {
    const semQtd = [{ ...grupos[0], quantidade: 0 }];
    expect(validarConclusao({ aprovada: 1, liberada: 1, grupos: semQtd })?.valores).toEqual({
      grupo: 1,
    });
    expect(validarConclusao({ aprovada: 0, liberada: 0, grupos: [] })?.chave).toBe("nadaInformado");
  });

  it("relatorio final separa troca, conserto e o que falta triar", () => {
    expect(relatorioTriagem({ aprovada: 80, liberada: 80, recebida: 100, grupos })).toEqual({
      aprovada: 80,
      reprovada: 14,
      liberada: 80,
      troca: 6,
      conserto: 8,
      naoTriada: 6,
      resultado: "aprovado_parcial",
    });
  });

  it("repescagem so com reprovadas, triagem concluida e ate 4 vezes", () => {
    const base = { data_fim: "2026-12-06T10:00:00Z", quantidade_reprovada: 3, repescagem: 0 };
    expect(podeRepescar(base)).toBe(true);
    expect(podeRepescar({ ...base, repescagem: 4 })).toBe(false);
    expect(podeRepescar({ ...base, quantidade_reprovada: 0 })).toBe(false);
    expect(podeRepescar({ ...base, data_fim: null })).toBe(false);
  });

  it("fila urgente vem antes da programada", () => {
    expect(ordemFila("urgente")).toBeLessThan(ordemFila("programada"));
    expect(ordemFila(null)).toBe(ordemFila("programada"));
  });

  it("concluirTriagem manda quantidades e grupos para a RPC", async () => {
    rpc.mockResolvedValue({ data: { resultado: "aprovado_parcial", evento: null }, error: null });
    await concluirTriagem({ triagemId: "t1", aprovada: 86, liberada: 85, recebida: 100, grupos });
    expect(rpc).toHaveBeenCalledWith(
      "concluir_triagem",
      expect.objectContaining({
        p_triagem_id: "t1",
        p_quantidade_aprovada: 86,
        p_quantidade_liberada: 85,
        p_quantidade_recebida: 100,
        p_grupos: grupos,
      })
    );
  });

  it("erro da RPC sobe para a tela", async () => {
    rpc.mockResolvedValue({ data: null, error: new Error("triagem ja concluida") });
    await expect(repescarTriagem("t1")).rejects.toThrow("triagem ja concluida");
  });
});
