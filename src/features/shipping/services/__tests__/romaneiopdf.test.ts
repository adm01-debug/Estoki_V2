import { describe, expect, it } from "vitest";
import { montarEntregasDoRomaneio } from "../romaneiopdf";
import type { Romaneio } from "../../types";

const romaneio: Romaneio = {
  id: "rom-1",
  codigo: "ROM-001",
  data_criacao: "2026-12-01T10:00:00.000Z",
  rota: "Zona Sul",
  motorista: "João",
  total_volumes: 2,
  itens: [
    {
      id: "it-1",
      romaneio_id: "rom-1",
      cliente: "Cliente A",
      endereco_entrega: "Rua A, 10",
      quantidade: 3,
      peso_kg: 12.5,
      ordem_entrega: 1,
      nf_saida: "12345",
      telefone_cliente: "11999999999",
    },
    {
      id: "it-2",
      romaneio_id: "rom-1",
      cliente: "Cliente B",
      endereco_entrega: "Rua B, 20",
      quantidade: 1,
      peso_kg: null,
      ordem_entrega: 2,
      nf_saida: null,
      telefone_cliente: null,
    },
  ],
};

describe("montarEntregasDoRomaneio", () => {
  it("mapeia cada parada para uma etiqueta de entrega", () => {
    const entregas = montarEntregasDoRomaneio(romaneio);
    expect(entregas).toHaveLength(2);
    expect(entregas[0]).toMatchObject({
      id: "it-1",
      cliente: "Cliente A",
      endereco_entrega: "Rua A, 10",
      quantidade: 3,
      peso_kg: 12.5,
      nf_saida: "12345",
      romaneio_id: "rom-1",
      romaneio_codigo: "ROM-001",
    });
  });

  it("preserva nulos quando o romaneio não tem peso ou nota fiscal", () => {
    const entregas = montarEntregasDoRomaneio(romaneio);
    expect(entregas[1].peso_kg).toBeNull();
    expect(entregas[1].nf_saida).toBeNull();
    expect(entregas[1].pedido_referencia).toBeNull();
  });

  it("usa o código do romaneio como nome do produto quando pedido", () => {
    const entregas = montarEntregasDoRomaneio(romaneio, true);
    expect(entregas[0].produto_nome).toBe("Romaneio ROM-001 · 2 volumes");
    expect(montarEntregasDoRomaneio(romaneio)[0].produto_nome).toBeUndefined();
  });

  it("devolve lista vazia para romaneio sem entregas", () => {
    expect(montarEntregasDoRomaneio({ ...romaneio, itens: [] })).toEqual([]);
  });
});
