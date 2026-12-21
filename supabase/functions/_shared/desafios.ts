/**
 * Desafios diarios: resolucao da data ativa do dia.
 *
 * O app manda `{ data: "AAAA-MM-DD" }` no fuso do operador (`dataLocalISO`, America/Sao_Paulo)
 * e a funcao ignorava o corpo, usando `new Date().toISOString()` (UTC): entre 21h e 23h59 de
 * Brasilia os desafios nasciam com a data de "amanha" e a tela ficava vazia (F188).
 * Chamada de cron nao manda corpo: nesse caso vale o dia UTC.
 */

const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

function dataValida(valor: string): boolean {
  if (!FORMATO_DATA.test(valor)) return false;
  const [ano, mes, dia] = valor.split("-").map(Number);
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

/** Data ativa (`AAAA-MM-DD`) pedida no corpo da chamada; invalida ou ausente cai no dia UTC. */
export function resolverDataAtivo(corpo: unknown, agora: Date = new Date()): string {
  const data = corpo && typeof corpo === "object" ? (corpo as { data?: unknown }).data : undefined;
  if (typeof data === "string" && dataValida(data.trim())) return data.trim();
  return agora.toISOString().slice(0, 10);
}
