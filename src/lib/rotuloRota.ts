import { menuItems } from "@/config/menu";

/**
 * Rótulo legível derivado do pathname (U-096/U-097).
 * Usado quando a página não declara `title` no AppLayout.
 * Ignora segmentos que parecem id (muito longos ou numéricos).
 */
export function rotuloDaRota(pathname: string): string {
  // E-184: o slug da URL perde acento ("Configuracoes"). Quando a rota está no menu,
  // o nome de lá já é o rótulo certo — vale para a aba, o page_view e o leitor de tela.
  const doMenu = [...menuItems]
    .filter((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
  if (doMenu) return doMenu.name;

  const segmentos = pathname.split("/").filter(Boolean);
  const ultimo = [...segmentos].reverse().find((s) => s.length <= 20 && !/^\d+$/.test(s));
  if (!ultimo) return "";
  const texto = decodeURIComponent(ultimo).replace(/[-_]+/g, " ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
