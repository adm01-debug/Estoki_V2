/**
 * Validadores de documento brasileiro usados por `validate-data`.
 *
 * Nao existia nenhuma validacao de CPF/CNPJ/CEP no repo (grep em src/ e
 * supabase/functions/_shared/ = 0). Estes conferem o digito verificador de
 * verdade — nao apenas o tamanho.
 */

export type ResultadoDocumento =
  | { valido: true; normalizado: string; tipo: "cpf" | "cnpj" | "cep" | "telefone" }
  | { valido: false; normalizado: string; motivo: string };

export function soDigitos(bruto: unknown): string {
  return String(bruto ?? "").replace(/\D/g, "");
}

function digitoModulo11(digitos: string, pesos: number[]): number {
  const soma = pesos.reduce((acc, peso, i) => acc + Number(digitos[i]) * peso, 0);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

const PESOS_CPF1 = [10, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CPF2 = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CNPJ1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CNPJ2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

export function validarCpf(bruto: unknown): ResultadoDocumento {
  const d = soDigitos(bruto);
  if (d.length !== 11) return { valido: false, normalizado: d, motivo: "tamanho_invalido" };
  if (/^(\d)\1{10}$/.test(d)) return { valido: false, normalizado: d, motivo: "digitos_repetidos" };
  const dv1 = digitoModulo11(d, PESOS_CPF1);
  const dv2 = digitoModulo11(d, PESOS_CPF2);
  if (Number(d[9]) !== dv1 || Number(d[10]) !== dv2) {
    return { valido: false, normalizado: d, motivo: "digito_verificador_invalido" };
  }
  return { valido: true, normalizado: d, tipo: "cpf" };
}

export function validarCnpj(bruto: unknown): ResultadoDocumento {
  const d = soDigitos(bruto);
  if (d.length !== 14) return { valido: false, normalizado: d, motivo: "tamanho_invalido" };
  if (/^(\d)\1{13}$/.test(d)) return { valido: false, normalizado: d, motivo: "digitos_repetidos" };
  const dv1 = digitoModulo11(d, PESOS_CNPJ1);
  const dv2 = digitoModulo11(d, PESOS_CNPJ2);
  if (Number(d[12]) !== dv1 || Number(d[13]) !== dv2) {
    return { valido: false, normalizado: d, motivo: "digito_verificador_invalido" };
  }
  return { valido: true, normalizado: d, tipo: "cnpj" };
}

export function validarCep(bruto: unknown): ResultadoDocumento {
  const d = soDigitos(bruto);
  if (d.length !== 8) return { valido: false, normalizado: d, motivo: "tamanho_invalido" };
  if (d === "00000000") return { valido: false, normalizado: d, motivo: "cep_inexistente" };
  return { valido: true, normalizado: d, tipo: "cep" };
}

export function validarEmail(bruto: unknown): { valido: boolean; normalizado: string; motivo?: string } {
  const normalizado = String(bruto ?? "").trim().toLowerCase();
  if (!normalizado) return { valido: false, normalizado, motivo: "codigo_ausente" };
  if (normalizado.length > 254) return { valido: false, normalizado, motivo: "tamanho_invalido" };
  const ok = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(normalizado);
  return ok ? { valido: true, normalizado } : { valido: false, normalizado, motivo: "formato_invalido" };
}

export function validarTelefone(bruto: unknown): ResultadoDocumento {
  const d = soDigitos(bruto);
  if (d.length !== 10 && d.length !== 11) {
    return { valido: false, normalizado: d, motivo: "tamanho_invalido" };
  }
  if (Number(d.slice(0, 2)) < 11 || Number(d.slice(0, 2)) > 99) {
    return { valido: false, normalizado: d, motivo: "ddd_invalido" };
  }
  const nono = d.length === 11 ? d[2] : null;
  if (nono === "0") return { valido: false, normalizado: d, motivo: "celular_sem_nono_digito" };
  return { valido: true, normalizado: d, tipo: "telefone" };
}
