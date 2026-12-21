/**
 * Data no fuso do operador, como `AAAA-MM-DD`.
 *
 * `new Date().toISOString().split("T")[0]` devolve o dia em UTC. Em Brasilia (UTC-3) isso
 * vira "amanha" a partir das 21h: o check-in registrado as 22h cai na data seguinte, o
 * streak de quem trabalha a noite e perdido e o calendario marca o dia errado.
 *
 * `toISOString` e correto para timestamptz (instante), nao para "que dia e hoje".
 */
export function dataLocalISO(data: Date = new Date()): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}
