#!/usr/bin/env node
/**
 * F153 — campo de formulário sem nome acessível.
 *
 * Um <Input>/<Textarea>/<Select> sem `aria-label`, sem `id` (ligado a um
 * <Label htmlFor>) e fora de um <FormControl> do shadcn é lido pelo leitor de
 * tela como "campo de edição", sem dizer o que preencher. O <FormControl>
 * injeta `id={formItemId}` no filho via Slot e o <FormLabel> aponta `htmlFor`
 * para ele, então esse caso conta como nomeado.
 *
 * Usa baseline congelado: o número pode cair, nunca subir.
 */
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const BASELINE = ".a11y-campos-baseline.json";
const RAIZES = ["src"];

function arquivos() {
  const lista = execSync(
    `grep -rlE '<(Input|Textarea|Select)\\b' ${RAIZES.join(" ")} --include=*.tsx`,
    {
      encoding: "utf8",
    }
  )
    .trim()
    .split("\n")
    .filter(Boolean);
  return lista.filter((f) => !f.startsWith("src/components/ui/"));
}

function camposSemNome(src) {
  const achados = [];
  // Comentário e string podem conter `<Input` textual (ex.: `RefObject<Input|null>`).
  const limpo = src
    .replace(/\/\*[\s\S]*?\*\//g, (t) => t.replace(/[^\n]/g, " "))
    .replace(/\/\/[^\n]*/g, "");
  src = limpo;
  const re = /<(Input|Textarea|Select)(?![A-Za-z])([\s\S]*?)(\/?)>/g;
  let m;
  while ((m = re.exec(src))) {
    const tag = m[1];
    const attrs = m[2];
    const selfClose = m[3] === "/";
    let corpo = "";
    if (!selfClose) {
      const fim = src.indexOf(`</${tag}>`, m.index);
      corpo = src.slice(m.index + m[0].length, fim < 0 ? m.index + m[0].length + 500 : fim);
    }
    // O <FormControl> pode envolver o campo (Input) ou estar dentro dele (Select > FormControl > SelectTrigger).
    const antes = src.slice(Math.max(0, m.index - 400), m.index);
    const envolto = /<FormControl>/.test(antes) || /<FormControl>/.test(corpo);
    // `\bid=` casaria dentro de `data-testid=`/`quick-add-input`; exige espaço ou início antes do nome.
    const nomeado =
      /(^|\s)aria-label(\s|=)|(^|\s)aria-labelledby(\s|=)|(^|\s)id=/.test(attrs + " " + corpo) ||
      envolto;
    if (!nomeado) achados.push(src.slice(Math.max(0, m.index - 60), m.index + 80));
  }
  return achados;
}

function mapear() {
  const mapa = {};
  for (const a of arquivos()) {
    const n = camposSemNome(readFileSync(a, "utf8")).length;
    if (n) mapa[a] = n;
  }
  return mapa;
}

const atual = mapear();
const total = Object.values(atual).reduce((s, n) => s + n, 0);

if (process.argv.includes("--gravar-baseline")) {
  writeFileSync(BASELINE, JSON.stringify(atual, null, 2) + "\n");
  console.log(`Baseline gravado: ${total} campo(s) sem nome acessível.`);
  process.exit(0);
}

const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : {};
const totalBase = Object.values(baseline).reduce((s, n) => s + n, 0);

const regressoes = [];
for (const [arq, n] of Object.entries(atual)) {
  if (n > (baseline[arq] ?? 0)) regressoes.push(`${arq}: ${baseline[arq] ?? 0} → ${n}`);
}

console.log(
  `Campos sem nome acessível hoje: **${total}** em ${Object.keys(atual).length} arquivo(s).`
);
console.log(`Baseline congelado: ${totalBase}.`);

if (regressoes.length) {
  console.error("\nRegressão de acessibilidade — campo novo sem nome acessível:");
  for (const r of regressoes) console.error(`  - ${r}`);
  console.error(
    "\nDê um nome ao campo: `aria-label`, `id` casado com <Label htmlFor>, ou envolva em <FormControl>."
  );
  process.exit(1);
}

if (total < totalBase) {
  writeFileSync(BASELINE, JSON.stringify(atual, null, 2) + "\n");
  console.log(`Baseline baixou para ${total}.`);
}
console.log("\nNenhum campo novo sem nome acessível.");
