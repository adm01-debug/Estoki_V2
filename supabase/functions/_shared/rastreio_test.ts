import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  podePersistir,
  resolverRastreio,
  transportadoraSuportada,
  type EventoRastreio,
} from "./rastreio.ts";

const evento = (over: Partial<EventoRastreio> = {}): EventoRastreio => ({
  date: "2026-12-01T10:00:00.000Z",
  status: "in_transit",
  description: "Em transito",
  location: "Curitiba - PR",
  ...over,
});

const seams = (over: {
  buscar?: (codigo: string) => Promise<EventoRastreio[]>;
  temCredencial?: () => boolean;
} = {}) => ({
  buscar: over.buscar ?? (() => Promise.resolve([evento()])),
  temCredencial: over.temCredencial ?? (() => true),
});

// A tela manda `carrier: "auto"` (src/pages/IntegracaoTransportadoras.tsx:102). A guarda antiga
// exigia exatamente "correios", entao a consulta real nunca era tentada.
Deno.test("auto e correios sao suportadas; o resto nao", () => {
  assertEquals(transportadoraSuportada("auto"), true);
  assertEquals(transportadoraSuportada("correios"), true);
  assertEquals(transportadoraSuportada("CORREIOS"), true);
  assertEquals(transportadoraSuportada(undefined), true, "sem carrier o default do schema e auto");
  assertEquals(transportadoraSuportada("jadlog"), false);
});

Deno.test("carrier 'auto' chega na consulta real em vez de cair em simulacao", async () => {
  let chamou = false;
  const r = await resolverRastreio(
    "BR123",
    "auto",
    seams({
      buscar: () => {
        chamou = true;
        return Promise.resolve([evento()]);
      },
    })
  );
  assertEquals(chamou, true);
  assertEquals(r.modo, "real");
});

// O NUCLEO da correcao: nenhum destes caminhos pode produzir evento.
Deno.test("sem credencial nao inventa evento", async () => {
  const r = await resolverRastreio("BR123", "auto", seams({ temCredencial: () => false }));
  assertEquals(r.modo, "indisponivel");
  assertEquals(r.eventos, []);
  assertEquals(r.statusAtual, null);
});

Deno.test("consulta que lanca nao inventa evento e guarda o motivo", async () => {
  const r = await resolverRastreio(
    "BR123",
    "correios",
    seams({ buscar: () => Promise.reject(new Error("502 na transportadora")) })
  );
  assertEquals(r.modo, "indisponivel");
  assertEquals(r.eventos, []);
  assertEquals(r.motivo, "502 na transportadora");
});

Deno.test("lista vazia da transportadora nao vira 'entregue'", async () => {
  const r = await resolverRastreio("BR123", "correios", seams({ buscar: () => Promise.resolve([]) }));
  assertEquals(r.modo, "indisponivel");
  assertEquals(r.eventos, []);
  assertEquals(r.statusAtual, null);
});

Deno.test("transportadora sem consulta implementada nao inventa evento", async () => {
  const r = await resolverRastreio("BR123", "jadlog", seams());
  assertEquals(r.modo, "indisponivel");
  assertEquals(r.eventos, []);
});

Deno.test("eventos reais definem statusAtual pelo ULTIMO evento", async () => {
  const r = await resolverRastreio(
    "BR123",
    "correios",
    seams({
      buscar: () =>
        Promise.resolve([
          evento({ status: "posted", date: "2026-11-28T10:00:00.000Z" }),
          evento({ status: "out_for_delivery", date: "2026-12-01T10:00:00.000Z" }),
        ]),
    })
  );
  assertEquals(r.modo, "real");
  assertEquals(r.eventos.length, 2);
  assertEquals(r.statusAtual, "out_for_delivery");
  assertEquals(r.motivo, "");
});

Deno.test("so rastreio real pode ser gravado no banco", () => {
  assertEquals(
    podePersistir({ modo: "real", eventos: [evento()], statusAtual: "in_transit", motivo: "" }),
    true
  );
  assertEquals(podePersistir({ modo: "indisponivel", eventos: [], statusAtual: null, motivo: "x" }), false);
  assertEquals(
    podePersistir({ modo: "real", eventos: [], statusAtual: null, motivo: "" }),
    false,
    "real sem evento nao grava: nao ha o que gravar"
  );
});
