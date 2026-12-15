/**
 * E-059 do PLANO_190 — `estoki_contract_requests_total` no `/metrics`.
 *
 * A telemetria do isolate (`_shared/contracts/telemetria.ts`) morre com ele, entao o dado que
 * sobrevive e `webhook_events`: cada evento gravado guarda a versao que a origem mandou. Somar a
 * janela de 24h por `source` + `version` responde a pergunta que importa antes de um sunset —
 * "alguma origem ainda manda na versao velha?".
 */

export interface EventoVersaoRow {
  readonly source?: string | null;
  readonly version?: string | null;
}

export interface ContagemContrato {
  readonly funcao: string;
  readonly versao: string;
  readonly total: number;
}

/** `stripe` + `v1` -> `stripe-webhook` / `1`. Nome fora do mapa usa a origem crua. */
const FUNCAO_POR_ORIGEM: Readonly<Record<string, string>> = {
  stripe: "stripe-webhook",
};

/** Devolve a versao pedida no formato do header (`v1` -> `1`); sem versao vira `desconhecida`. */
export function normalizarVersao(bruta: string | null | undefined): string {
  const v = (bruta ?? "").trim();
  if (!v) return "desconhecida";
  return v.replace(/^v/i, "");
}

export function funcaoDaOrigem(source: string | null | undefined): string {
  const s = (source ?? "").trim();
  if (!s) return "desconhecido";
  return FUNCAO_POR_ORIGEM[s] ?? s;
}

/** Agrupa por funcao + versao, ordenado — entrada estavel para o registry. */
export function agregarContratos(rows: readonly EventoVersaoRow[]): ContagemContrato[] {
  const mapa = new Map<string, ContagemContrato & { total: number }>();
  for (const row of rows) {
    const funcao = funcaoDaOrigem(row.source);
    const versao = normalizarVersao(row.version);
    const k = `${funcao}\u0000${versao}`;
    const atual = mapa.get(k);
    if (atual) atual.total += 1;
    else mapa.set(k, { funcao, versao, total: 1 });
  }
  return [...mapa.values()].sort((a, b) =>
    a.funcao === b.funcao ? a.versao.localeCompare(b.versao) : a.funcao.localeCompare(b.funcao)
  );
}
