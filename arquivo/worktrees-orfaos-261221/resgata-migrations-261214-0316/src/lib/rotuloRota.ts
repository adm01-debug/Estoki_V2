/**
 * Rótulo legível derivado do pathname (U-096/U-097).
 * Usado quando a página não declara `title` no AppLayout.
 * Ignora segmentos que parecem id (muito longos ou numéricos).
 */
export function rotuloDaRota(pathname: string): string {
  const segmentos = pathname.split("/").filter(Boolean);
  const ultimo = [...segmentos].reverse().find((s) => s.length <= 20 && !/^\d+$/.test(s));
  if (!ultimo) return "";
  const texto = decodeURIComponent(ultimo).replace(/[-_]+/g, " ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
