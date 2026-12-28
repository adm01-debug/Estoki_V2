import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  alertasDeSla,
  jaAvisado,
  porResponsavel,
  tarefasAtrasadas,
  type TarefaComPrazo,
} from "./sla-tarefas.ts";

const AGORA = new Date("2026-12-28T12:00:00.000Z");

function tarefa(over: Partial<TarefaComPrazo> = {}): TarefaComPrazo {
  return {
    id: "t1",
    titulo: "Separar pedido 100",
    status: "todo",
    prazo: "2026-12-28T00:00:00.000Z", // 12 horas atras
    responsavel_id: "colab-1",
    ...over,
  };
}

Deno.test("conta atraso em horas a partir do prazo", () => {
  const r = tarefasAtrasadas([tarefa()], AGORA);
  assertEquals(r.length, 1);
  assertEquals(r[0].horasAtraso, 12);
});

Deno.test("prazo no futuro nao conta", () => {
  const r = tarefasAtrasadas([tarefa({ prazo: "2026-12-29T00:00:00.000Z" })], AGORA);
  assertEquals(r, []);
});

Deno.test("prazo exatamente agora ainda nao estourou", () => {
  const r = tarefasAtrasadas([tarefa({ prazo: "2026-12-28T12:00:00.000Z" })], AGORA);
  assertEquals(r, []);
});

Deno.test("tarefa concluida ou cancelada nao responde por prazo", () => {
  for (const status of ["done", "cancelled"]) {
    const r = tarefasAtrasadas([tarefa({ status })], AGORA);
    assertEquals(r, [], `status ${status} deveria ficar fora`);
  }
});

Deno.test("status aberto entra, inclusive waiting", () => {
  for (const status of ["backlog", "todo", "doing", "waiting"]) {
    assertEquals(tarefasAtrasadas([tarefa({ status })], AGORA).length, 1, status);
  }
});

Deno.test("prazo nulo, vazio ou invalido fica de fora", () => {
  for (const prazo of [null, "", "nao-e-data"]) {
    assertEquals(tarefasAtrasadas([tarefa({ prazo })], AGORA), [], String(prazo));
  }
});

Deno.test("linha sem id valido nao vira alerta", () => {
  assertEquals(tarefasAtrasadas([tarefa({ id: "" })], AGORA), []);
});

Deno.test("ordena por atraso decrescente", () => {
  const r = tarefasAtrasadas(
    [
      tarefa({ id: "a", prazo: "2026-12-28T06:00:00.000Z" }),
      tarefa({ id: "b", prazo: "2026-12-25T12:00:00.000Z" }),
    ],
    AGORA,
  );
  assertEquals(r.map((x) => x.id), ["b", "a"]);
});

Deno.test("sem atraso nao cria alerta nenhum", () => {
  assertEquals(alertasDeSla([tarefa({ prazo: "2026-12-30T00:00:00.000Z" })], AGORA), []);
  assertEquals(alertasDeSla([], AGORA), []);
});

Deno.test("um alerta por responsavel, nunca um por tarefa", () => {
  const linhas = [
    tarefa({ id: "a", titulo: "Tarefa A" }),
    tarefa({ id: "b", titulo: "Tarefa B" }),
    tarefa({ id: "c", titulo: "Tarefa C" }),
  ];
  const alertas = alertasDeSla(linhas, AGORA);
  assertEquals(alertas.length, 1);
  assertEquals(alertas[0].dados_contexto.quantidade, 3);
  assertEquals(alertas[0].dados_contexto.responsavel_id, "colab-1");
});

Deno.test("dois responsaveis geram dois alertas", () => {
  const alertas = alertasDeSla(
    [
      tarefa({ id: "a", responsavel_id: "colab-1" }),
      tarefa({ id: "b", responsavel_id: "colab-2" }),
    ],
    AGORA,
  );
  assertEquals(alertas.length, 2);
});

Deno.test("tarefa sem dono vira alerta proprio e o texto diz sem responsavel", () => {
  const alertas = alertasDeSla([tarefa({ responsavel_id: null })], AGORA);
  assertEquals(alertas.length, 1);
  assertEquals(alertas[0].dados_contexto.responsavel_id, null);
  assertEquals(alertas[0].titulo.includes("sem responsavel"), true);
});

Deno.test("atraso abaixo de 72h e aviso, acima e critico", () => {
  const aviso = alertasDeSla([tarefa({ prazo: "2026-12-27T12:00:00.000Z" })], AGORA);
  assertEquals(aviso[0].severidade, "aviso");

  const critico = alertasDeSla([tarefa({ prazo: "2026-12-24T00:00:00.000Z" })], AGORA);
  assertEquals(critico[0].severidade, "critico");
});

Deno.test("critico aparece antes de aviso", () => {
  const alertas = alertasDeSla(
    [
      tarefa({ id: "a", responsavel_id: "novo", prazo: "2026-12-28T06:00:00.000Z" }),
      tarefa({ id: "b", responsavel_id: "antigo", prazo: "2026-12-20T00:00:00.000Z" }),
    ],
    AGORA,
  );
  assertEquals(alertas.map((a) => a.severidade), ["critico", "aviso"]);
});

Deno.test("linha do alerta usa os valores do enum de producao", () => {
  const [alerta] = alertasDeSla([tarefa()], AGORA);
  assertEquals(alerta.tipo, "sistema");
  assertEquals(alerta.status, "ativo");
  assertEquals(alerta.dados_contexto.tipo_alerta, "sla_tarefa");
});

Deno.test("a mensagem cita quantidade e maior atraso", () => {
  const [alerta] = alertasDeSla([tarefa({ prazo: "2026-12-27T12:00:00.000Z" })], AGORA);
  assertEquals(alerta.mensagem.includes("1 tarefa"), true);
  assertEquals(alerta.mensagem.includes("24 hora"), true);
});

Deno.test("porResponsavel resume quantidade e maior atraso", () => {
  const r = porResponsavel([
    { responsavel_id: "x", horasAtraso: 3 },
    { responsavel_id: "x", horasAtraso: 9 },
    { responsavel_id: null, horasAtraso: 1 },
  ]);
  assertEquals(r.get("x"), { quantidade: 2, maiorAtrasoHoras: 9 });
  assertEquals(r.get("sem_dono"), { quantidade: 1, maiorAtrasoHoras: 1 });
});

Deno.test("jaAvisado reconhece o responsavel ja alertado", () => {
  const existentes = [{ dados_contexto: { responsavel_id: "colab-1" } }];
  assertEquals(jaAvisado(existentes, "colab-1"), true);
  assertEquals(jaAvisado(existentes, "colab-2"), false);
  assertEquals(jaAvisado(existentes, null), false);
});

Deno.test("jaAvisado trata a fila sem dono", () => {
  const existentes = [{ dados_contexto: { responsavel_id: null } }];
  assertEquals(jaAvisado(existentes, null), true);
});
