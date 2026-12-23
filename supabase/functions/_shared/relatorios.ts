/**
 * Relatorios agendados (F667): mapa entre o "tipo" que a tela grava e o relatorio que a
 * funcao `reports` sabe gerar, a periodicidade da frequencia e o HTML do e-mail.
 *
 * A tela gravava tipos de negocio ("estoque", "triagem") e mandava `reportType` para
 * `send-email-alert`, cujo schema pede `to`/`subject`/`html`. O corpo era recusado com 400,
 * o erro era engolido e a linha levava `ultimo_envio` como se tivesse sido enviada.
 */

/** Relatorios existentes no enum de `supabase/functions/reports/index.ts`. */
export const RELATORIO_POR_TIPO: Record<string, string> = {
  estoque: "inventory_summary",
  movimentacao: "stock_movement_history",
  triagem: "receiving_performance",
  recebimento: "receiving_performance",
  expedicao: "shipping_performance",
  kpis: "kpi_dashboard",
  ocupacao: "location_utilization",
  validade: "expiry_report",
  divergencias: "inventory_accuracy",
  financeiro: "inventory_valuation",
  compras: "supplier_performance",
};

/** Quem chama nao escolhe relatorio arbitrario: `tipo` tem de estar aqui. */
export function relatorioDoTipo(tipo: string): string | null {
  return RELATORIO_POR_TIPO[tipo] ?? null;
}

const DIA = 86_400_000;

/** Intervalo em dias de cada frequencia. Frequencia desconhecida = null (nunca devido). */
export function periodicidadeEmDias(frequencia: string): number | null {
  switch (frequencia) {
    case "diario":
      return 1;
    case "semanal":
      return 7;
    case "mensal":
      return 30;
    default:
      return null;
  }
}

/**
 * ISO de quando o proximo envio passa a valer.
 *
 * Frequencia desconhecida vale 1 dia. Antes devolvia `null`, que ia para `proximo_envio`, e o
 * cron trata `proximo_envio` NULL como vencido: o relatorio saia de novo a cada rodada.
 * Medido na Resend em 21/12/2026: 23 e-mails "Movimentacao Diaria" em 24 h, um por hora (a
 * medicao de 20/12 registra a linha com frequencia "diaria"; aqui so existia "diario").
 */
export function proximoEnvio(frequencia: string, desde: Date = new Date()): string {
  const dias = periodicidadeEmDias(frequencia) ?? 1;
  return new Date(desde.getTime() + dias * DIA).toISOString();
}

const escaparHtml = (valor: string) =>
  valor.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Achata um valor da resposta do `reports` numa celula legivel. */
function celula(valor: unknown): string {
  if (valor === null || valor === undefined) return "";
  if (typeof valor === "object") return escaparHtml(JSON.stringify(valor));
  return escaparHtml(String(valor));
}

/**
 * HTML simples a partir do que `reports` devolveu. Aceita `{ dados: [...] }`, `{ rows: [...] }`
 * ou uma lista direta; qualquer outro formato vira so o resumo, para nao mandar HTML quebrado.
 */
export function montarHtmlRelatorio(
  nome: string,
  tipo: string,
  resultado: unknown,
  limiteLinhas = 50
): string {
  const titulo = `<h2>${escaparHtml(nome)}</h2><p>Tipo: ${escaparHtml(tipo)}</p>`;
  const corpo = resultado as Record<string, unknown> | unknown[] | null;
  const linhas: Record<string, unknown>[] = Array.isArray(corpo)
    ? (corpo as Record<string, unknown>[])
    : Array.isArray((corpo as Record<string, unknown> | null)?.dados)
      ? ((corpo as Record<string, unknown>).dados as Record<string, unknown>[])
      : Array.isArray((corpo as Record<string, unknown> | null)?.rows)
        ? ((corpo as Record<string, unknown>).rows as Record<string, unknown>[])
        : [];

  if (linhas.length === 0) {
    return `${titulo}<p>Sem dados para o periodo.</p>`;
  }

  const colunas = Object.keys(linhas[0]).slice(0, 12);
  const cabecalho = colunas.map((c) => `<th>${escaparHtml(c)}</th>`).join("");
  const corpoTabela = linhas
    .slice(0, limiteLinhas)
    .map((linha) => `<tr>${colunas.map((c) => `<td>${celula(linha[c])}</td>`).join("")}</tr>`)
    .join("");

  const aviso =
    linhas.length > limiteLinhas
      ? `<p>Mostrando ${limiteLinhas} de ${linhas.length} linhas.</p>`
      : "";

  return `${titulo}<table border="1" cellspacing="0" cellpadding="4"><thead><tr>${cabecalho}</tr></thead><tbody>${corpoTabela}</tbody></table>${aviso}`;
}
