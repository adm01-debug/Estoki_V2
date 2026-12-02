#!/usr/bin/env node
/**
 * Inventario do banco oficial -> inventario/estado/banco.json (fonte de consulta dos agentes).
 *
 * Tudo sai de comando: o SQL de leitura `scripts/inventario/banco.sql`, a lista de edge
 * functions publicadas e o uso de cada tabela no codigo (`.from('tabela')` em src/ e
 * supabase/functions/). Nada escrito a mao. Mesmo padrao do Promo_Gifts_V4.
 *
 * Dois jeitos de rodar:
 *   1) Com token (CI semanal / maquina com acesso):
 *        SUPABASE_ACCESS_TOKEN=... node scripts/inventario/gerar-banco.mjs
 *      Le pela Management API: POST /database/query/read-only (transacao so leitura) e
 *      GET /functions. Projeto fixo: ookjbflsnoefnsixrspc (SUPABASE_PROJECT_REF so troca
 *      para teste; qualquer outro valor exige INVENTARIO_PERMITIR_OUTRO_PROJETO=1).
 *   2) Sessao de agente sem token: rodar banco.sql no MCP oficial
 *      (MCP do projeto ookjbflsnoefnsixrspc, db_query/execute_sql), salvar a resposta num arquivo e
 *        node scripts/inventario/gerar-banco.mjs --entrada /caminho/resposta.json
 *      Aceita a resposta crua do MCP ({"rows":[{"inventario":{...}}]}) ou o objeto direto.
 *      Sem token, as edges publicadas ficam de fora (`edge_functions.publicadas: null`).
 *
 * Antes de gravar, recusa saida com cara de credencial (Bearer, JWT, sb_secret_).
 * Exit: 0 = gravado; 2 = entrada invalida, consulta falhou ou saida com credencial.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { citadosSemBanco, migrationsOrfas } from './coerencia.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SQL_PATH = path.join(RAIZ, 'scripts/inventario/banco.sql');
const SAIDA = path.join(RAIZ, 'inventario/estado/banco.json');
const PASTAS_CODIGO = ['src', 'supabase/functions'];
const EXTENSOES = /\.(ts|tsx|js|jsx|mjs)$/;
export const PROJETO_OFICIAL = 'ookjbflsnoefnsixrspc';
// SUPABASE_API_URL so existe para o teste apontar um servidor local.
const API = `${(process.env.SUPABASE_API_URL || 'https://api.supabase.com').replace(/\/$/, '')}/v1/projects`;

// Limiares dos alertas: o que um agente precisa saber antes de mexer no sistema.
export const LIMIARES = {
  taxaFalhaCronPct: 5,
  historicoCronMaisDe7Dias: 50000,
};

/**
 * Funcoes que PODEM ficar executaveis por `anon`: o fluxo pre-login (lockout/login), as funcoes
 * citadas em policy de RLS (executam com privilegio do chamador) e o probe publico de
 * disponibilidade. A lista do que foi REVOGADO esta em
 * supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql.
 */
// Enxugada por 20261126140000_SEC_login_rpc_service_role.sql: as 3 RPCs de lockout sairam daqui --
// sem consumidor no codigo, entregavam bloqueio dirigido e contorno do contador a quem tivesse a
// chave publica do bundle.
export const ANON_PRE_LOGIN = new Set([
  'has_role',
  'is_tenant_admin',
  'is_tenant_member',
  'effective_tenant_id',
  'default_tenant_id',
  'current_tenant_id',
  'get_backend_health',
]);

/** Algo com cara de credencial no texto? (mesma regra do Promo_Gifts_V4) */
export const PARECE_CREDENCIAL = /Bearer\s+[A-Za-z0-9._-]{20,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]+\.|sb_secret_/;

/** Extrai o objeto do inventario da Management API, do MCP (resposta ou envelope tools/call) ou do objeto direto. */
export function extrairInventario(bruto) {
  let dado = typeof bruto === 'string' ? JSON.parse(bruto.trim()) : bruto;
  // Envelope cru de tools/call do MCP: { result: { content: [{ type: 'text', text: '<json>' }] } }.
  const conteudo = dado?.result?.content ?? dado?.content;
  if (Array.isArray(conteudo) && typeof conteudo[0]?.text === 'string') dado = JSON.parse(conteudo[0].text);
  if (dado && Array.isArray(dado.rows)) dado = dado.rows[0];
  if (Array.isArray(dado)) dado = dado[0];
  if (dado && dado.inventario) dado = dado.inventario;
  if (typeof dado === 'string') dado = JSON.parse(dado);
  const faltando = ['format_version', 'medido_em', 'resumo', 'tabelas', 'cron']
    .filter((chave) => !(dado && chave in dado));
  if (faltando.length) throw new Error(`entrada sem as chaves: ${faltando.join(', ')}`);
  if (dado.format_version !== 1) throw new Error(`format_version ${dado.format_version} desconhecido (esperado 1)`);
  if (!Array.isArray(dado.tabelas) || dado.tabelas.length === 0) throw new Error('entrada sem tabelas');
  return dado;
}

