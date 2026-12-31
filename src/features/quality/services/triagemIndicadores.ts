import { getStatus } from "../components/formulario/triagemHelpers";

interface Resultado {
  resultado?: string | null;
  data_fim?: string | null;
}

/**
 * Qual filtro da fila mostra o que está travado: reprovados primeiro, depois as ressalvas (que
 * incluem o aprovado parcial). `null` quando não há nada travado.
 */
export function filtroDeTravados(
  itens: Resultado[]
): { status: "reprovado" | "ressalva"; total: number } | null {
  for (const status of ["reprovado", "ressalva"] as const) {
    const total = itens.filter((item) => getStatus(item) === status).length;
    if (total > 0) return { status, total };
  }
  return null;
}

const emSegundos = (relogio: string): number | null =>
  /^\d+(:\d{1,2}){1,2}$/.test(relogio)
    ? relogio.split(":").reduce((soma, parte) => soma * 60 + Number(parte), 0)
    : null;

/** Sem triagem anterior para comparar: atenção aos 5 minutos, atraso aos 10. */
const ATENCAO_PADRAO = 5 * 60;

/** Passou do tempo costumeiro: atenção. Passou do dobro: atraso. */
export function nivelDoCronometro(
  decorrido: string,
  estimativa: string
): "normal" | "atencao" | "atraso" {
  const segundos = emSegundos(decorrido) ?? 0;
  const limite = emSegundos(estimativa) || ATENCAO_PADRAO;
  if (segundos >= limite * 2) return "atraso";
  return segundos >= limite ? "atencao" : "normal";
}
