import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";
import {
  type ClienteEventosIfood,
  corpoAcknowledgment,
  gravarEventos,
  idsNovos,
  listaDeEventos,
} from "./ifood-eventos.ts";

function fakeCliente(opts: {
  existentes?: string[];
  erroInsert?: { code?: string; message: string };
}): { cliente: ClienteEventosIfood; inseridos: Record<string, unknown>[] } {
  const inseridos: Record<string, unknown>[] = [];
  const cliente: ClienteEventosIfood = {
    from() {
      return {
        select() {
          return {
            in: (_coluna: string, valores: string[]) =>
              Promise.resolve({
                data: (opts.existentes ?? [])
                  .filter((id) => valores.includes(id))
                  .map((external_id) => ({ external_id })),
                error: null,
              }),
          };
        },
        insert(valores) {
          const linhas = Array.isArray(valores) ? valores : [valores];
          inseridos.push(...linhas);
          return Promise.resolve({ error: opts.erroInsert ?? null });
        },
      };
    },
  };
  return { cliente, inseridos };
}

Deno.test("listaDeEventos aceita array e envelope {events}", () => {
  assertEquals(listaDeEventos([{ id: "a" }]).length, 1);
  assertEquals(listaDeEventos({ events: [{ id: "a" }, { id: "b" }] }).length, 2);
  assertEquals(listaDeEventos(null).length, 0);
});

Deno.test("evento ja registrado nao volta como novo (nao reprocessa)", async () => {
  const { cliente } = fakeCliente({ existentes: ["evt-1"] });
  const { novos, jaConhecidos } = await idsNovos(cliente, [{ id: "evt-1" }, { id: "evt-2" }]);
  assertEquals(jaConhecidos, ["evt-1"]);
  assertEquals(novos.map((e) => e.externalId), ["evt-2"]);
});

Deno.test("leva com evento repetido internamente e deduplicada", async () => {
  const { cliente } = fakeCliente({});
  const { novos } = await idsNovos(cliente, [{ id: "evt-9" }, { id: "evt-9" }]);
  assertEquals(novos.length, 1);
});

Deno.test("gravarEventos devolve os ids aceitos para o acknowledgment", async () => {
  const { cliente, inseridos } = fakeCliente({});
  const { aceitos, falhas } = await gravarEventos(cliente, [
    { externalId: "evt-1", eventType: "PLACED", payload: { id: "evt-1" } },
  ]);
  assertEquals(aceitos, ["evt-1"]);
  assertEquals(falhas, []);
  assertEquals(inseridos[0].source, "ifood");
  assertEquals(inseridos[0].external_id, "evt-1");
});

Deno.test("conflito 23505 conta como aceito (nao repete efeito)", async () => {
  const { cliente } = fakeCliente({ erroInsert: { code: "23505", message: "duplicate" } });
  const { aceitos } = await gravarEventos(cliente, [
    { externalId: "evt-1", eventType: "PLACED", payload: {} },
  ]);
  assertEquals(aceitos, ["evt-1"]);
});

Deno.test("falha de gravacao NAO confirma ao iFood (evento nao pode sumir)", async () => {
  const { cliente } = fakeCliente({ erroInsert: { message: "sem conexao" } });
  const { aceitos, falhas } = await gravarEventos(cliente, [
    { externalId: "evt-1", eventType: "PLACED", payload: {} },
  ]);
  assertEquals(aceitos, []);
  assertEquals(falhas, ["evt-1"]);
});

Deno.test("corpo do ack usa o campo que o iFood espera", () => {
  assertEquals(corpoAcknowledgment(["a", "b"]), { acknowledgedEventIds: ["a", "b"] });
});