function listarArquivos(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entrada.name === 'node_modules' || entrada.name.startsWith('.')) continue;
    const p = path.join(dir, entrada.name);
    if (entrada.isDirectory()) listarArquivos(p, acc);
    else if (EXTENSOES.test(entrada.name)) acc.push(p);
  }
  return acc;
}

/**
 * Uso de cada tabela no codigo de producao (testes fora): `.from('tabela')` do cliente
 * Supabase (sem `storage.from`, que e bucket) e acesso direto ao PostgREST `/rest/v1/tabela`.
 * Limite conhecido: `.from(variavel)` nao e resolvido.
 */
export function contarUsoNoCodigo(raiz, nomes) {
  const uso = Object.fromEntries(nomes.map((n) => [n, { src: 0, edges: 0 }]));
  const reFrom = /(\bstorage\s*)?\.from\(\s*['"`]([A-Za-z0-9_]+)['"`]/g;
  const reRest = /\/rest\/v1\/([A-Za-z0-9_]+)/g;
  for (const pasta of PASTAS_CODIGO) {
    const chave = pasta === 'src' ? 'src' : 'edges';
    for (const arquivo of listarArquivos(path.join(raiz, pasta))) {
      if (/(\.test\.|\.spec\.|__tests__)/.test(arquivo)) continue;
      const texto = fs.readFileSync(arquivo, 'utf8');
      for (const m of texto.matchAll(reFrom)) if (!m[1] && uso[m[2]]) uso[m[2]][chave] += 1;
      for (const m of texto.matchAll(reRest)) if (m[1] !== 'rpc' && uso[m[1]]) uso[m[1]][chave] += 1;
    }
  }
  return uso;
}

/**
 * A resposta e mesmo do banco oficial? Confere contra supabase/schema-manifest.json (foto da
 * producao mantida pelo types-sync), fonte independente do arquivo de entrada: pelo menos 90%
 * das tabelas do manifesto tem de estar na resposta, e vice-versa. Com `versoesRepo` (versoes dos
 * .sql de supabase/migrations/) confere tambem o ledger: um banco irmao com quase as mesmas tabelas
 * (ex.: o antigo do Lovable) passa no criterio das tabelas, mas nao tem as migrations recentes.
 */
export const LEDGER_TOLERANCIA = { versoesRecentes: 20, registrosPct: 10 };
export function conferirOrigem(dado, tabelasManifesto, versoesRepo = null) {
  const resposta = new Set(dado.tabelas.map((t) => t.nome));
  const manifesto = new Set(tabelasManifesto);
  const comuns = [...manifesto].filter((t) => resposta.has(t)).length;
  const cobreManifesto = manifesto.size ? comuns / manifesto.size : 0;
  const cobreResposta = resposta.size ? comuns / resposta.size : 0;
  if (manifesto.size && (cobreManifesto < 0.9 || cobreResposta < 0.9)) {
    throw new Error(`a resposta nao parece ser do banco oficial: ${comuns} tabelas em comum com o manifesto `
      + `(${Math.round(cobreManifesto * 100)}% do manifesto, ${Math.round(cobreResposta * 100)}% da resposta). `
      + 'Confira se o MCP usado aponta para o projeto ookjbflsnoefnsixrspc.');
  }
  const origem = { tabelas_em_comum_com_manifesto: comuns, tabelas_no_manifesto: manifesto.size };
  if (!versoesRepo?.length) return origem;
  const { ledger_versao_max: max, ledger_registros: registros } = dado.resumo ?? {};
  if (!max || !Number.isFinite(registros)) {
    throw new Error('a resposta nao traz resumo.ledger_versao_max/ledger_registros; rode o banco.sql atual.');
  }
  const recentes = [...versoesRepo].sort().reverse();
  const limite = recentes[Math.min(LEDGER_TOLERANCIA.versoesRecentes, recentes.length) - 1];
  if (String(max) < limite) {
    throw new Error(`a resposta nao parece ser do banco oficial: ledger com maior versao ${max}; `
      + `o repo tem ${versoesRepo.length} migrations e a ${LEDGER_TOLERANCIA.versoesRecentes}a mais recente e ${limite}. `
      + 'Confira se o MCP usado aponta para o projeto ookjbflsnoefnsixrspc.');
  }
  // Com a lista do ledger (banco.sql atual) a prova e de pertinencia: quase todo registro do ledger
  // tem de ser explicado por um .sql deste repo. Isso pega o banco irmao -- que trouxe migrations
  // que este repo nunca teve -- sem depender da diferenca de CONTAGEM, que mede outra coisa: em
  // 29/11/2026 o banco oficial estava 41% atras do repo (125 registros x 212 arquivos), e a
  // heuristica de contagem recusava a resposta correta. Sem a lista, cai na contagem antiga.
  if (Array.isArray(dado.ledger)) {
    const { ledger_fora_do_repo: estranhos = [] } = casarLedger(versoesRepo.map((v) => ({ arquivo: v, versao: v, nome: '' })), dado.ledger);
    const explicadoPct = registros ? (registros - estranhos.length) * 100 / registros : 100;
    if (explicadoPct < 100 - LEDGER_TOLERANCIA.registrosPct) {
      throw new Error(`a resposta nao parece ser do banco oficial: ${estranhos.length} de ${registros} registros do ledger `
        + `nao correspondem a nenhuma migration deste repo (${Math.round(explicadoPct)}% explicados). `
        + 'Confira se o MCP usado aponta para o projeto ookjbflsnoefnsixrspc.');
    }
    return { ...origem, ledger_registros: registros, migrations_no_repo: versoesRepo.length, ledger_explicado_pct: Math.round(explicadoPct) };
  }
  const difPct = Math.abs(registros - versoesRepo.length) * 100 / versoesRepo.length;
  if (difPct > LEDGER_TOLERANCIA.registrosPct) {
    throw new Error(`a resposta nao parece ser do banco oficial: ledger com ${registros} registros contra `
      + `${versoesRepo.length} migrations no repo, e a resposta nao traz a lista do ledger para conferir uma a uma. `
      + 'Rode o banco.sql atual (ele publica `ledger`) ou confira se o MCP aponta para ookjbflsnoefnsixrspc.');
  }
  return { ...origem, ledger_registros: registros, migrations_no_repo: versoesRepo.length };
}

/** Versoes (prefixo numerico) dos .sql de supabase/migrations/ (sem _foreign/ e _superseded/). */
export const versoesDoRepo = (raiz) => fs.readdirSync(path.join(raiz, 'supabase/migrations'))
  .filter((f) => /^\d+_.*\.sql$/.test(f)).map((f) => f.split('_')[0]);

/** Arquivos .sql de supabase/migrations/ com a versao (prefixo) e o nome (sufixo, sem extensao). */
export const migrationsDoRepo = (raiz) => fs.readdirSync(path.join(raiz, 'supabase/migrations'))
  .filter((f) => /^\d+_.*\.sql$/.test(f))
  .map((f) => {
    const corte = f.indexOf('_');
    return { arquivo: f, versao: f.slice(0, corte), nome: f.slice(corte + 1).replace(/\.sql$/, '') };
  })
  .sort((a, b) => (a.arquivo < b.arquivo ? -1 : a.arquivo > b.arquivo ? 1 : 0));

// O ledger carimba segundos proprios: visto em producao `ledger 20260512154025` para o arquivo
// `20260512154028_...`. Casar so por igualdade exata acusa migration aplicada como nao aplicada.
// 120s cobre a defasagem observada sem deixar o casamento ambiguo: quando duas versoes caem na
// mesma janela, a igualdade exata e o nome resolvem antes (ver ordem das tres passadas abaixo).
export const LEDGER_SEGUNDOS_TOLERANCIA = 120;

// Carimbo impossivel (ex. `20261130139997`, segundos 97) NAO pode virar data: Date.UTC normaliza
// o excedente em silencio e joga a versao para outro dia, o que criaria casamento falso entre duas
// migrations distantes. Fora de faixa devolve NaN e a passada por proximidade simplesmente ignora.
const emSegundos = (versao) => {
  const v = String(versao).replace(/\D/g, '').padEnd(14, '0').slice(0, 14);
  const [ano, mes, dia, hora, min, seg] = [0, 4, 6, 8, 10, 12].map((i, k) => +v.slice(i, [4, 6, 8, 10, 12, 14][k]));
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31 || hora > 23 || min > 59 || seg > 59) return NaN;
  const t = Date.UTC(ano, mes - 1, dia, hora, min, seg);
  if (!Number.isFinite(t) || new Date(t).getUTCDate() !== dia) return NaN;
  return t / 1000;
};

const normalizarNome = (valor) => String(valor ?? '')
  .replace(/\.sql$/i, '').replace(/^\d+[_-]/, '').toLowerCase();

/**
 * Casa 1-para-1 os .sql de supabase/migrations/ com os registros do ledger de producao
 * (`dado.ledger`, publicado por banco.sql). Tres passadas, da evidencia mais forte para a mais
 * fraca: versao igual -> nome igual -> versao mais proxima dentro da tolerancia. Devolve
 * `{ lista }` com os arquivos SEM registro correspondente (migration que nunca foi aplicada) e
 * `ledger_fora_do_repo` com os registros que nenhum arquivo explica (migration aplicada a mao ou
 * vinda de outro repo). Sem `dado.ledger` na resposta devolve `medido: false` e NENHUMA lista:
 * lista vazia seria lida como "nada pendente", que e justamente o que nao se sabe.
 */
export function casarLedger(migracoes, ledger) {
  if (!Array.isArray(ledger)) return { medido: false };
  const registros = ledger.map((r) => (r && typeof r === 'object' ? r : { version: r }));
  const livres = new Set(registros.keys());
  const casado = new Map();

  const casar = (escolher) => {
    for (const m of migracoes) {
      if (casado.has(m.arquivo)) continue;
      const i = escolher(m);
      if (i === undefined) continue;
      casado.set(m.arquivo, i);
      livres.delete(i);
    }
  };

  casar((m) => [...livres].find((i) => String(registros[i].version) === m.versao));
  casar((m) => [...livres].find((i) => registros[i].name && normalizarNome(registros[i].name) === normalizarNome(m.nome)));
  casar((m) => {
    const alvo = emSegundos(m.versao);
    if (!Number.isFinite(alvo)) return undefined;
    let melhor;
    let menor = Infinity;
    for (const i of livres) {
      const d = Math.abs(emSegundos(registros[i].version) - alvo);
      if (d <= LEDGER_SEGUNDOS_TOLERANCIA && d < menor) { menor = d; melhor = i; }
    }
    return melhor;
  });

  return {
    medido: true,
    lista: migracoes.filter((m) => !casado.has(m.arquivo)).map((m) => m.arquivo),
    ledger_fora_do_repo: [...livres].map((i) => String(registros[i].version)).sort(),
    ledger_registros: registros.length,
    migrations_no_repo: migracoes.length,
  };
}

/** `casarLedger` lendo os arquivos do repo em disco. */
export const migrationsNaoAplicadas = (raiz, dado) => casarLedger(migrationsDoRepo(raiz), dado?.ledger);

// O manifesto (foto da producao mantida pelo types-sync) pode ainda nao existir no repo: nesse caso
// a conferencia de origem fica apenas com o ledger de migrations, e isso e dito em voz alta.
const tabelasDoManifesto = (raiz) => {
  const arquivo = path.join(raiz, 'supabase/schema-manifest.json');
  if (!fs.existsSync(arquivo)) {
    console.warn('[inventario] supabase/schema-manifest.json ausente: conferencia de origem so pelo ledger de migrations.');
    return [];
  }
  return Object.keys(JSON.parse(fs.readFileSync(arquivo, 'utf8')).rls ?? {});
};

/** Edge functions do repo (pastas com index.ts, sem _shared). */
export function edgesNoRepo(raiz) {
  const dir = path.join(raiz, 'supabase/functions');
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && fs.existsSync(path.join(dir, d.name, 'index.ts')))
    .map((d) => d.name).sort();
}

