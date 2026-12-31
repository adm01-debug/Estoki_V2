import { z } from "zod";

/** Célula de texto. No Excel, código só de números chega como número. */
export const textoDaPlanilha = z.preprocess(
  (v) => (typeof v === "number" ? String(v) : typeof v === "string" ? v.trim() : v),
  z.string().min(1)
);

/**
 * Quantidade inteira. Célula vazia é erro, não zero: zero apagaria o saldo. "1.000" é mil.
 */
export const inteiroDaPlanilha = z.preprocess((v) => {
  if (typeof v !== "string") return v ?? undefined;
  const texto = v.trim();
  if (!texto) return undefined;
  return Number(/^\d{1,3}(\.\d{3})+$/.test(texto) ? texto.replace(/\./g, "") : texto);
}, z.number().int().min(0));
