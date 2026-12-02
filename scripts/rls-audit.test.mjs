// Gate de RLS (scripts/rls-audit.mjs) — fixa as três regras que passaram a reprovar.
// Antes destes testes o script só olhava `ENABLE ROW LEVEL SECURITY`: tabela com RLS e sem
// nenhuma policy saía 0 (etapa 109), e o corpo da policy nunca era lido, então policy sem
// `TO` (vale para `anon`, etapa 261) e policy de escrita sem `WITH CHECK` (etapa 265)
// passavam batidas. O script é textual e resolve caminhos a partir do cwd, então cada caso
// roda num diretório descartável com suas próprias migrations e seu próprio baseline.

import test, { after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const SCRIPT = resolve(import.meta.dirname, "rls-audit.mjs");

/** Cria um repo-fixture com as migrations dadas e devolve seu diretório. */
const descartaveis = [];
const fixture = (migrations) => {
  const dir = mkdtempSync(join(tmpdir(), "rls-audit-"));
  descartaveis.push(dir);
  mkdirSync(join(dir, "supabase", "migrations"), { recursive: true });
  for (const [nome, sql] of Object.entries(migrations))
    writeFileSync(join(dir, "supabase", "migrations", nome), sql);
  return dir;
};
after(() => {
  for (const dir of descartaveis) rmSync(dir, { recursive: true, force: true });
});

const rodar = (dir, args = []) =>
  spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, encoding: "utf8" });

/** Congela o passivo da fixture como baseline, do jeito que a main faz. */
const comBaseline = (migrations) => {
  const dir = fixture(migrations);
  const r = rodar(dir, ["--update"]);
  assert.equal(r.status, 0, r.stderr);
  return dir;
};

const TABELA_OK = `CREATE TABLE public.itens (id uuid primary key);
ALTER TABLE public.itens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "itens_leitura" ON public.itens FOR SELECT TO authenticated USING (true);
`;

test("tabela com RLS e sem nenhuma policy reprova (etapa 109)", () => {
  const dir = comBaseline({ "001_ok.sql": TABELA_OK });
  writeFileSync(
    join(dir, "supabase", "migrations", "002_sem_policy.sql"),
    `CREATE TABLE public.orfa (id uuid primary key);
ALTER TABLE public.orfa ENABLE ROW LEVEL SECURITY;
`
  );
  const r = rodar(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Tabelas sem `CREATE POLICY`[\s\S]*public\.orfa/);
});

test("policy nova sem cláusula TO reprova e é nomeada com arquivo e linha (etapa 261)", () => {
  const dir = comBaseline({ "001_ok.sql": TABELA_OK });
  writeFileSync(
    join(dir, "supabase", "migrations", "002_sem_to.sql"),
    `CREATE POLICY "aberta"
  ON public.itens
  FOR SELECT
  USING (true);
`
  );
  const r = rodar(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /002_sem_to\.sql:1` — policy `aberta`/);
});

test("policy nova FOR UPDATE sem WITH CHECK reprova (etapa 265)", () => {
  const dir = comBaseline({ "001_ok.sql": TABELA_OK });
  writeFileSync(
    join(dir, "supabase", "migrations", "002_sem_check.sql"),
    `CREATE POLICY "edita" ON public.itens FOR UPDATE TO authenticated USING (true);
`
  );
  const r = rodar(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /sem `WITH CHECK`[\s\S]*002_sem_check\.sql:1` — policy `edita`/);
});

test("passivo congelado no baseline não reprova, e comentário não conta como policy", () => {
  const dir = comBaseline({
    "001_ok.sql": TABELA_OK,
    "002_passivo.sql": `CREATE POLICY "legada" ON public.itens FOR ALL USING (true);
-- CREATE POLICY "comentada" ON public.itens FOR SELECT USING (true);
`,
  });
  const r = rodar(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /sem cláusula `TO`: \*\*1\*\* \(baseline 1\)/);
  const baseline = JSON.parse(readFileSync(join(dir, ".rls-audit-baseline.json"), "utf8"));
  assert.equal(baseline.semTo.total, 1);
  assert.equal(baseline.semWithCheck.total, 1);
});

test("relatório termina com exatamente uma quebra de linha (format:check)", () => {
  const dir = comBaseline({ "001_ok.sql": TABELA_OK });
  assert.equal(rodar(dir).status, 0);
  const md = readFileSync(join(dir, ".qa-report", "rls-audit.md"), "utf8");
  assert.match(md, /[^\n]\n$/);
});

// Os quatro casos abaixo são falsos positivos/negativos medidos na revisão desta PR: cada um
// reprova no código anterior (ANTES) e passa agora. São o contrato que impede a volta deles.

test("policy escrita sem o prefixo `public.` conta como policy da tabela (falso positivo)", () => {
  const dir = comBaseline({
    "001_ok.sql": TABELA_OK,
    "002_sem_schema.sql": `CREATE TABLE public.alvo (id uuid primary key);
ALTER TABLE public.alvo ENABLE ROW LEVEL SECURITY;
CREATE POLICY "alvo_sel" ON alvo FOR SELECT TO authenticated USING (true);
`,
  });
  const r = rodar(dir);
  assert.equal(r.status, 0, r.stdout);
  assert.doesNotMatch(r.stdout, /public\.alvo/);
});

test("`to authenticated` dentro do NOME da policy não vale como cláusula TO (falso negativo)", () => {
  const dir = comBaseline({ "001_ok.sql": TABELA_OK });
  writeFileSync(
    join(dir, "supabase", "migrations", "002_nome.sql"),
    `CREATE POLICY "acesso to authenticated users" ON public.itens FOR SELECT USING (true);
`
  );
  const r = rodar(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /002_nome\.sql:1` — policy `acesso to authenticated users`/);
});

test("`;` dentro de literal não corta o corpo da policy (falso positivo)", () => {
  const dir = comBaseline({ "001_ok.sql": TABELA_OK });
  writeFileSync(
    join(dir, "supabase", "migrations", "002_literal.sql"),
    `CREATE POLICY "escreve" ON public.itens FOR UPDATE TO authenticated USING (nome <> 'x;y') WITH CHECK (true);
`
  );
  const r = rodar(dir);
  assert.equal(r.status, 0, r.stdout);
});

test("policy sem cláusula FOR é FOR ALL e exige WITH CHECK (falso negativo)", () => {
  const dir = comBaseline({ "001_ok.sql": TABELA_OK });
  writeFileSync(
    join(dir, "supabase", "migrations", "002_sem_for.sql"),
    `CREATE POLICY "sem_for_nenhum" ON public.itens TO authenticated USING (true);
`
  );
  const r = rodar(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /sem `WITH CHECK`[\s\S]*002_sem_for\.sql:1` — policy `sem_for_nenhum`/);
});
