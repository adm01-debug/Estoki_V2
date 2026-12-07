import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  atribuirTarefas,
  operadoresDisponiveis,
  responsaveisDasTarefas,
} from "./distribuicaoTarefas.ts";

type Chamada = { metodo: string; args: unknown[] };

/** Cliente falso: grava a cadeia de chamadas e devolve `respostas[tabela]` ao ser aguardado. */
function clienteFalso(respostas: Record<string, { data: unknown; error?: unknown }>) {
  const chamadas: Record<string, Chamada[]> = {};
  const from = (tabela: string) => {
    const lista: Chamada[] = (chamadas[tabela] ??= []);
    const proxy: unknown = new Proxy(
      {},
      {
        get(_t, prop) {
          if (prop === "then") {
            return (resolve: (v: unknown) => void) =>
              resolve({
                data: respostas[tabela]?.data ?? [],
                error: respostas[tabela]?.error ?? null,
              });
          }
          return (...args: unknown[]) => {
            lista.push({ metodo: String(prop), args });
            return proxy;
          };
        },
      },
    );
    return proxy;
  };
  return { cliente: { from }, chamadas };
}

const tem = (l: Chamada[], metodo: string, ...args: unknown[]) =>
  l.some((c) => c.metodo === metodo && JSON.stringify(c.args) === JSON.stringify(args));

Deno.test("atribuirTarefas repete status no UPDATE e, no automático, operador_id IS NULL", async () => {
  const { cliente, chamadas } = clienteFalso({ tarefas: { data: [{ id: "t1" }] } });
  const r = await atribuirTarefas(cliente, {
    tenantId: "ten",
    ids: ["t1", "t2"],
    operadorId: "op",
    automatico: true,
    warehouseId: "fil",
    agora: "2026-12-07T00:00:00Z",
  });
  const l = chamadas.tarefas;
  assert(tem(l, "in", "status", ["pendente", "atribuida"]));
  assert(tem(l, "is", "operador_id", null));
  assert(tem(l, "eq", "warehouse_id", "fil"));
  assert(tem(l, "eq", "tenant_id", "ten"));
  // contagem real = retorno do .select(), não os 2 ids pré-selecionados
  assertEquals(r.length, 1);
});

Deno.test("atribuirTarefas manual permite reatribuir (sem operador_id IS NULL) e sem filial não filtra filial", async () => {
  const { cliente, chamadas } = clienteFalso({ tarefas: { data: [] } });
  const r = await atribuirTarefas(cliente, {
    tenantId: "ten",
    ids: ["t1"],
    operadorId: "op",
    automatico: false,
  });
  const l = chamadas.tarefas;
  assert(tem(l, "in", "status", ["pendente", "atribuida"]));
  assert(!l.some((c) => c.metodo === "is"));
  assert(!l.some((c) => c.metodo === "eq" && c.args[0] === "warehouse_id"));
  assertEquals(r, []);
});

Deno.test("responsaveisDasTarefas resolve nome de qualquer papel e deixa null quando não há nome", async () => {
  const { cliente, chamadas } = clienteFalso({
    tarefas: { data: [{ operador_id: "adm" }, { operador_id: "adm" }, { operador_id: "sem" }] },
    profiles: { data: [{ id: "adm", nome: "Administrador" }] },
  });
  const mapa = await responsaveisDasTarefas(cliente, "ten", "fil");
  assertEquals(mapa, { adm: "Administrador", sem: null });
  assert(tem(chamadas.tarefas, "eq", "warehouse_id", "fil"));
  assert(tem(chamadas.profiles, "in", "id", ["adm", "sem"]));
});

Deno.test("operadoresDisponiveis filtra profiles.warehouse_id pela filial", async () => {
  const resp = {
    user_roles: { data: [{ user_id: "a", role: "operador" }] },
    profiles: { data: [{ id: "a", nome: "Ana", warehouse_id: "fil" }] },
  };
  const { cliente, chamadas } = clienteFalso(resp);
  const ops = await operadoresDisponiveis(cliente, "ten", "fil");
  assertEquals(ops, [{ id: "a", nome: "Ana", warehouse_id: "fil" }]);
  assert(tem(chamadas.profiles, "eq", "warehouse_id", "fil"));

  const { cliente: c2, chamadas: ch2 } = clienteFalso(resp);
  await operadoresDisponiveis(c2, "ten");
  assert(!ch2.profiles.some((c) => c.metodo === "eq"));
});
