import { describe, it, expect, vi, beforeEach } from "vitest";
import { shippingService } from "../shippingService";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn(),
  },
}));

const rangeMock = vi.fn();

function mockRomaneios(rows: unknown[]) {
  rangeMock.mockResolvedValue({ data: rows, error: null });
  (supabase.from as unknown as ReturnType<typeof vi.fn>).mockImplementation(() => ({
    select: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: rangeMock,
  }));
}

function romaneioBase(overrides: Record<string, unknown> = {}) {
  return {
    id: "rom-1",
    codigo: "ROM-1",
    data_criacao: "2026-01-01T00:00:00Z",
    status: "em_transito",
    total_entregas: 1,
    entregas_realizadas: 0,
    total_volumes: 1,
    total_peso_kg: 2,
    romaneio_itens: [],
    comprovantes_entrega: [],
    ...overrides,
  };
}

describe("shippingService.getRomaneios", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rangeMock.mockReset();
  });

  it("le a lista de romaneios de forma paginada, sem teto fixo", async () => {
    mockRomaneios([]);

    await shippingService.getRomaneios();

    expect(rangeMock).toHaveBeenCalledWith(0, 499);
  });

  it("ignora o campo status do item (coluna inexistente em romaneio_itens) e usa pendente", async () => {
    mockRomaneios([
      romaneioBase({
        romaneio_itens: [
          {
            id: "item-1",
            romaneio_id: "rom-1",
            cliente: "ACME",
            endereco_entrega: "Rua A, 1",
            quantidade: 2,
            // campo inexistente no banco, vindo de payload antigo/errado
            status: "entregue",
          },
        ],
        comprovantes_entrega: [],
      }),
    ]);

    const [romaneio] = await shippingService.getRomaneios();

    expect(romaneio.itens[0].status).toBe("pendente");
  });

  it("usa o status do comprovante mais recente do item", async () => {
    mockRomaneios([
      romaneioBase({
        romaneio_itens: [
          {
            id: "item-1",
            romaneio_id: "rom-1",
            cliente: "ACME",
            endereco_entrega: "Rua A, 1",
            quantidade: 2,
            status: "recusado",
          },
        ],
        comprovantes_entrega: [
          { romaneio_item_id: "item-1", status: "recusado", created_at: "2026-01-01T10:00:00Z" },
          { romaneio_item_id: "item-1", status: "entregue", created_at: "2026-01-02T10:00:00Z" },
        ],
      }),
    ]);

    const [romaneio] = await shippingService.getRomaneios();

    expect(romaneio.itens[0].status).toBe("entregue");
    expect(romaneio.entregas_realizadas).toBe(1);
  });

  it("calcula total e realizadas pelos itens, ignorando cabecalho desnormalizado inflado", async () => {
    mockRomaneios([
      // cabecalho promete 8 paradas e 5 feitas, mas nao ha nenhum item cadastrado
      romaneioBase({ id: "rom-vazio", total_entregas: 8, entregas_realizadas: 5 }),
      romaneioBase({
        id: "rom-2-itens",
        total_entregas: 9,
        entregas_realizadas: 1,
        romaneio_itens: [
          {
            id: "i1",
            romaneio_id: "rom-2-itens",
            cliente: "A",
            endereco_entrega: "R1",
            quantidade: 1,
          },
          {
            id: "i2",
            romaneio_id: "rom-2-itens",
            cliente: "B",
            endereco_entrega: "R2",
            quantidade: 1,
          },
        ],
      }),
    ]);

    const [vazio, comItens] = await shippingService.getRomaneios();

    expect(vazio.total_entregas).toBe(0);
    expect(vazio.entregas_realizadas).toBe(0);
    expect(comItens.total_entregas).toBe(2);
    expect(comItens.entregas_realizadas).toBe(1);
  });

  it("converte colunas nulas do item em undefined", async () => {
    mockRomaneios([
      romaneioBase({
        romaneio_itens: [
          {
            id: "item-1",
            romaneio_id: "rom-1",
            cliente: "ACME",
            endereco_entrega: "Rua A, 1",
            quantidade: 2,
            peso_kg: null,
            telefone_cliente: null,
            ordem_entrega: null,
            nf_saida: null,
            observacoes: null,
          },
        ],
      }),
    ]);

    const [romaneio] = await shippingService.getRomaneios();

    expect(romaneio.itens[0].peso_kg).toBeUndefined();
    expect(romaneio.itens[0].telefone_cliente).toBeUndefined();
  });
});
