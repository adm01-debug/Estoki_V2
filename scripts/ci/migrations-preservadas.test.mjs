import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { verificar } from "./migrations-preservadas.mjs";

const PASTA = "supabase/migrations";
const ARQUIVADAS = `${PASTA}/_archived`;
const SO_NO_BANCO = "docs/banco/aplicadas-sem-arquivo";

/** Cópia da pasta de verdade, para mexer sem tocar no repositório. */
function copia(t) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), "preservadas-"));
  t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
  fs.cpSync(PASTA, path.join(raiz, PASTA), { recursive: true });
  fs.cpSync(SO_NO_BANCO, path.join(raiz, SO_NO_BANCO), { recursive: true });
  return raiz;
}
const indice = (pasta) => JSON.parse(fs.readFileSync(`${pasta}/indice.json`, "utf8"));
const por = (raiz, nome, conteudo = "select 2;\n") =>
  fs.writeFileSync(path.join(raiz, PASTA, nome), conteudo);

test("o repositório está em dia: nada voltou, nada se perdeu", () => {
  assert.deepEqual(verificar(), []);
});

test("nenhuma das preservadas pode voltar com o próprio nome", (t) => {
  const raiz = copia(t);
  const { preservadas } = indice(ARQUIVADAS);
  // A lista só cresce. Sem este piso, tirar a linha do índice e mover o arquivo passaria.
  assert.ok(preservadas.length >= 38, `só ${preservadas.length} preservadas no índice`);
  for (const p of preservadas) {
    fs.copyFileSync(`${ARQUIVADAS}/${p.arquivo}`, path.join(raiz, PASTA, path.basename(p.arquivo)));
  }
  assert.equal(verificar(raiz).length, preservadas.length);
});

test("versão que só existe no banco não pode ganhar arquivo na pasta", (t) => {
  const raiz = copia(t);
  const { com_arquivo_aqui: guardadas, registro_em_dobro: emDobro } = indice(SO_NO_BANCO);
  const versoes = [...guardadas, ...emDobro].map((p) => p.versao);
  for (const v of versoes) por(raiz, `${v}_volta.sql`);
  assert.equal(versoes.length, 97);
  assert.equal(verificar(raiz).length, versoes.length);
});

test("o mesmo conteúdo com outro número é recusado, mesmo com comentário ou espaço a mais", (t) => {
  const raiz = copia(t);
  const [p] = indice(ARQUIVADAS).preservadas.filter((x) => x.versao === "20270104120000");
  const original = fs.readFileSync(`${ARQUIVADAS}/${p.arquivo}`, "utf8");
  por(raiz, "20280101000000_nova.sql", original);
  por(
    raiz,
    "20280101000001_nova.sql",
    `-- outro cabeçalho\n\n${original.replaceAll("\n", "\n\n")}`
  );
  const erros = verificar(raiz);
  assert.equal(erros.length, 2);
  for (const e of erros) assert.match(e, /mesmo conteúdo/);
});

test("migration nova entra, e número já usado por outra continua livre para ela", (t) => {
  const raiz = copia(t);
  por(raiz, "20280101000000_nova.sql");
  const [p] = indice(ARQUIVADAS).preservadas.filter((x) => x.versao_em_uso_por_outra);
  por(raiz, `${p.versao}_outra.sql`);
  assert.deepEqual(verificar(raiz), []);
});

test("preservada apagada, alterada ou fora do índice é recusada", (t) => {
  const raiz = copia(t);
  const [a, b] = indice(ARQUIVADAS).preservadas;
  fs.rmSync(path.join(raiz, ARQUIVADAS, a.arquivo));
  fs.appendFileSync(path.join(raiz, ARQUIVADAS, b.arquivo), "-- x\n");
  fs.writeFileSync(path.join(raiz, ARQUIVADAS, "20280101000000_solta.sql"), "select 1;\n");
  const erros = verificar(raiz).join("\n");
  assert.match(erros, /sumiu/);
  assert.match(erros, /mudou de conteúdo/);
  assert.match(erros, /20280101000000_solta\.sql: falta no indice/);
});
