import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { ordenarSaldos, saldoDisponivel } from "./pick-list.ts";

const saldos = [
  { id: "a", created_at: "2026-01-03", posicoes_estoque: { codigo: "B-02", status: "ocupado", warehouse_id: "w1" }, lotes: { data_validade: "2027-05-01", status: "conferido" } },
  { id: "b", created_at: "2026-01-01", posicoes_estoque: { codigo: "C-01", status: "ocupado", warehouse_id: "w1" }, lotes: null },
  { id: "c", created_at: "2026-01-02", posicoes_estoque: { codigo: "A-09", status: "livre", warehouse_id: "w1" }, lotes: { data_validade: "2026-09-01", status: "recebido" } },
];
const ids = (l: { id?: unknown }[]) => l.map((s) => s.id);

Deno.test("FIFO ordena por created_at", () => {
  assertEquals(ids(ordenarSaldos(saldos, "FIFO")), ["b", "c", "a"]);
});

Deno.test("FEFO ordena pela validade do lote; sem lote vai por último", () => {
  assertEquals(ids(ordenarSaldos(saldos, "FEFO")), ["c", "a", "b"]);
});

Deno.test("LOCATION ordena pelo código da posição", () => {
  assertEquals(ids(ordenarSaldos(saldos, "LOCATION")), ["c", "a", "b"]);
});

Deno.test("ordenarSaldos não muta a entrada", () => {
  const copia = ids(saldos);
  ordenarSaldos(saldos, "LOCATION");
  assertEquals(ids(saldos), copia);
});

Deno.test("saldoDisponivel exclui posição bloqueada e lote em quarentena", () => {
  const todos = [
    ...saldos,
    { id: "x", posicoes_estoque: { status: "bloqueado", warehouse_id: "w1" }, lotes: null },
    { id: "y", posicoes_estoque: { status: "ocupado", warehouse_id: "w1" }, lotes: { status: "quarentena" } },
  ];
  assertEquals(ids(saldoDisponivel(todos, null)), ["a", "b", "c"]);
});

Deno.test("saldoDisponivel filtra por armazém só quando o pedido tem armazém", () => {
  const todos = [...saldos, { id: "z", posicoes_estoque: { status: "livre", warehouse_id: "w2" }, lotes: null }];
  assertEquals(ids(saldoDisponivel(todos, "w1")), ["a", "b", "c"]);
  assertEquals(ids(saldoDisponivel(todos, null)), ["a", "b", "c", "z"]);
});
