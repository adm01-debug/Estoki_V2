export const maskCPF = (value: string): string => {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
};

export const maskCNPJ = (value: string): string => {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2")
    .slice(0, 18);
};

/** CPF até 11 dígitos, CNPJ dali em diante. */
export const maskDocumento = (value: string): string =>
  value.replace(/\D/g, "").length > 11 ? maskCNPJ(value) : maskCPF(value);

/** Fixo (10 dígitos) ou celular (11). O +55 colado junto sai: o campo guarda DDD e número. */
export const maskPhone = (value: string): string => {
  const digitos = value.replace(/\D/g, "");
  const nacional = digitos.length > 11 ? digitos.replace(/^55/, "") : digitos;
  return nacional
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(nacional.length > 10 ? /(\d{5})(\d{1,4})$/ : /(\d{4})(\d{1,4})$/, "$1-$2");
};

/**
 * Formas em que um documento digitado na busca pode estar gravado: como veio, só dígitos, ou com a
 * pontuação de CPF ou de CNPJ. Os cadastros antigos têm as duas formas.
 */
export const variantesDeDocumento = (termo: string): string[] => {
  const digitos = termo.replace(/\D/g, "");
  if (digitos.length < 3 || /[^\d\s./-]/.test(termo)) return [termo];
  return [...new Set([termo, digitos, maskCPF(digitos), maskCNPJ(digitos)])];
};

export const maskCEP = (value: string): string => {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{5})(\d)/, "$1-$2")
    .slice(0, 9);
};

export const maskCurrency = (value: number): string => {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
};
