import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Contraste dos tokens de texto secundario (E-170): o tema escuro declarava
 * `--muted-foreground: 220 10% 50%`, que da 4,40:1 sobre o card e 4,02:1 sobre o
 * `--muted` — abaixo do minimo AA de 4,5:1 nos dois fundos onde o token e usado.
 * A guarda le o `src/index.css` real para o token nao regredir sem ninguem notar.
 */
const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");

interface Hsl {
  h: number;
  s: number;
  l: number;
}

function lerBloco(seletor: string): Record<string, Hsl> {
  const inicio = css.indexOf(seletor);
  if (inicio < 0) throw new Error(`bloco ${seletor} nao encontrado no index.css`);
  const fim = css.indexOf("}", inicio);
  const corpo = css.slice(inicio, fim);
  const tokens: Record<string, Hsl> = {};
  const re = /--([a-z-]+):\s*(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(corpo)) !== null) {
    tokens[m[1]] = { h: Number(m[2]), s: Number(m[3]), l: Number(m[4]) };
  }
  return tokens;
}

function luminancia({ h, s, l }: Hsl): number {
  const sat = s / 100;
  const lig = l / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lig - c / 2;
  let rgb: [number, number, number];
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const canal = (v: number) => {
    const n = v + m;
    return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(rgb[0]) + 0.7152 * canal(rgb[1]) + 0.0722 * canal(rgb[2]);
}

function contraste(a: Hsl, b: Hsl): number {
  const la = luminancia(a);
  const lb = luminancia(b);
  const alto = Math.max(la, lb);
  const baixo = Math.min(la, lb);
  return (alto + 0.05) / (baixo + 0.05);
}

describe("contraste dos tokens de texto secundario", () => {
  const escuro = lerBloco(".dark {");
  const claro = lerBloco(":root {");

  it.each(["background", "card", "muted"])(
    "tema escuro: muted-foreground sobre %s >= 4,5:1",
    (fundo) => {
      expect(escuro["muted-foreground"]).toBeDefined();
      expect(escuro[fundo]).toBeDefined();
      expect(contraste(escuro["muted-foreground"], escuro[fundo])).toBeGreaterThanOrEqual(4.5);
    }
  );

  it.each(["background", "card"])("tema claro: muted-foreground sobre %s >= 4,5:1", (fundo) => {
    expect(claro["muted-foreground"]).toBeDefined();
    expect(claro[fundo]).toBeDefined();
    expect(contraste(claro["muted-foreground"], claro[fundo])).toBeGreaterThanOrEqual(4.5);
  });
});
