/**
 * F281: data de calendario do dialogo -> instante de meia-noite LOCAL em ISO.
 *
 * `date.toISOString()` de um `new Date(2026, 11, 23)` em Brasilia (UTC-3) devolve
 * `2026-12-23T03:00:00Z`; se o ciclo for lido com recorte de dia em UTC, nasce um dia
 * a frente. Fixar 00:00 local mantem o dia escolhido em qualquer fuso.
 */
export function dataAgendadaLocal(data: Date): string {
  const local = new Date(data.getFullYear(), data.getMonth(), data.getDate(), 0, 0, 0, 0);
  return local.toISOString();
}
