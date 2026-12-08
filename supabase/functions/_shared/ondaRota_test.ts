import { assert, assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { ENDERECO_AUSENTE, sequenciarTarefas, type TarefaParaRota } from "./ondaRota.ts";

const tarefa = (id: string, endereco: string | null, extra: Partial<TarefaParaRota> = {}): TarefaParaRota => ({
  id,
  endereco,
  quantidade: 1,
  ...extra,
});

Deno.test("sequenciarTarefas agrupa por endereco e numera a sequencia sem pular numero", () => {
  const r = sequenciarTarefas([
    tarefa("t1", "C-03-02"),
    tarefa("t2", "A-01-01"),
    tarefa("t3", "A-01-01"),
    tarefa("t4", "B-02-01"),
  ]);
  assertEquals(r.total_posicoes, 3);
  assertEquals(r.total_tarefas, 4);
  assertEquals(r.itens.map((i) => i.sequencia), [1, 2, 3, 4]);
  const posicoesDeA = r.itens.filter((i) => i.endereco === "A-01-01").length;
  assertEquals(posicoesDeA, 2, "as duas tarefas do mesmo endereco ficam juntas");
});

Deno.test("tarefa sem endereco vai para o fim, marcada, sem inventar posicao", () => {
  const r = sequenciarTarefas([tarefa("t1", null), tarefa("t2", "A-01-01")]);
  assertEquals(r.sem_endereco, 1);
  const ultimo = r.itens[r.itens.length - 1];
  assertEquals(ultimo.tarefa_id, "t1");
  assertEquals(ultimo.endereco, ENDERECO_AUSENTE);
  assertEquals(ultimo.sem_endereco, true);
});

Deno.test("onda sem nenhuma tarefa devolve rota vazia e ganho zero", () => {
  const r = sequenciarTarefas([]);
  assertEquals(r.itens.length, 0);
  assertEquals(r.resumo, "");
  assertEquals(r.ganho_pct, 0);
  assertEquals(r.distancia_base, 0);
});

Deno.test("uma unica posicao nao gera ganho negativo", () => {
  const r = sequenciarTarefas([tarefa("t1", "A-01-01")]);
  assertEquals(r.total_posicoes, 1);
  assert(r.ganho_pct >= 0);
  assertEquals(r.resumo, "A-01-01");
});

Deno.test("resumo respeita o limite e avisa quantos enderecos ficaram de fora", () => {
  const muitos = Array.from({ length: 12 }, (_, i) => tarefa(`t${i}`, `A-${String(i + 1).padStart(2, "0")}-01`));
  const r = sequenciarTarefas(muitos);
  assert(r.resumo.includes("(+"), `resumo deveria truncar: ${r.resumo}`);
  assertEquals(r.resumo.split(" -> ").length, 9, "8 enderecos + o marcador de resto");
});

Deno.test("quantidade ausente nao vira NaN", () => {
  const r = sequenciarTarefas([{ id: "t1", endereco: "A-01-01", quantidade: null }]);
  assertEquals(r.itens[0].quantidade, 0);
});
