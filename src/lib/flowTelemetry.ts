import { trackEvent } from "@/lib/analytics";

export type NomeFluxo = "triagem" | "conferencia" | "picking";

const CHAVE_AMOSTRAS = "estoki:fluxo:amostras";
const CHAVE_INICIOS = "estoki:fluxo:inicios";
const MAX_AMOSTRAS = 50;

type MapaNumero = Partial<Record<string, number>>;
type MapaAmostras = Partial<Record<NomeFluxo, number[]>>;

function lerJson<T>(chave: string, padrao: T): T {
  try {
    const bruto = window.localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : padrao;
  } catch {
    return padrao;
  }
}

function gravarJson(chave: string, valor: unknown): void {
  try {
    window.localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem localStorage a telemetria perde a duracao, mas os eventos continuam sendo emitidos.
  }
}

/**
 * Categoria do dispositivo, para o corte exigido pelo funil (U-167). Derivada da largura da
 * viewport porque e o que distingue coletor de mao e desktop na operacao.
 */
export function categoriaDispositivo(): "mobile" | "tablet" | "desktop" {
  const largura = typeof window === "undefined" ? 1280 : window.innerWidth;
  if (largura < 640) return "mobile";
  if (largura < 1024) return "tablet";
  return "desktop";
}

function chaveInicio(fluxo: NomeFluxo, id: string): string {
  return `${fluxo}:${id}`;
}

/** Marca o inicio do fluxo. `id` e o registro em edicao (triagem, lote ou tarefa). */
export function flowStart(fluxo: NomeFluxo, id: string, papel?: string | null): void {
  const inicios = lerJson<MapaNumero>(CHAVE_INICIOS, {});
  inicios[chaveInicio(fluxo, id)] = Date.now();
  gravarJson(CHAVE_INICIOS, inicios);
  trackEvent("fluxo", "flow_start", `${fluxo}|${papel ?? "?"}|${categoriaDispositivo()}`);
}

/** Marca a chegada a uma etapa. `indice` e 0-based, igual ao stepper da tela. */
export function flowStep(fluxo: NomeFluxo, indice: number, rotulo: string): void {
  trackEvent("fluxo", "flow_step", `${fluxo}|${rotulo}|${categoriaDispositivo()}`, indice + 1);
}

/**
 * Fecha o fluxo e devolve a duracao em segundos, ou null se o inicio nao foi registrado
 * (ex.: operador recarregou a pagina no meio). Guarda a amostra para o p50/p90.
 */
export function flowFinish(
  fluxo: NomeFluxo,
  id: string,
  resultado: string,
  papel?: string | null
): number | null {
  const inicios = lerJson<MapaNumero>(CHAVE_INICIOS, {});
  const chave = chaveInicio(fluxo, id);
  const inicio = inicios[chave];
  let duracaoSegundos: number | null = null;

  if (typeof inicio === "number") {
    duracaoSegundos = Math.max(0, Math.round((Date.now() - inicio) / 1000));
    delete inicios[chave];
    gravarJson(CHAVE_INICIOS, inicios);

    const amostras = lerJson<MapaAmostras>(CHAVE_AMOSTRAS, {});
    const lista = [...(amostras[fluxo] ?? []), duracaoSegundos].slice(-MAX_AMOSTRAS);
    amostras[fluxo] = lista;
    gravarJson(CHAVE_AMOSTRAS, amostras);
  }

  trackEvent(
    "fluxo",
    "flow_finish",
    `${fluxo}|${resultado}|${papel ?? "?"}|${categoriaDispositivo()}`,
    duracaoSegundos ?? undefined
  );
  return duracaoSegundos;
}

/** Percentil por interpolacao do indice mais proximo; devolve null sem amostra. */
export function percentil(valores: number[], p: number): number | null {
  if (valores.length === 0) return null;
  const ordenados = [...valores].sort((a, b) => a - b);
  const indice = Math.min(
    ordenados.length - 1,
    Math.max(0, Math.round((p / 100) * (ordenados.length - 1)))
  );
  return ordenados[indice];
}

/** p50/p90 das durações locais do fluxo, em segundos. */
export function percentisFluxo(fluxo: NomeFluxo): {
  p50: number | null;
  p90: number | null;
  amostras: number;
} {
  const lista = lerJson<MapaAmostras>(CHAVE_AMOSTRAS, {})[fluxo] ?? [];
  return { p50: percentil(lista, 50), p90: percentil(lista, 90), amostras: lista.length };
}

/** Formata segundos como mm:ss, para exibir o takt/tempo estimado sem valor fixo. */
export function formatarSegundos(segundos: number | null): string | null {
  if (segundos == null) return null;
  const minutos = Math.floor(segundos / 60);
  const resto = segundos % 60;
  return `${minutos}:${String(resto).padStart(2, "0")}`;
}
