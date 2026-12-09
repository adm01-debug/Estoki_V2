/**
 * Resolve o nome da transportadora do corpo bruto do webhook, antes de qualquer validacao de
 * schema — e preciso saber qual transportadora chamou para escolher QUAL segredo verificar
 * (`CARRIER_WEBHOOK_SECRET_<CARRIER>`), e isso tem que acontecer antes do JSON.parse "oficial"
 * que o restante do handler faz, porque aqui ainda nao sabemos se a assinatura e valida.
 */
export function lerCarrier(corpoBruto: string): string {
  let bruto: unknown;
  try {
    bruto = JSON.parse(corpoBruto);
  } catch {
    return "";
  }
  if (!bruto || typeof bruto !== "object") return "";
  const valor = (bruto as Record<string, unknown>).carrier;
  return typeof valor === "string" ? valor.trim() : "";
}

/** Nome da variavel de ambiente com o segredo desta transportadora. So caracteres ASCII
 *  seguros para nome de env var — uma transportadora com nome "estranho" no corpo nao deve
 *  conseguir sondar nomes de variavel arbitrarios. */
export function nomeSegredoCarrier(carrier: string): string {
  const normalizado = carrier.toUpperCase().replace(/[^A-Z0-9]/g, "_");
  return `CARRIER_WEBHOOK_SECRET_${normalizado}`;
}
