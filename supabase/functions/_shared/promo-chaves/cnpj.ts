/**
 * CNPJ alfanumérico (E039) — a chave do dono do cadastro, sem perder a letra.
 *
 * A partir de julho/2026 o CNPJ tem 12 posições ALFANUMÉRICAS + 2 dígitos
 * verificadores (IN RFB 2.229/2024). Todo código que "limpa" CNPJ com
 * `replace(/\D/g, '')` ou valida com `^[0-9]{14}$` destrói a chave na porta de
 * entrada: `12ABC34501DE35` viraria `123450135`, que não casa com nada e não
 * volta atrás. O gate `scripts/check-chaves-mestras.mjs` reprova esse padrão;
 * este módulo é o que entra no lugar.
 *
 * O dígito verificador usa o mesmo mod 11 de sempre, com o valor de cada
 * caractere = código ASCII − 48 ('0'→0 … '9'→9, 'A'→17 … 'Z'→42).
 *
 *   deno test --node-modules-dir=none edge/_shared/promo-chaves/cnpj.test.ts
 */
export const TAMANHO_CNPJ = 14;

/** Só separador de formatação sai; letra e dígito ficam. */
const SEPARADORES = /[.\-/\s]/g;
const FORMATO = /^[0-9A-Z]{12}[0-9]{2}$/;
const PESOS_DV1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_DV2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Tira a formatação e põe em maiúscula, SEM apagar letra. Não valida: devolve
 * o que sobrou (pode ter tamanho diferente de 14) para quem chamou decidir.
 */
export function normalizaCnpj(valor: string | null | undefined): string {
  return (valor ?? '').toUpperCase().replace(SEPARADORES, '');
}

function valorDoCaractere(ch: string): number {
  return ch.charCodeAt(0) - 48;
}

function digito(base: string, pesos: number[]): number {
  let soma = 0;
  for (let i = 0; i < pesos.length; i++) soma += valorDoCaractere(base[i]) * pesos[i];
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/** `true` quando o CNPJ tem letra em alguma das 12 primeiras posições. */
export function ehCnpjAlfanumerico(valor: string | null | undefined): boolean {
  const cnpj = normalizaCnpj(valor);
  return FORMATO.test(cnpj) && /[A-Z]/.test(cnpj.slice(0, 12));
}

/** Formato + os dois dígitos verificadores. Recusa caractere repetido 14x. */
export function validaCnpj(valor: string | null | undefined): boolean {
  const cnpj = normalizaCnpj(valor);
  if (!FORMATO.test(cnpj)) return false;
  if (new Set(cnpj).size === 1) return false;
  const base = cnpj.slice(0, 12);
  const dv1 = digito(base, PESOS_DV1);
  const dv2 = digito(base + String(dv1), PESOS_DV2);
  return cnpj.slice(12) === `${dv1}${dv2}`;
}

/** Os dois DVs de uma base de 12 posições alfanuméricas. */
export function digitosVerificadores(base12: string): string {
  const base = normalizaCnpj(base12);
  if (!/^[0-9A-Z]{12}$/.test(base)) throw new Error('base do CNPJ precisa ter 12 posições alfanuméricas');
  const dv1 = digito(base, PESOS_DV1);
  return `${dv1}${digito(base + String(dv1), PESOS_DV2)}`;
}

/** `12.ABC.345/01DE-35` — máscara para exibir, nunca para gravar. */
export function formataCnpj(valor: string | null | undefined): string {
  const cnpj = normalizaCnpj(valor);
  if (!FORMATO.test(cnpj)) return cnpj;
  return `${cnpj.slice(0, 2)}.${cnpj.slice(2, 5)}.${cnpj.slice(5, 8)}/${cnpj.slice(8, 12)}-${cnpj.slice(12)}`;
}
