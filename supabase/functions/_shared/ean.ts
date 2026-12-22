// Validacao de codigo de barras usada por validate-ean e scan-barcode.
export type FormatoEan = "EAN-8" | "UPC-A" | "EAN-13" | "GTIN-14";

const TAMANHOS: Record<number, FormatoEan> = {
  8: "EAN-8",
  12: "UPC-A",
  13: "EAN-13",
  14: "GTIN-14",
};

export function normalizarCodigo(bruto: unknown): string {
  return typeof bruto === "string" ? bruto.replace(/[\s-]/g, "") : "";
}

export function formatoDoCodigo(codigo: string): FormatoEan | null {
  return TAMANHOS[codigo.length] ?? null;
}

/** Calcula o digito verificador GTIN (modulo 10, pesos 3/1 da direita para a esquerda). */
export function digitoVerificador(corpo: string): string | null {
  if (!/^\d+$/.test(corpo) || corpo.length < 7) return null;
  let soma = 0;
  let peso = 3;
  for (let i = corpo.length - 1; i >= 0; i--) {
    soma += Number(corpo[i]) * peso;
    peso = peso === 3 ? 1 : 3;
  }
  return String((10 - (soma % 10)) % 10);
}

export type ResultadoEan =
  | { valido: true; codigo: string; formato: FormatoEan; digitos: number }
  | { valido: false; codigo: string; formato: FormatoEan | null; motivo: string };

export function validarEan(bruto: unknown): ResultadoEan {
  const codigo = normalizarCodigo(bruto);
  const formato = formatoDoCodigo(codigo);
  if (!codigo) return { valido: false, codigo, formato: null, motivo: "codigo_ausente" };
  if (!/^\d+$/.test(codigo)) {
    return { valido: false, codigo, formato, motivo: "caracteres_nao_numericos" };
  }
  if (!formato) {
    return { valido: false, codigo, formato: null, motivo: "tamanho_invalido" };
  }
  const corpo = codigo.slice(0, -1);
  const esperado = digitoVerificador(corpo);
  if (esperado === null) return { valido: false, codigo, formato, motivo: "tamanho_invalido" };
  if (esperado !== codigo.slice(-1)) {
    return { valido: false, codigo, formato, motivo: "digito_verificador_invalido" };
  }
  return { valido: true, codigo, formato, digitos: codigo.length };
}

/** Gera o digito verificador a partir do corpo (util para correcao de cadastro). */
export function completarCodigo(corpo: string): string | null {
  const dv = digitoVerificador(normalizarCodigo(corpo));
  return dv === null ? null : `${normalizarCodigo(corpo)}${dv}`;
}
