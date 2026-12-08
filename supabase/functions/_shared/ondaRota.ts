import { locationToPoint, optimizeRoute, routeLength, type Point } from "./tsp.ts";

/**
 * Sequenciamento de rota de uma onda de separacao.
 *
 * A tela `Ondas.tsx` mostrava a coluna `rota` e nunca a preenchia: o unico
 * caminho que escrevia nela (`wave-optimize`) lia `pedidos_ids` (coluna que
 * nao existe em `ondas_separacao`) e gravava `status: "otimizada"` num enum
 * que nao tem esse valor, entao a rota nunca era persistida.
 *
 * Aqui a conta e pura: entra a lista de tarefas da onda, sai a ordem de visita
 * das posicoes mais o texto que a tela exibe.
 */

export interface TarefaParaRota {
  /** Identificador da tarefa (`tarefas.id`) ou sintetico, para devolver na resposta. */
  id: string;
  /** Endereco fisico legivel (`posicoes_estoque.codigo` ou `produtos.primary_location`). */
  endereco?: string | null;
  zona?: string | null;
  produto_id?: string | null;
  quantidade?: number | null;
}

export interface ItemDaRota {
  sequencia: number;
  tarefa_id: string;
  endereco: string;
  zona: string | null;
  produto_id: string | null;
  quantidade: number;
  /** `true` quando a tarefa nao tem endereco: vai para o fim, sem inventar ordem. */
  sem_endereco: boolean;
}

export interface RotaCalculada {
  itens: ItemDaRota[];
  total_posicoes: number;
  total_tarefas: number;
  sem_endereco: number;
  distancia_base: number;
  distancia_otimizada: number;
  ganho_pct: number;
  /** Texto curto para `ondas_separacao.rota` (ex.: `A-01-01 -> A-02-03 -> B-01-01`). */
  resumo: string;
}

export const ENDERECO_AUSENTE = "SEM POSICAO";

const MAX_ENDERECOS_NO_RESUMO = 8;

/**
 * Agrupa por endereco, otimiza a ordem de visita (vizinho mais proximo + 2-opt)
 * e devolve a sequencia final. Tarefas sem endereco ficam no fim do resumo.
 */
export function sequenciarTarefas(
  tarefas: TarefaParaRota[],
  opcoes: { seeds?: number } = {}
): RotaCalculada {
  const comEndereco = tarefas.filter((t) => (t.endereco ?? "").trim() !== "");
  const semEndereco = tarefas.filter((t) => (t.endereco ?? "").trim() === "");

  const enderecos = [...new Set(comEndereco.map((t) => (t.endereco as string).trim().toUpperCase()))];
  const pontos: Point[] = enderecos.map((e) => locationToPoint(e, e));

  const base = routeLength(pontos);
  const { route, length } = optimizeRoute(pontos, {
    seeds: opcoes.seeds ?? Math.min(5, Math.max(1, pontos.length)),
    refine: true,
  });

  const itens: ItemDaRota[] = [];
  let sequencia = 0;
  for (const ponto of route) {
    for (const tarefa of comEndereco) {
      if ((tarefa.endereco as string).trim().toUpperCase() !== ponto.id) continue;
      sequencia += 1;
      itens.push({
        sequencia,
        tarefa_id: tarefa.id,
        endereco: ponto.id,
        zona: tarefa.zona ?? null,
        produto_id: tarefa.produto_id ?? null,
        quantidade: Number(tarefa.quantidade) || 0,
        sem_endereco: false,
      });
    }
  }
  for (const tarefa of semEndereco) {
    sequencia += 1;
    itens.push({
      sequencia,
      tarefa_id: tarefa.id,
      endereco: ENDERECO_AUSENTE,
      zona: tarefa.zona ?? null,
      produto_id: tarefa.produto_id ?? null,
      quantidade: Number(tarefa.quantidade) || 0,
      sem_endereco: true,
    });
  }

  const ganho = base > 0 ? Number((((base - length) / base) * 100).toFixed(2)) : 0;

  return {
    itens,
    total_posicoes: route.length,
    total_tarefas: tarefas.length,
    sem_endereco: semEndereco.length,
    distancia_base: Math.round(base),
    distancia_otimizada: Math.round(length),
    ganho_pct: ganho < 0 ? 0 : ganho,
    resumo: montarResumo(route.map((p) => p.id)),
  };
}

function montarResumo(enderecosNaOrdem: string[]): string {
  const unicos: string[] = [];
  for (const e of enderecosNaOrdem) if (unicos[unicos.length - 1] !== e) unicos.push(e);
  if (unicos.length === 0) return "";
  const visiveis = unicos.slice(0, MAX_ENDERECOS_NO_RESUMO);
  const resto = unicos.length - visiveis.length;
  return resto > 0 ? `${visiveis.join(" -> ")} -> (+${resto})` : visiveis.join(" -> ");
}