/** Edges publicadas (resposta de GET /functions) x repo. `publicadas` null = nao consultado. */
export function compararEdges(publicadasApi, noRepo) {
  if (!publicadasApi) return { publicadas: null, no_repo: noRepo.length, publicadas_sem_codigo_no_repo: null, no_repo_sem_deploy: null };
  const publicadas = publicadasApi.map((f) => ({
    slug: f.slug,
    versao: f.version,
    status: f.status,
    verify_jwt: f.verify_jwt,
    atualizada_em: f.updated_at ? new Date(f.updated_at).toISOString().slice(0, 16) + 'Z' : null,
  })).sort((a, b) => a.slug.localeCompare(b.slug));
  const slugs = new Set(publicadas.map((f) => f.slug));
  return {
    publicadas,
    no_repo: noRepo.length,
    publicadas_sem_codigo_no_repo: [...slugs].filter((s) => !noRepo.includes(s)).sort(),
    no_repo_sem_deploy: noRepo.filter((s) => !slugs.has(s)),
  };
}

/**
 * Descobre as funcoes publicadas sondando o runtime, sem Management API.
 *
 * O GET /v1/projects/<ref>/functions exige token e, quando ele falta, o inventario gravava
 * `publicadas: 75` sem as funcoes implantadas depois da ultima medicao - `backup-database`,
 * `batch-import` e `boleto-generate` existiam no ar (401) e ficavam de fora. A sonda distingue
 * publicada de inexistente pelo codigo: 404 = nao existe; qualquer outro = existe (401 quando a
 * funcao exige sessao, 400/422 quando o corpo nao serve). O corpo enviado e `{}` e a chave e a
 * publica: nao cria, nao altera e nao le dado.
 */
