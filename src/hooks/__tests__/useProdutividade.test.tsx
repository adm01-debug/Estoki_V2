import { renderHook, waitFor } from "@testing-library/react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import { useProdutividade } from "../useProdutividade";

type Linha = Record<string, unknown>;

const banco = vi.hoisted(() => ({
  rows: {} as Record<string, Linha[]>,
  chamadas: [] as string[],
}));

// Client que aplica de verdade eq/in/gte/not, para que o resultado possa ser comparado entre a
// versao com laco N+1 e a versao agregada. `range` fatia como o PostgREST faria, para a paginacao
// ser exercitada. `banco.chamadas` conta os round-trips por tabela.
vi.mock("@/integrations/supabase/client", () => {
  const from = (tabela: string) => {
    banco.chamadas.push(tabela);

    const filtros: Array<(l: Linha) => boolean> = [];
    const builder: Record<string, unknown> = {};

    builder.select = () => builder;
    builder.limit = () => builder;
    builder.order = () => builder;
    builder.eq = (coluna: string, valor: unknown) => {
      filtros.push((l) => l[coluna] === valor);
      return builder;
    };
    builder.in = (coluna: string, valores: unknown[]) => {
      filtros.push((l) => valores.includes(l[coluna]));
      return builder;
    };
    builder.gte = (coluna: string, valor: string) => {
      filtros.push((l) => String(l[coluna] ?? "") >= valor);
      return builder;
    };
    builder.not = (coluna: string) => {
      filtros.push((l) => l[coluna] !== null && l[coluna] !== undefined);
      return builder;
    };

    const resultado = () => (banco.rows[tabela] || []).filter((l) => filtros.every((f) => f(l)));

    builder.range = (de: number, ate: number) =>
      Promise.resolve({ data: resultado().slice(de, ate + 1), error: null });

    builder.single = () => {
      const linhas = resultado();
      return Promise.resolve(
        linhas.length === 1
          ? { data: linhas[0], error: null }
          : { data: null, error: { code: "PGRST116" } }
      );
    };
    builder.then = (resolve: (r: { data: Linha[]; error: null }) => unknown) =>
      resolve({ data: resultado(), error: null });

    return builder;
  };

  return { supabase: { from: vi.fn(from) } };
});

// Ancora ao meio-dia local do dia corrente, nao em Date.now(): o hook agrupa por dia e os
// fixtures usam "N minutos atras". Com Date.now() puro, um run que comeca nos primeiros
// minutos depois da meia-noite joga iso(10) para o dia anterior e o balde "Hoje" fica com
// 1 das 2 tarefas — era o CI vermelho todo dia por volta de 21h de Brasilia.
const agora = (() => {
  const meioDia = new Date();
  meioDia.setHours(12, 0, 0, 0);
  return meioDia.getTime();
})();
const iso = (minutosAtras: number) => new Date(agora - minutosAtras * 60_000).toISOString();

