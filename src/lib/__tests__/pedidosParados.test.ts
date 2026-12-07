import { describe, expect, it } from "vitest";
import {
  FONTE_PEDIDO_PARADO,
  HORAS_CRITICO,
  horasParado,
  lerCorpoOpcional,
  montarAlertasPedidosParados,
  severidadeDoPedido,
  type PedidoParado,
} from "../../../supabase/functions/_shared/pedidosParados";

const AGORA = new Date("2026-12-07T12:00:00Z").getTime();
const horasAtras = (h: number) => new Date(AGORA - h * 3_600_000).toISOString();

const pedido = (extra: Partial<PedidoParado> = {}): PedidoParado => ({
  id: "11111111-aaaa-bbbb-cccc-000000000001",
  codigo: "PED-1",
  cliente_nome: "Cliente X",
  status: "pendente",
  created_at: horasAtras(30),
  data_prometida: null,
  tenant_id: "t-1",
  ...extra,
});

describe("regra de pedidos parados (alert-pending-orders)", () => {
  it("calcula as horas parado arredondando para baixo", () => {
    expect(horasParado(horasAtras(30), AGORA)).toBe(30);
    expect(horasParado(new Date(AGORA - 30.9 * 3_600_000).toISOString(), AGORA)).toBe(30);
  });

  it("vira crítico só acima de 48h", () => {
    expect(severidadeDoPedido(HORAS_CRITICO)).toBe("aviso");
    expect(severidadeDoPedido(HORAS_CRITICO + 1)).toBe("critico");
  });

  it("monta alerta de alertas_historico com tenant, fonte e pedido_id", () => {
    const { alertas, jaAlertados } = montarAlertasPedidosParados([pedido()], new Set(), AGORA);
    expect(jaAlertados).toBe(0);
    expect(alertas).toHaveLength(1);
    expect(alertas[0]).toMatchObject({
      tipo: "sistema",
      severidade: "aviso",
      status: "ativo",
      tenant_id: "t-1",
      titulo: "Pedido parado: PED-1",
    });
    expect(alertas[0].mensagem).toContain("aguarda há 30h (status pendente)");
    expect(alertas[0].dados_contexto).toMatchObject({
      fonte: FONTE_PEDIDO_PARADO,
      pedido_id: "11111111-aaaa-bbbb-cccc-000000000001",
      horas_parado: 30,
    });
  });

  it("pedido com mais de 48h gera alerta crítico", () => {
    const { alertas } = montarAlertasPedidosParados(
      [pedido({ created_at: horasAtras(72) })],
      new Set(),
      AGORA
    );
    expect(alertas[0].severidade).toBe("critico");
  });

  it("não repete alerta de pedido que já tem alerta aberto (dedupe)", () => {
    const a = pedido();
    const b = pedido({ id: "22222222-aaaa-bbbb-cccc-000000000002", codigo: "PED-2" });
    const { alertas, jaAlertados } = montarAlertasPedidosParados([a, b], new Set([a.id]), AGORA);
    expect(jaAlertados).toBe(1);
    expect(alertas.map((x) => x.dados_contexto.pedido_id)).toEqual([b.id]);
  });

  it("usa o início do id e um texto neutro quando faltam código e cliente", () => {
    const { alertas } = montarAlertasPedidosParados(
      [pedido({ codigo: null, cliente_nome: null })],
      new Set(),
      AGORA
    );
    expect(alertas[0].titulo).toBe("Pedido parado: 11111111");
    expect(alertas[0].mensagem).toContain("cliente não identificado");
  });

  it("sem pedidos não gera nada", () => {
    expect(montarAlertasPedidosParados([], new Set(), AGORA)).toEqual({
      alertas: [],
      jaAlertados: 0,
    });
  });
});

describe("lerCorpoOpcional (corpo do POST de alert-pending-orders)", () => {
  it("corpo vazio ou só espaços vale {} (chamada do cron)", () => {
    expect(lerCorpoOpcional("")).toEqual({ ok: true, valor: {} });
    expect(lerCorpoOpcional("  \n")).toEqual({ ok: true, valor: {} });
  });

  it("JSON válido é devolvido como veio", () => {
    expect(lerCorpoOpcional('{"hours_threshold":48}')).toEqual({
      ok: true,
      valor: { hours_threshold: 48 },
    });
  });

  it("JSON malformado não vira default silencioso", () => {
    expect(lerCorpoOpcional('{"hours_threshold":')).toEqual({ ok: false });
    expect(lerCorpoOpcional("abc")).toEqual({ ok: false });
  });
});