export async function sondarPublicadas(slugs, { concorrencia = 8 } = {}) {
  const base = (process.env.SUPABASE_URL || `https://${PROJETO_OFICIAL}.supabase.co`).replace(/\/$/, '');
  const chave = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!chave) return null;
  const achadas = [];
  let i = 0;
  async function trabalhar() {
    while (i < slugs.length) {
      const slug = slugs[i++];
      try {
        const res = await fetch(`${base}/functions/v1/${encodeURIComponent(slug)}`, {
          method: 'POST',
          headers: { apikey: chave, 'Content-Type': 'application/json' },
          body: '{}',
          signal: AbortSignal.timeout(20_000),
        });
        if (res.status !== 404) achadas.push(slug);
      } catch {
        // sem resposta da rede nao da para afirmar existencia: fica de fora, como antes
      }
    }
  }
  await Promise.all(Array.from({ length: concorrencia }, trabalhar));
  return achadas.sort();
}

/** Ordena chaves recursivamente: o diff entre execucoes fica so no que mudou. */
function ordenar(valor) {
  if (Array.isArray(valor)) return valor.map(ordenar);
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.keys(valor).sort().map((k) => [k, ordenar(valor[k])]));
  }
  return valor;
}

/**
 * A agenda do pg_cron roda ao menos uma vez por dia? 'N seconds', ou dia do mes, mes e dia da semana
 * cobrindo tudo: `*`, `*\/1` ou a faixa inteira (1-31, 1-12, 0-6/0-7).
 */
