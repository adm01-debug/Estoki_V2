/**
 * Decisao de rastreio, separada do handler para poder ser testada.
 *
 * Por que este arquivo existe: `carrier-track/index.ts` FABRICAVA quatro eventos quando a consulta
 * real nao devolvia nada -- terminando em `delivered`/"Entregue ao destinatario" -- e gravava esses
 * eventos inventados na tabela `shipments`. Qualquer codigo de rastreio, existente ou nao, voltava
 * "entregue". Dado de negocio inventado e pior do que dado ausente: o operador fecha o romaneio
 * confiando numa entrega que ninguem fez.
 *
 * Regra desta camada: ou o evento veio da transportadora, ou NAO EXISTE evento. Nunca simular.
 */

export interface EventoRastreio {
  date: string;
  status: string;
  description: string;
  location: string;
}

/** `real` = veio da transportadora. `indisponivel` = nao deu para consultar; NAO ha evento. */
export type ModoRastreio = "real" | "indisponivel";

export interface ResultadoRastreio {
  modo: ModoRastreio;
  eventos: EventoRastreio[];
  statusAtual: string | null;
  /** Por que ficou indisponivel, para o log e para a mensagem na tela. Vazio quando `real`. */
  motivo: string;
}

/**
 * Transportadoras para as quais existe consulta real implementada.
 * `auto` entra porque e o que a tela manda (`src/pages/IntegracaoTransportadoras.tsx`): a guarda
 * antiga exigia exatamente `correios`, entao a consulta real NUNCA era tentada e 100% das chamadas
 * caiam na fabricacao.
 */
const SUPORTADAS = new Set(["auto", "correios"]);

export function transportadoraSuportada(carrier: string | null | undefined): boolean {
  return SUPORTADAS.has((carrier ?? "auto").trim().toLowerCase());
}

export interface SeamsRastreio {
  /** Consulta real na transportadora. Pode lancar: o erro vira `indisponivel` com o motivo. */
  buscar: (codigo: string) => Promise<EventoRastreio[]>;
  /** A funcao tem credencial configurada para consultar? */
  temCredencial: () => boolean;
}

/**
 * Resolve o rastreio sem nunca inventar evento.
 *
 * - transportadora nao suportada -> `indisponivel`
 * - sem credencial -> `indisponivel`
 * - consulta lancou -> `indisponivel` com a mensagem do erro
 * - consulta devolveu lista vazia -> `indisponivel` (objeto sem movimentacao ou codigo inexistente;
 *   os dois casos sao "nao temos evento", e nenhum deles autoriza dizer "entregue")
 * - consulta devolveu eventos -> `real`, e `statusAtual` e o status do ULTIMO evento
 */
export async function resolverRastreio(
  codigo: string,
  carrier: string | null | undefined,
  seams: SeamsRastreio
): Promise<ResultadoRastreio> {
  const vazio = (motivo: string): ResultadoRastreio => ({
    modo: "indisponivel",
    eventos: [],
    statusAtual: null,
    motivo,
  });

  if (!transportadoraSuportada(carrier)) {
    return vazio(`transportadora sem consulta implementada: ${carrier}`);
  }
  if (!seams.temCredencial()) {
    return vazio("credencial da transportadora nao configurada no ambiente da funcao");
  }

  let eventos: EventoRastreio[];
  try {
    eventos = await seams.buscar(codigo);
  } catch (erro) {
    return vazio(erro instanceof Error ? erro.message : String(erro));
  }

  if (!Array.isArray(eventos) || eventos.length === 0) {
    return vazio("a transportadora nao devolveu nenhum evento para este codigo");
  }

  return {
    modo: "real",
    eventos,
    statusAtual: eventos[eventos.length - 1].status,
    motivo: "",
  };
}

/** So rastreio real vai para o banco. `indisponivel` nunca escreve: nao ha o que gravar. */
export function podePersistir(resultado: ResultadoRastreio): boolean {
  return resultado.modo === "real" && resultado.eventos.length > 0 && resultado.statusAtual !== null;
}
