/**
 * E-059 do PLANO_190: serie `estoki_contract_requests_total` por funcao e versao.
 *
 * Sem isto a unica forma de saber se alguma origem ainda pede a versao antiga era ler log. Com a
 * serie, a decisao de aposentar uma versao (RUNBOOK-SUNSET) passa a ter numero: enquanto o rotulo
 * `versao="1"` existir com trafego, o sunset quebraria alguem.
 *
 * Contador em memoria do isolate: o `/metrics` roda em outro isolate e nao ve este registry. O que
 * esta serie responde e "esta funcao atendeu esta versao desde que o isolate subiu", exposto no
 * cabecalho `X-Estoki-Contract-Version` da resposta e disponivel por `lerContagemContratos()` para
 * log de fim de invocacao. Para o dado agregado de verdade, `metrics/index.ts` soma a mesma coisa a
 * partir de `webhook_events.version`.
 */
import { PROM_CONTENT_TYPE, PrometheusRegistry } from "../prometheus.ts";
import type { Contrato, VersaoResolvida } from "./registry.ts";

export interface ContagemVersao {
  readonly funcao: string;
  readonly versao: string;
  readonly total: number;
}

const contagens = new Map<string, number>();

function chave(funcao: string, versao: string): string {
  return `${funcao}\u0000${versao}`;
}

/**
 * Registra uma requisicao atendida. Chamar depois do `resolveVersion` OK e antes de responder: o
 * caso `UNSUPPORTED_VERSION` tambem conta, porque uma origem pedindo versao morta e sinal de que
 * alguem nao atualizou o emissor.
 */
export function registrarVersaoAtendida(
  contrato: Contrato,
  resultado: { versao: VersaoResolvida["versao"]; origem: VersaoResolvida["origem"] } | string,
): void {
  const versao = typeof resultado === "string" ? resultado : resultado.versao.versao;
  const k = chave(contrato.nome, versao);
  contagens.set(k, (contagens.get(k) ?? 0) + 1);
}

/** Retrato das contagens do isolate, ordenado por funcao e versao. */
export function lerContagemContratos(): ContagemVersao[] {
  return [...contagens.entries()]
    .map(([k, total]) => {
      const [funcao, versao] = k.split("\u0000");
      return { funcao, versao, total };
    })
    .sort((a, b) =>
      a.funcao === b.funcao ? a.versao.localeCompare(b.versao) : a.funcao.localeCompare(b.funcao)
    );
}

/** Zera o estado — so para teste. */
export function limparContagemContratos(): void {
  contagens.clear();
}

/**
 * Versoes que estao atendendo trafego e ja constam como depreciadas no contrato: e exatamente a
 * lista que vai quebrar no `Sunset` e deveria estar em `alertas_historico`.
 */
export function versoesDepreciadasEmUso(contrato: Contrato): ContagemVersao[] {
  return lerContagemContratos().filter((c) => {
    if (c.funcao !== contrato.nome) return false;
    const definida = contrato.versoes.find((v) => v.versao === c.versao);
    return definida?.status === "depreciada";
  });
}

/** Renderiza as contagens no formato Prometheus, pronto para concatenar em outro texto. */
export function renderContagemContratos(): string {
  const reg = new PrometheusRegistry();
  for (const c of lerContagemContratos()) {
    reg.add("estoki_contract_requests_total", c.total, {
      help: "Requisicoes atendidas por funcao e versao de contrato (desde o start do isolate).",
      type: "counter",
      labels: { funcao: c.funcao, versao: c.versao },
    });
  }
  return reg.render();
}

export { PROM_CONTENT_TYPE };
