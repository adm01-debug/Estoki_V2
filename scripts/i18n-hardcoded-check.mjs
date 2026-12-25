#!/usr/bin/env node
/**
 * i18n Hardcoded Check — detecta strings PT-BR hard-coded em JSX (fora de t()).
 * Estratégia: heurística que captura texto entre `>...<` em .tsx contendo palavras
 * acentuadas ou conectores PT-BR comuns. Usa baseline em `.i18n-hardcoded-baseline.json`
 * para evitar quebrar o build a cada nova ocorrência — só falha em regressão.
 *
 * Uso:
 *   node scripts/i18n-hardcoded-check.mjs           # verifica vs baseline
 *   node scripts/i18n-hardcoded-check.mjs --update  # regrava baseline
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import * as path from "node:path";

const ROOT = "src";
const BASELINE = ".i18n-hardcoded-baseline.json";
const UPDATE = process.argv.includes("--update");

const ALLOWED_TAGS = /^(script|style|code|pre)$/i;
const PT_HINT = /[áéíóúâêôãõçÁÉÍÓÚÂÊÔÃÕÇ]|\b(de|da|do|para|com|sem|não|é|em|os|as|um|uma|por)\b/i;
const PT_WORDS =
  /\b(buscar|nenhum|nenhuma|todos|todas|produto|produtos|tipo|total|fornecedor|fornecedores|quantidade|data|exportar|zona|encontrado|encontrados|encontrada|estoque|carregando|carregar|ativo|itens|lote|lotes|alertas|filtro|filtros|pendentes|selecione|motivo|triagem|triagens|erro|capacidade|recebimento|recebimentos|nova|novo|cancelar|pedido|pedidos|detalhes|valor|alerta|acesso|registrado|destino|unidade|voltar|principal|tarefas|tarefa|operador|romaneio|romaneios|busca|salvar|salvos|negado|baixa|abrir|etiquetas|etiqueta|volume|volumes|origem|opcional|validade|entrada|importar|importando|prevista|dispositivos|conferidos|conferido|atividade|recente|recentes|filtrar|conquistas|desafios|modo|dados|funciona|clientes|integridade|separados|separado|palete|classe|quando|trocas|deu|errado|duplicar|produtividade|rastreabilidade|ponto|picking|confirmar|livres|lentas|entidade|acuracidade|inicial|meu|nome|concluido|concluida|excluir|renomear|inserir|registrar|adicionar|editar|visualizar|limpar|saldo|status|sistema|qualidade|dias|texto|favoritos|conta|prioridade|urgente|rota|supervisor|progresso|ocupadas|dashboard|hoje|rascunho|confirmado|cancelado|atualizar|cidade|estado|cep|linha|campo|recebido|score|ranking|alto|baixo|finalizar|listar|imprimir|copiar|mover|reservado|disponivel|indisponivel|aberto|fechado|pendente|atrasado|transito|entre|ate|rascunhos)\b/i;
const IGNORE = /^[\s\d\W]*$/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) {
      if (/node_modules|\.git|dist|build|coverage|integrations\/supabase|i18n\/locales/.test(p))
        continue;
      // `src/vendor` é cópia byte-a-byte de outro repositório (kit promo-tarefas), presa
      // por `.promo-tarefas.lock`. Traduzir aqui some no próximo `vendor-sync` e ainda
      // quebra `check-promo-tarefas`; o texto do kit é PT-BR por desenho, não dívida deste repo.
      if (/(^|[\\/])src[\\/]vendor([\\/]|$)/.test(p)) continue;
      walk(p, out);
    } else if (/\.(tsx|jsx)$/.test(name)) out.push(p);
  }
  return out;
}

// Match >TEXT< (JSX text) OR "..."/'...' inside common attrs (placeholder, title, aria-label)
const RX_JSX_TEXT = />([^<>{}\n]{3,120})</g;
const RX_ATTR = /\b(placeholder|title|aria-label|alt|label)\s*=\s*["']([^"']{3,120})["']/g;

let total = 0;
const perFile = {};
for (const file of walk(ROOT)) {
  const src = readFileSync(file, "utf8");
  let count = 0;
  const push = (txt) => {
    const t = txt.trim();
    if (!t || IGNORE.test(t)) return;
    if (!PT_HINT.test(t) && !PT_WORDS.test(t)) return;
    // Skip if looks like a t('...') already, or an import
    if (/^\{.*\}$/.test(t)) return;
    count++;
  };
  let m;
  while ((m = RX_JSX_TEXT.exec(src))) push(m[1]);
  while ((m = RX_ATTR.exec(src))) push(m[2]);
  if (count > 0) {
    perFile[file] = count;
    total += count;
  }
}

if (UPDATE) {
  writeFileSync(
    BASELINE,
    JSON.stringify({ total, generatedAt: new Date().toISOString(), perFile }, null, 2) + "\n"
  );
  console.log(
    `[i18n-hardcoded] baseline atualizado: ${total} ocorrências em ${Object.keys(perFile).length} arquivos.`
  );
  process.exit(0);
}

let baseline = { total: Infinity, perFile: {} };
if (existsSync(BASELINE)) baseline = JSON.parse(readFileSync(BASELINE, "utf8"));
else console.warn(`[i18n-hardcoded] sem baseline — criando um agora (${total}).`);

const baselinePerFile = baseline.perFile ?? {};
const novos = [];
const pioraram = [];
for (const [file, count] of Object.entries(perFile)) {
  const before = baselinePerFile[file] ?? 0;
  if (count > before) {
    (before === 0 ? novos : pioraram).push([file, count, before]);
  }
}

console.log(`[i18n-hardcoded] atual=${total} baseline=${baseline.total}`);
if (novos.length || pioraram.length) {
  console.error(
    `❌ Regressão por arquivo: ${pioraram.length} arquivo(s) com mais strings e ${novos.length} arquivo(s) novo(s) com string PT.`
  );
  for (const [f, c, b] of pioraram) console.error(`  ${b} → ${c}\t${f}`);
  for (const [f, c] of novos) console.error(`  0 → ${c}\t${f}`);
  console.error(
    `Migre para t('...') ou atualize baseline: node scripts/i18n-hardcoded-check.mjs --update`
  );
  process.exit(1);
}
console.log(`✅ Sem regressão de i18n hard-coded (por arquivo).`);