const CAMPO_TODO = [/^(\*|\*\/1|1-31)$/, /^(\*|\*\/1|1-12)$/, /^(\*|\*\/1|0-6|0-7|1-7)$/];
export function rodaTodoDia(agenda) {
  const a = String(agenda ?? '').trim();
  if (/^\d+\s+seconds?$/i.test(a)) return true;
  const campos = a.split(/\s+/);
  return campos.length === 5 && CAMPO_TODO.every((re, i) => re.test(campos[i + 2]));
}

/** Junta banco + codigo + edges e calcula orfas e alertas. Funcao pura (testada em scripts/ci/). */
export function montarInventario(dado, uso, edges = compararEdges(null, []), coerencia = { migrations: [], codigo: [] }) {
  const tabelas = dado.tabelas.map((t) => ({ ...t, uso_no_codigo: uso[t.nome] ?? { src: 0, edges: 0 } }));
  const orfas = tabelas
    .filter((t) => t.linhas === 0 && !t.citada_no_banco && t.uso_no_codigo.src + t.uso_no_codigo.edges === 0)
    .map((t) => t.nome);

  const alertas = [];
  const semRls = tabelas.filter((t) => !t.rls).map((t) => t.nome);
  if (semRls.length) alertas.push({ tipo: 'tabela_sem_rls', detalhe: semRls });
  // RLS ligado sem nenhuma policy nega tudo pra authenticated/anon (service_role sempre passa por
  // cima, rolbypassrls). Pode ser de proposito (tabela so-interna), mas hoje fica invisivel: nem
  // tabela_sem_rls (tem RLS) nem nenhum outro alerta aponta — inclusive tabela vazia hoje (ex. um
  // cofre de credencial ainda sem linha) merece o aviso do mesmo jeito.
  const rlsSemPolicy = tabelas.filter((t) => t.rls && t.policies === 0).map((t) => t.nome);
  if (rlsSemPolicy.length) alertas.push({ tipo: 'rls_sem_policy', detalhe: rlsSemPolicy });
  // `anon` herda EXECUTE de PUBLIC, entao `REVOKE ... FROM PUBLIC` sozinho nao bloqueia (furo do
  // picking, corrigido em 20261124120000). Toda funcao fora do fluxo pre-login que a chave publica
  // ainda executa e API exposta sem querer.
  const anonIndevidas = (dado.funcoes_executaveis_anon ?? []).filter((nome) => !ANON_PRE_LOGIN.has(nome));
  if (anonIndevidas.length) alertas.push({ tipo: 'funcao_anon_executavel', detalhe: anonIndevidas });
  // SECURITY DEFINER executa com o dono da funcao; se o corpo nao fixa `search_path`, um schema criado
  // pelo chamador a frente de public troca a tabela citada dentro do corpo. Hoje (medido 24/11/2026)
  // zero funcoes nesse estado: qualquer nome aqui e regressao de hardening, nao divida herdada.
  const secDefinerFrouxo = dado.funcoes_security_definer_sem_search_path ?? [];
  if (secDefinerFrouxo.length) {
    alertas.push({ tipo: 'funcao_security_definer_sem_search_path', detalhe: secDefinerFrouxo });
  }
  // SECURITY DEFINER alcancavel por `anon`/`authenticated` cujo corpo nao checa `auth.uid()`/papel/
  // tenant: quem tem a chave publica do bundle (ou um JWT de qualquer usuario) executa com o
  // privilegio do dono. Medido 25/11/2026 com descontar_pontos/adicionar_xp abertos por
  // 20261124120000_SEC_revoke_anon_execute.sql. Fora do fluxo pre-login todo nome aqui e furo.
  const definerSemGuarda = (dado.funcoes_definer_sem_guarda ?? [])
    .filter((f) => !ANON_PRE_LOGIN.has(f.nome))
    .map((f) => (f.args ? `${f.nome}(${f.args})` : f.nome));
  if (definerSemGuarda.length) {
    alertas.push({ tipo: 'funcao_definer_sem_guarda', detalhe: definerSemGuarda });
  }
  // View sem `security_invoker` roda com os privilegios do dono: o RLS das tabelas de base nao vale e
  // a leitura cruza tenants. Qualquer nome aqui e leitura de dado alheio, nao divida herdada.
  const viewsFrouxas = dado.views_sem_security_invoker ?? [];
  if (viewsFrouxas.length) {
    alertas.push({ tipo: 'view_sem_security_invoker', detalhe: viewsFrouxas });
  }
  // Integridade estrutural: medido 25/11/2026 como zero nos tres casos, entao qualquer nome aqui e
  // regressao nova. Tabela sem PK nao tem chave estavel por linha; trigger fora de 'O' para de rodar
  // a regra que so existe nele, sem erro; constraint NOT VALID nunca conferiu o dado que ja estava.
  const semPk = dado.tabelas_sem_pk ?? [];
  if (semPk.length) alertas.push({ tipo: 'tabela_sem_pk', detalhe: semPk });
  const triggerDesligado = (dado.triggers_desabilitados ?? []).map((t) => `${t.tabela}.${t.trigger} (${t.estado})`);
  if (triggerDesligado.length) alertas.push({ tipo: 'trigger_desabilitado', detalhe: triggerDesligado });
  const naoValidadas = (dado.constraints_nao_validadas ?? []).map((k) => `${k.tabela}.${k.constraint} (${k.tipo})`);
  if (naoValidadas.length) alertas.push({ tipo: 'constraint_nao_validada', detalhe: naoValidadas });
  // RLS habilitado nao significa RLS util: politica `TO anon` (ou `TO public`, que inclui anon) com
  // qual/with_check verdadeiro e dado aberto para quem tem so a chave publica do bundle.
  const anonPermissivas = (dado.policies_anon_permissivas ?? []).map(
    (p) => `${p.tabela}.${p.cmd}.${p.policy} (${(p.roles ?? []).join(',')})`
  );
  if (anonPermissivas.length) alertas.push({ tipo: 'policy_anon_permissiva', detalhe: anonPermissivas });
  const cronRuim = dado.cron.jobs
    .filter((j) => j.ativo && j.taxa_falha_7d_pct >= LIMIARES.taxaFalhaCronPct)
    .map((j) => `${j.nome} (${j.taxa_falha_7d_pct}% em 7d)`);
  if (cronRuim.length) alertas.push({ tipo: 'cron_falhando', detalhe: cronRuim });
  // Cron 100% parado nao grava linha em job_run_details: some de horas_paradas_7d e a taxa fica 0.
  // Job ativo que deveria rodar todo dia (dia/mes/semana = *) sem nenhuma execucao em 24 h.
  const mudos = dado.cron.jobs.filter((j) => j.ativo && j.execucoes_24h === 0 && rodaTodoDia(j.agenda)).map((j) => j.nome);
  if (mudos.length) alertas.push({ tipo: 'cron_sem_execucao', detalhe: mudos });
  if (dado.cron.horas_paradas_7d.length) {
    alertas.push({ tipo: 'cron_parado', detalhe: dado.cron.horas_paradas_7d.map((h) => h.hora) });
  }
  if (dado.cron.historico.mais_de_7_dias > LIMIARES.historicoCronMaisDe7Dias) {
    alertas.push({ tipo: 'historico_cron_sem_limpeza', detalhe: [`${dado.cron.historico.mais_de_7_dias} linhas com mais de 7 dias`] });
  }
  // Migration que existe no repo e nunca foi aplicada, e codigo vivo chamando tabela/RPC que o
  // banco nao tem: as duas falham sem erro de CI (ver scripts/inventario/coerencia.mjs). O que ja e
  // codigo morto conhecido vem com motivo e nao entra no alerta.
  const migrationsSemMotivo = (coerencia.migrations ?? []).filter((m) => !m.motivo);
  if (migrationsSemMotivo.length) {
    alertas.push({ tipo: 'migration_orfa', detalhe: migrationsSemMotivo.map((m) => m.arquivo) });
  }
  const citadosSemMotivo = (coerencia.codigo ?? []).filter((c) => !c.motivo);
  if (citadosSemMotivo.length) {
    alertas.push({ tipo: 'objeto_citado_sem_banco', detalhe: citadosSemMotivo.map((c) => `${c.tipo}:${c.nome}`) });
  }
  if (edges.no_repo_sem_deploy?.length) alertas.push({ tipo: 'edge_sem_deploy', detalhe: edges.no_repo_sem_deploy });
  if (edges.publicadas_sem_codigo_no_repo?.length) {
    alertas.push({ tipo: 'edge_publicada_sem_codigo', detalhe: edges.publicadas_sem_codigo_no_repo });
  }

  return ordenar({
    ...dado,
    fonte: 'scripts/inventario/banco.sql + GET /functions + .from() em src/ e supabase/functions/ (scripts/inventario/gerar-banco.mjs)',
    tabelas,
    tabelas_orfas: {
      criterio: '0 linhas + nao citada em funcao/view do banco + nenhum .from() em src/ ou supabase/functions/',
      lista: orfas,
    },
    migrations_orfas: {
      criterio: 'migration de supabase/migrations/ cuja tabela/funcao nao existe no banco (view fica de fora: o inventario nao guarda nome de view)',
      lista: coerencia.migrations ?? [],
    },
    migrations_nao_aplicadas: {
      criterio: '.sql de supabase/migrations/ sem registro correspondente no ledger de producao '
        + `(casamento por versao igual, nome igual ou versao a menos de ${LEDGER_SEGUNDOS_TOLERANCIA}s, nessa ordem); `
        + 'medido=false quando a resposta do banco nao traz a lista do ledger -- ai nao se sabe, e lista vazia seria mentira',
      ...(coerencia.nao_aplicadas ?? { medido: false }),
    },
    objetos_citados_sem_banco: {
      criterio: 'tabela/RPC citada em src/ ou em edge publicada que o banco nao tem; motivo preenchido = codigo morto conhecido',
      lista: coerencia.codigo ?? [],
    },
    edge_functions: edges,
    alertas,
  });
}