describe("useProdutividade", () => {
  beforeEach(() => {
    banco.chamadas = [];
    banco.rows = {
      profiles: [
        { id: "op1", nome: "Ana", email: "ana@estoki.test" },
        { id: "op2", nome: "Bruno", email: "bruno@estoki.test" },
      ],
      user_roles: [
        { user_id: "op1", role: "operador" },
        { user_id: "op2", role: "supervisor" },
      ],
      eventos_triagem: [
        // Ana: 10 min aprovado + 20 min reprovado -> tempo medio 15, aprovacao 50%
        {
          id: "t1",
          operador_id: "op1",
          data_inicio: iso(70),
          data_fim: iso(60),
          resultado: "aprovado",
        },
        {
          id: "t2",
          operador_id: "op1",
          data_inicio: iso(50),
          data_fim: iso(30),
          resultado: "reprovado",
        },
        // Bruno: 30 min aprovado -> tempo medio 30, aprovacao 100%
        {
          id: "t3",
          operador_id: "op2",
          data_inicio: iso(40),
          data_fim: iso(10),
          resultado: "aprovado",
        },
        // Fora da janela e sem data_fim: nao entram
        {
          id: "t4",
          operador_id: "op1",
          data_inicio: iso(90000),
          data_fim: iso(80000),
          resultado: "aprovado",
        },
        { id: "t5", operador_id: "op2", data_inicio: iso(20), data_fim: null, resultado: null },
      ],
      tarefas: [
        { id: "a1", operador_id: "op1", status: "concluida", updated_at: iso(20) },
        { id: "a2", operador_id: "op1", status: "concluida", updated_at: iso(15) },
        { id: "a3", operador_id: "op1", status: "pendente", updated_at: iso(10) },
      ],
      // Bruno nao tem linha de gamificacao: XP 0 / nivel 1
      gamificacao_usuarios: [{ user_id: "op1", xp_total: 500, nivel: 3 }],
    };
  });

  it("mantem as metricas por operador e nao perde quem nao tem gamificacao", async () => {
    const { result } = renderHook(() => useProdutividade());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.metricas).toEqual([
      {
        operadorId: "op1",
        operadorNome: "Ana",
        triagensRealizadas: 2,
        tempoMedioTriagem: 15,
        aprovacaoMedia: 50,
        tarefasConcluidas: 2,
        xpTotal: 500,
        nivel: 3,
      },
      {
        operadorId: "op2",
        operadorNome: "Bruno",
        triagensRealizadas: 1,
        tempoMedioTriagem: 30,
        aprovacaoMedia: 100,
        tarefasConcluidas: 0,
        xpTotal: 0,
        nivel: 1,
      },
    ]);
  });

  it("faz 5 consultas no total, nao 3 por operador", async () => {
    const { result } = renderHook(() => useProdutividade());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(banco.chamadas).toEqual([
      "profiles",
      "user_roles",
      "eventos_triagem",
      "tarefas",
      "gamificacao_usuarios",
    ]);
  });

  it("agrega todas as paginas: a triagem 501 nao e perdida nem some do operador", async () => {
    // 500 triagens de Ana + 1 de Bruno. Com `.limit(500)` numa consulta sem ordem o corte cairia
    // todo em Ana e Bruno apareceria com zero triagens.
    banco.rows.eventos_triagem = [
      ...Array.from({ length: 500 }, (_, i) => ({
        id: `a${String(i).padStart(4, "0")}`,
        operador_id: "op1",
        data_inicio: iso(20),
        data_fim: iso(10),
        resultado: "aprovado",
      })),
      { id: "z999", operador_id: "op2", data_inicio: iso(20), data_fim: iso(10), resultado: null },
    ];

    const { result } = renderHook(() => useProdutividade());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.metricas.map((m) => m.triagensRealizadas)).toEqual([500, 1]);
    // 6 round-trips: 2 paginas de eventos_triagem + 1 de cada uma das outras 4 tabelas. Nada de
    // 3 consultas por operador, e nada de parar na primeira pagina.
    expect(banco.chamadas).toHaveLength(6);
    expect(banco.chamadas.filter((t) => t === "eventos_triagem")).toHaveLength(2);
    expect(banco.chamadas.filter((t) => t === "tarefas")).toHaveLength(1);
  });

  it("evolucao vem das triagens e tarefas reais de cada dia, nao da media dividida", async () => {
    banco.rows.eventos_triagem = [
      {
        id: "h1",
        operador_id: "op1",
        data_inicio: iso(5),
        data_fim: iso(1),
        resultado: "aprovado",
      },
      {
        id: "h2",
        operador_id: "op2",
        data_inicio: iso(5),
        data_fim: iso(2),
        resultado: "aprovado",
      },
      {
        id: "h3",
        operador_id: "op2",
        data_inicio: iso(5),
        data_fim: iso(3),
        resultado: "aprovado",
      },
    ];
    banco.rows.tarefas = [
      { id: "b1", operador_id: "op1", status: "concluida", updated_at: iso(10) },
      { id: "b2", operador_id: "op2", status: "concluida", updated_at: iso(4) },
    ];

    const { result } = renderHook(() => useProdutividade());
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Mes (padrao do hook): 30 pontos, um por data real, do mais antigo para hoje.
    expect(result.current.evolucao).toHaveLength(30);
    expect(result.current.evolucao[29].periodo).toBe("Hoje");
    const hoje = result.current.evolucao[29];
    expect(hoje.triagens).toBe(3);
    // 1 tarefa do fixture em cada um dos dois operadores, ambas dentro do dia de hoje.
    expect(hoje.tarefas).toBe(2);
    // A serie nao e plana: os outros 29 dias nao repetem o total dividido.
    const pontosComZero = result.current.evolucao.filter(
      (p) => p.triagens === 0 && p.tarefas === 0
    );
    expect(pontosComZero).toHaveLength(29);
    const total = result.current.evolucao.reduce((acc, p) => acc + p.triagens, 0);
    expect(total).toBe(3);
  });

  it("nao consulta nada quando nao ha operador, em vez de 3 `.in(coluna, [])`", async () => {
    banco.rows.profiles = [];

    const { result } = renderHook(() => useProdutividade());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.metricas).toEqual([]);
    expect(banco.chamadas).toEqual(["profiles", "user_roles"]);
  });
});
