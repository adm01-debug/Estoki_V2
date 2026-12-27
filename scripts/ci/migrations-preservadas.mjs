#!/usr/bin/env node
/**
 * Migration preservada não volta para `supabase/migrations`.
 *
 * Duas listas, cada uma com o seu `indice.json`:
 *   - `supabase/migrations/_archived`: estavam na `main` e nunca devem rodar (já cobertas por outra, ou
 *     proibidas). O destino de cada uma está no índice;
 *   - `docs/banco/aplicadas-sem-arquivo`: versões que o banco tem e a pasta não.
 *
 * Por que recusar a volta: o aplicador e a integração do Supabase no GitHub executam o que está na pasta e
 * não está no registro do banco. A integração hoje para antes de aplicar, porque o registro tem versões
 * que a pasta não tem. Pôr essas versões na pasta tiraria essa barreira.
 *
 * Reprova também: preservada que sumiu ou mudou de conteúdo, e o mesmo conteúdo com outro número.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const PASTA = "supabase/migrations";
const ARQUIVADAS = `${PASTA}/_archived`;
const SO_NO_BANCO = "docs/banco/aplicadas-sem-arquivo";

const sha256 = (arquivo) =>
  crypto.createHash("sha256").update(fs.readFileSync(arquivo)).digest("hex");
/** O que o arquivo faz, sem comentários nem espaços: mudar só isso não o torna outra migration. */
const efeitoDe = (arquivo) =>
  fs
    .readFileSync(arquivo, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/--[^\n]*/g, "")
    .replace(/\s+/g, "");
const versaoDe = (nome) => nome.split("_")[0];
const ler = (raiz, pasta) =>
  JSON.parse(fs.readFileSync(path.join(raiz, pasta, "indice.json"), "utf8"));

/** Devolve os problemas encontrados; lista vazia = nada voltou e nada se perdeu. */
export function verificar(raiz = ".") {
  const erros = [];
  const { preservadas } = ler(raiz, ARQUIVADAS);
  const { com_arquivo_aqui: guardadas, registro_em_dobro: emDobro } = ler(raiz, SO_NO_BANCO);

  const conferir = (pasta, itens) => {
    for (const { arquivo, sha256: esperado } of itens) {
      const caminho = path.join(raiz, pasta, arquivo);
      if (!fs.existsSync(caminho)) erros.push(`${pasta}/${arquivo}: sumiu`);
      else if (sha256(caminho) !== esperado) erros.push(`${pasta}/${arquivo}: mudou de conteúdo`);
    }
  };
  conferir(ARQUIVADAS, preservadas);
  conferir(SO_NO_BANCO, guardadas);

  const nomes = new Map(preservadas.map((p) => [path.basename(p.arquivo), p.motivo]));
  const efeitos = new Map(
    [
      ...preservadas.map((p) => `${ARQUIVADAS}/${p.arquivo}`),
      ...guardadas.map((p) => `${SO_NO_BANCO}/${p.arquivo}`),
    ]
      .filter((f) => fs.existsSync(path.join(raiz, f)))
      .map((f) => [efeitoDe(path.join(raiz, f)), path.basename(f)])
  );
  // Número que outra migration já usou no banco não pode ser recusado: ela é legítima na pasta.
  const versoes = new Map([
    ...preservadas
      .filter((p) => !p.versao_em_uso_por_outra)
      .map((p) => [p.versao, `preservada como ${path.basename(p.arquivo)}`]),
    ...guardadas.map((p) => [p.versao, `já aplicada; arquivo em ${SO_NO_BANCO}`]),
    ...emDobro.map((p) => [p.versao, `já aplicada como ${p.par}`]),
  ]);

  for (const nome of fs.readdirSync(path.join(raiz, PASTA)).filter((f) => f.endsWith(".sql"))) {
    const igual = efeitos.get(efeitoDe(path.join(raiz, PASTA, nome)));
    const motivo =
      nomes.get(nome) ??
      versoes.get(versaoDe(nome)) ??
      (igual ? `mesmo conteúdo de ${igual}` : undefined);
    if (motivo) erros.push(`${PASTA}/${nome}: não pode voltar. ${motivo}`);
  }

  const daPasta = new Set(
    fs
      .readdirSync(path.join(raiz, ARQUIVADAS), { recursive: true })
      .map((f) => String(f).split(path.sep).join("/"))
      .filter((f) => f.endsWith(".sql"))
  );
  for (const p of preservadas) daPasta.delete(p.arquivo);
  for (const f of daPasta) erros.push(`${ARQUIVADAS}/${f}: falta no indice.json`);
  return erros;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const erros = verificar();
  for (const e of erros) console.error(`[preservadas] ${e}`);
  if (erros.length) process.exit(1);
  console.log("[preservadas] ok: nenhuma voltou, nenhuma se perdeu");
}