function projeto() {
  const ref = (process.env.SUPABASE_PROJECT_REF || PROJETO_OFICIAL).trim();
  if (ref !== PROJETO_OFICIAL && process.env.INVENTARIO_PERMITIR_OUTRO_PROJETO !== '1') {
    throw new Error(`SUPABASE_PROJECT_REF=${ref} nao e o banco oficial (${PROJETO_OFICIAL}).`);
  }
  return ref;
}

async function chamarApi(caminho, init = {}) {
  const token = process.env.SUPABASE_ACCESS_TOKEN?.trim();
  const res = await fetch(`${API}/${encodeURIComponent(projeto())}${caminho}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
    signal: AbortSignal.timeout(120_000),
  });
  // Nunca repassa o corpo do erro: pode ecoar cabecalho ou parte da consulta.
  if (!res.ok) throw new Error(`Management API ${caminho} respondeu HTTP ${res.status}`);
  return res.json();
}

async function main(argv) {
  const iEntrada = argv.indexOf('--entrada');
  const iFunctions = argv.indexOf('--functions');
  const token = process.env.SUPABASE_ACCESS_TOKEN?.trim();
  let bruto;
  let publicadasApi = null;
  if (iEntrada !== -1) {
    const arquivo = argv[iEntrada + 1];
    if (!arquivo) throw new Error('--entrada exige o caminho do arquivo com a resposta do banco.sql');
    bruto = fs.readFileSync(arquivo, 'utf8');
    if (iFunctions !== -1) publicadasApi = JSON.parse(fs.readFileSync(argv[iFunctions + 1], 'utf8'));
  } else {
    if (!token) throw new Error('sem --entrada e sem SUPABASE_ACCESS_TOKEN: nada para ler (veja o cabecalho do script).');
    bruto = await chamarApi('/database/query/read-only', {
      method: 'POST',
      body: JSON.stringify({ query: fs.readFileSync(SQL_PATH, 'utf8') }),
    });
  }
  if (!publicadasApi && token) publicadasApi = await chamarApi('/functions');

  // A sonda e a fonte primaria: nao depende de token nem da data da ultima medicao da API, e
  // responde "existe ou nao" no runtime que o cliente enxerga. A Management API so entra quando
  // a sonda nao pode rodar (sem chave publica no ambiente).
  if (!publicadasApi) {
    const sondadas = await sondarPublicadas(edgesNoRepo(RAIZ));
    if (sondadas) publicadasApi = sondadas.map((slug) => ({ slug, status: 'ACTIVE' }));
  }

  const dado = extrairInventario(bruto);
  // A Management API monta a URL em chamarApi() com o ref conferido em projeto(): a origem ja esta
  // provada, e a conferencia por ledger so tem valor no caminho --entrada/MCP, onde o texto pode vir
  // de outro banco. Ela nao serve aqui: o ledger do projeto oficial carimba segundos diferentes do
  // nome do arquivo (ex.: ledger 20260512154025 x arquivo 20260512154028), entao versao por versao
  // acusa 88 de 96 versoes como desconhecidas mesmo com a resposta correta.
  if (iEntrada !== -1) conferirOrigem(dado, tabelasDoManifesto(RAIZ), versoesDoRepo(RAIZ));
  const uso = contarUsoNoCodigo(RAIZ, dado.tabelas.map((t) => t.nome));
  const edges = compararEdges(publicadasApi, edgesNoRepo(RAIZ));
  const coerencia = {
    migrations: migrationsOrfas(RAIZ, dado),
    codigo: citadosSemBanco(RAIZ, { ...dado, edge_functions: edges }),
    nao_aplicadas: migrationsNaoAplicadas(RAIZ, dado),
  };
  const inventario = montarInventario(dado, uso, edges, coerencia);
  const texto = JSON.stringify(inventario, null, 2) + '\n';
  if (PARECE_CREDENCIAL.test(texto)) {
    throw new Error('a saida tem algo com cara de credencial; nada foi gravado. Revise banco.sql.');
  }
  fs.mkdirSync(path.dirname(SAIDA), { recursive: true });
  fs.writeFileSync(SAIDA, texto);
  const ed = inventario.edge_functions;
  console.log(`banco.json: ${inventario.tabelas.length} tabelas, ${inventario.cron.jobs.length} cron jobs, `
    + `${inventario.tabelas_orfas.lista.length} orfas, ${inventario.migrations_orfas.lista.length} migrations orfas, `
    + `${inventario.migrations_nao_aplicadas.medido ? `${inventario.migrations_nao_aplicadas.lista.length} migrations nao aplicadas` : 'migrations nao aplicadas nao medidas (resposta sem ledger)'}, `
    + `${inventario.objetos_citados_sem_banco.lista.length} objetos sem banco, ${inventario.alertas.length} alertas, `
    + `edges ${ed.publicadas ? `${ed.publicadas.length} publicadas/${ed.no_repo} no repo` : `${ed.no_repo} no repo (publicadas nao consultadas)`} `
    + `(medido_em ${inventario.medido_em}).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`ERRO: ${error.message}`);
    process.exit(2);
  });
}
