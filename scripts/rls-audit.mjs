#!/usr/bin/env node
/**
 * RLS Audit — varre supabase/migrations/*.sql e falha quando:
 *  - alguma tabela pública (public.*) ativa não tiver `ENABLE ROW LEVEL SECURITY`;
 *  - alguma tabela pública ativa não tiver nenhuma `CREATE POLICY` (etapa 109);
 *  - alguma tabela pública ativa COM RLS não estiver isolada por tenant nem declarada
 *    como exceção aqui (etapa 109);
 *  - a contagem de `CREATE POLICY` sem cláusula `TO` subir acima do baseline (etapa 261);
 *  - a contagem de policy de escrita (`FOR UPDATE`/`FOR ALL`, ou sem cláusula `FOR`, que no
 *    Postgres é `FOR ALL`) sem `WITH CHECK` subir (etapa 265);
 *  - alguma function `SECURITY DEFINER` (que roda como dono e portanto fura RLS) sem
 *    `SET search_path` (F475).
 *
 * Escopo: as duas primeiras regras olham só tabela de `public`; as duas de policy contam
 * `CREATE POLICY` de qualquer schema (19 dos 528 corpos analisados hoje não escrevem o schema).
 *
 * As duas últimas são regras de REGRESSÃO contra `.rls-audit-baseline.json` (mesma
 * mecânica de `.i18n-hardcoded-baseline.json`): o passivo de hoje está congelado por
 * arquivo e só uma contagem MAIOR reprova. Regravar: `node scripts/rls-audit.mjs --update`.
 *
 * Limitação conhecida e intencional: o parser é textual e o conteúdo de literais é mascarado,
 * então policy criada dentro de bloco DO com `EXECUTE '...'`/`EXECUTE format(...)` fica fora
 * das duas regras de corpo (ex.: supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:82-87).
 * Verde aqui não prova RLS correta em produção — isso se confere em `pg_policies`.
 *
 * Uso: node scripts/rls-audit.mjs [--update]
 * Saída: exit 0 se limpo, exit 1 se houver violação. Sempre imprime um
 *        relatório em Markdown para o CI colar como comentário do PR.
 */
import { readdirSync, readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const MIGRATIONS_DIR = "supabase/migrations";
const REPORT_DIR = ".qa-report";
const REPORT_FILE = join(REPORT_DIR, "rls-audit.md");
const BASELINE_FILE = ".rls-audit-baseline.json";
const UPDATE = process.argv.includes("--update");

// Fonte única da verdade do conjunto isolado por tenant: o ARRAY `v_tabelas` da Fase 2.
// Lido por regex em vez de copiado, porque duas listas divergem na próxima fase.
const FASE2_FILE = "20261122134000_WMS9_fase2_tenant_isolation.sql";
// Etapa 202: tudo o que nasceu antes do baseline `00000000000000_baseline_public.sql`
// foi movido para `supabase/migrations/_history/`. A fonte da verdade continua sendo o
// arquivo historico, entao a leitura dele precisa procurar nos dois lugares.
const HISTORY_DIR = join(MIGRATIONS_DIR, "_history");
const caminhoMigration = (arquivo) => {
  const direto = join(MIGRATIONS_DIR, arquivo);
  return existsSync(direto) ? direto : join(HISTORY_DIR, arquivo);
};
const RE_V_TABELAS = /v_tabelas\s+text\[\]\s*:=\s*ARRAY\[([\s\S]*?)\]\s*;/i;
// Tabelas que nasceram DEPOIS da Fase 2 isolam na propria migration de criacao (coluna
// `tenant_id` + `CREATE POLICY tenant_isolation ... AS RESTRICTIVE`). A Fase 2 nunca mais
// vai rodar, entao exigi-las em `v_tabelas` era falso positivo em todas as PRs.
const RE_POLICY_RESTRICTIVE =
  /CREATE POLICY[^;]*tenant_isolation[^;]*AS RESTRICTIVE[\s\S]{0,400}?effective_tenant_id/i;

/**
 * Tabela com RLS que NÃO está em `v_tabelas` e não é exceção declarada aqui reprova.
 * Motivo que começa com "PENDENTE" é dívida conhecida: sai no relatório a cada rodada
 * e deve sair desta lista quando a migration de isolamento entrar.
 */
const ISOLAMENTO_EXCECOES = {
  // Identidade e plataforma — fora do escopo por desenho (cabeçalho do arquivo da Fase 2,
  // linhas 6-17): isolar por tenant trancaria login e RBAC de quem ainda não tem vínculo.
  tenants: "identidade/plataforma",
  tenant_members: "identidade/plataforma",
  profiles: "identidade/plataforma",
  user_roles: "identidade/plataforma",
  permissions: "identidade/plataforma",
  role_permissions: "identidade/plataforma",
  user_devices: "identidade/plataforma",
  passkey_credentials: "identidade/plataforma",
  webauthn_challenges: "identidade/plataforma",
  login_attempts: "identidade/plataforma",
  login_logs: "identidade/plataforma",
  password_reset_requests: "identidade/plataforma",
  ip_whitelist: "identidade/plataforma",
  geo_whitelist: "identidade/plataforma",
  job_queue: "identidade/plataforma",
  db_health_snapshots: "identidade/plataforma",
  query_telemetry: "identidade/plataforma",
  analytics_events: "identidade/plataforma",
  webhook_events:
    "identidade/plataforma — evento de integração externa, não é dado de negócio por tenant",
  // Nasceram depois da Fase 2 já com tenant_id na própria migration.
  entity_versions: "isolada na própria migration (20261127200000:40, índice por tenant_id)",
  pagamentos: "isolada na própria migration (20261130140000:27, coluna tenant_id)",
  triagem_reprovacoes:
    "isolada na própria migration (20261206235000: coluna tenant_id + policy tenant_isolation RESTRICTIVE)",
  historico_reposicao:
    "isolada na própria migration (20270105110000: tenant_id NOT NULL + policy tenant_isolation RESTRICTIVE)",
  // PENDENTE: sem tenant_id em nenhuma migration mergeada hoje (02/12/2026).
  audit_logs: "PENDENTE — tabela legada duplicada de audit_log (20240115000002); decidir se sai",
  // A #517 entrou na main em 03/12/2026 e trouxe o isolamento de `products`
  // (20261202141000:48, policy tenant_isolation RESTRICTIVE + tenant_id NOT NULL), mas a tabela
  // nunca foi somada ao ARRAY `v_tabelas` da Fase 2 — e somar agora quebraria o replay, porque a
  // Fase 2 roda antes de a coluna existir. Fica isenta com o motivo real, como entity_versions.
  products: "isolada na própria migration (20261202141000:48, policy tenant_isolation RESTRICTIVE)",
  // E400: nasceu com tenant_id e policy tenant_isolation RESTRICTIVE (USING e WITH CHECK) na própria
  // migration; o global (tenant NULL) fica legível para todos e intocável pela aplicação.
  setores_tempos:
    "isolada na própria migration (20270106000000: coluna tenant_id + policy tenant_isolation RESTRICTIVE)",
  setores_tempos_historico:
    "isolada na própria migration (20270106000000: coluna tenant_id + policy tenant_isolation RESTRICTIVE)",
  volumes:
    "isolada na própria migration (20270106000000: coluna tenant_id + policy tenant_isolation RESTRICTIVE)",
  volume_movimentos:
    "isolada na própria migration (20270106000000: coluna tenant_id + policy tenant_isolation RESTRICTIVE)",
  // A #517 fechou apenas o `anon` destas duas (20261202143000); `tenant_id` continua inexistente.
  inventory_counts: "PENDENTE — a #517 (20261202143000) só fechou o anon; ainda não tem tenant_id",
  inventory_count_items:
    "PENDENTE — filha de inventory_counts (20240115000003); a #517 só fechou o anon",
  notifications: "PENDENTE — Fase 3 (20240115000001)",
  recebimentos: "PENDENTE — Fase 3 (20251220114459)",
  triagens: "PENDENTE — Fase 3 (20251220114813)",
  produtos_sync_estado:
    "PENDENTE — estado de sync do catálogo, 1 linha por integração (20261126130000)",
  system_settings: "PENDENTE — configuração global, decidir se é por tenant (20261123080000)",
  // As duas abaixo existem em produção e nunca nasceram de migration — só ficaram visíveis para
  // este gate depois do baseline da etapa 202 (antes ele só via tabela criada por migration).
  convites_usuario:
    "PENDENTE — convite de acesso ao tenant, sem `tenant_id` na tabela; isolar exige coluna + policy nova",
  feature_flags: "PENDENTE — flag global de plataforma, mesmo caso de system_settings",
  // F081 (20270105140000): o isolamento existe e usa `public.effective_tenant_id()`, mas as
  // policies nascem dentro de bloco `DO $$ ... EXCEPTION` (create policy nao e idempotente), e o
  // parser textual nao enxerga corpo dentro de DO — mesmo caso da Fase 2 (linhas 82-87 do
  // arquivo de isolamento). O gate de policy confere estas duas diretamente no arquivo.
  integration_configuracoes:
    "F081 — policy em bloco DO com effective_tenant_id() (nao lida pelo parser textual)",
  integration_credenciais:
    "F081 — policy em bloco DO com effective_tenant_id() (nao lida pelo parser textual)",
  // Barramento de eventos do ecossistema (kit promo-tarefas, 20261221090000/20261221100000):
  // fila técnica entre sistemas, só service_role; anon e authenticated não veem linha nenhuma.
  evento_destinos: "barramento de eventos — só service_role (20261221090000)",
  outbox: "barramento de eventos — só service_role (20261221090000)",
  outbox_entregas: "barramento de eventos — só service_role (20261221090000)",
  evento_inbox: "barramento de eventos — só service_role (20261221090000)",
  evento_publicacao_falha: "barramento de eventos — só service_role (20261221090000)",
  evento_inbox_erros: "barramento de eventos — só service_role (20261221100000)",
  // Desde a 0.20.7 (20261230100000): o registro do que cada emissor publica. Mesmo desenho do
  // barramento — RLS + revoke de anon/authenticated + grant só service_role.
  contratos_produzidos: "barramento de eventos — só service_role (20261230100000)",
  // Push Web (F181, 20270105150000): nasceu depois da Fase 2 com `tenant_id` NOT NULL preenchido por gatilho,
  // policy por dono e a RESTRICTIVE `tenant_isolation`.
  push_subscriptions:
    "isolada na própria migration (20270105150000, policy tenant_isolation RESTRICTIVE)",
  // Kit de tarefas 0.19.33 (20261228100000). As telas leem por `tarefas-api` e
  // `tarefas-inbox`, nunca pelo PostgREST; `acesso_*` é a base de papéis/delegação,
  // administrada por `promo_acessos_modelo.sql`, e o resto do `tarefa_*` é estado
  // técnico (fila, posição do rodízio, espelho do Singu, fila de papel vago).
  acesso_usuario: "kit de tarefas — acesso por API (20261228090000/20261228100000)",
  acesso_papeis: "kit de tarefas — acesso por API (20261228090000)",
  acesso_delegacao: "kit de tarefas — acesso por API (20261228090000)",
  acesso_auditoria: "kit de tarefas — acesso por API (20261228090000)",
  tarefa_feriados: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_quadros: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_colunas: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_motivos_cancelamento: "kit de tarefas — acesso por API (20261228100000)",
  regras_tarefa: "kit de tarefas — acesso por API (20261228100000)",
  tarefas_kit: "kit de tarefas — acesso por tarefas-api, não por tenant_id (20261228100000)",
  tarefa_checklist: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_comentarios: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_anexos: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_eventos: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_times_dp: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_config: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_modelos_aviso: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_robos: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_robo_versoes: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_robo_execucoes: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_robo_passos: "kit de tarefas — acesso por API (20261228100000)",
  tarefa_inbox: "fila técnica do kit — só service_role (20261228100000)",
  tarefa_rodizio_posicao: "estado técnico do kit — só service_role (20261228100000)",
  tarefa_carteira: "espelho do Singu — só service_role (20261228100000)",
  tarefa_papeis_vagos: "estado técnico do kit — só service_role (20261228100000)",
  tarefa_ferias: "férias de colega não é dado de tela — só service_role (20270105190000)",
};

/**
 * Tabela de barramento que dispensa `create policy` por desenho: a migration faz `enable row level
 * security` + `revoke all from anon, authenticated` + grant só para `service_role` (que ignora
 * RLS), então policy não teria a quem valer. Não serve de atalho — só entra aqui tabela técnica
 * entre sistemas, e o motivo precisa citar a migration.
 */
const SEM_POLICY_EXCECOES = {
  evento_inbox_erros: "só service_role (20261221100000)",
  contratos_produzidos: "só service_role (20261230100000)",
  // Kit de tarefas (20261228100000): fila de evento, posição do rodízio, espelho de
  // carteira do Singu e fila de papel vago — todas com `revoke all` de anon/authenticated
  // e grant só service_role, conferido em pg por information_schema.role_table_grants.
  tarefa_inbox: "só service_role (20261228100000)",
  tarefa_rodizio_posicao: "só service_role (20261228100000)",
  tarefa_carteira: "só service_role (20261228100000)",
  tarefa_papeis_vagos: "só service_role (20261228100000)",
  // Lote 10 (20270105190000): ferias de colega nao e dado de tela. RLS ligado,
  // sem policy por desenho — so o servidor le (revoke all de anon/authenticated).
  tarefa_ferias: "só service_role (20270105190000)",
};

if (!existsSync(MIGRATIONS_DIR)) {
  console.log(`[rls-audit] Diretório ${MIGRATIONS_DIR} não encontrado — pulando.`);
  process.exit(0);
}

const files = readdirSync(MIGRATIONS_DIR)
  .filter((f) => f.endsWith(".sql"))
  .sort();

const created = new Set();
const rlsEnabled = new Set();
const withPolicy = new Set();
// Tabelas dropadas devem ser ignoradas nos gates.
const dropped = new Set();

const RE_CREATE = /create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z0-9_]+)/gi;
const RE_ENABLE =
  /alter\s+table\s+(?:only\s+)?public\.([a-z0-9_]+)\s+enable\s+row\s+level\s+security/gi;
// `public.` é opcional: 19 policies deste repo escrevem `ON tabela` sem schema, e exigir o
// prefixo marcava a tabela como "sem policy". O lookahead descarta tabela de outro
// schema (`ON storage.objects`) e `[^;(]` impede casar com o `ON` de um JOIN em `USING (…)`.
const RE_POLICY =
  /create\s+policy\s+[^;(]*?\s+on\s+(?:only\s+)?(?:public\.)?([a-z0-9_]+)(?![a-z0-9_.])/gi;
const RE_DROP = /drop\s+table\s+(?:if\s+exists\s+)?public\.([a-z0-9_]+)/gi;

// Corpo da policy: do `create policy` até o `;`. Vale para as policies quebradas em
// várias linhas (a maioria deste repo), e não casa com DROP/ALTER POLICY.
const RE_POLICY_BODY = /create\s+policy\s+[\s\S]*?;/gi;
const RE_POLICY_NAME = /create\s+policy\s+(?:if\s+not\s+exists\s+)?("[^"]+"|[a-z0-9_]+)/i;
// Sem `TO`, a policy vale para PUBLIC — no Supabase isso inclui o papel `anon`.
const RE_TO_ROLE = /\bto\s+(?:authenticated|anon|service_role|public|postgres)\b/i;
// `FOR INSERT` fica de fora de propósito: INSERT só tem WITH CHECK, nunca USING.
const RE_FOR_WRITE = /\bfor\s+(?:update|all)\b/i;
// Policy sem nenhuma cláusula `FOR` é `FOR ALL` no Postgres — logo, policy de escrita.
const RE_FOR_ANY = /\bfor\s+(?:select|insert|update|delete|all)\b/i;
const RE_WITH_CHECK = /\bwith\s+check\b/i;
const ehEscrita = (corpo) => RE_FOR_WRITE.test(corpo) || !RE_FOR_ANY.test(corpo);

/** Neutraliza comentários SQL preservando as quebras de linha (a linha reportada). */
const semComentarios = (sql) =>
  sql.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/--[^\n]*/g, "");

/** Mascara o conteúdo dos literais ('…' e "…") preservando offsets e quebras de linha, para
 *  que `;`, `TO` ou `FOR UPDATE` dentro de texto (inclusive no nome da policy) não contem. */
const semLiterais = (sql) =>
  sql.replace(/'[^']*'|"[^"]*"/g, (m) => m[0] + m.slice(1, -1).replace(/[^\n]/g, " ") + m[0]);

// F475: `SECURITY DEFINER` roda com os privilegios do dono da funcao, entao a RLS da tabela
// nao vale e o `search_path` herdado do chamador deixa sequestrar o nome das tabelas. Toda
// definer precisa fixar o `search_path`.
const RE_DEFINER =
  /create\s+(?:or\s+replace\s+)?function\s+(?:if\s+not\s+exists\s+)?(?:[a-z0-9_]+\s*\.\s*)?([a-z0-9_]+)\s*\([\s\S]*?\bas\s+\$([a-z_]*)\$([\s\S]*?)\$\2\$/gi;
const RE_SET_SEARCH_PATH = /set\s+search_path/i;
const RE_SECURITY_DEFINER = /security\s+definer/i;

const semTo = [];
const semWithCheck = [];
const definerSemSearchPath = [];

for (const file of files) {
  const sql = readFileSync(join(MIGRATIONS_DIR, file), "utf8");
  for (const m of sql.matchAll(RE_CREATE)) created.add(m[1].toLowerCase());
  for (const m of sql.matchAll(RE_ENABLE)) rlsEnabled.add(m[1].toLowerCase());
  for (const m of sql.matchAll(RE_POLICY)) withPolicy.add(m[1].toLowerCase());
  for (const m of sql.matchAll(RE_DROP)) dropped.add(m[1].toLowerCase());

  const limpo = semComentarios(sql);
  const mascarado = semLiterais(limpo);
  for (const m of mascarado.matchAll(RE_DEFINER)) {
    // Cabecalho = da assinatura ate o `AS $$`; o corpo entre os `$$` nao conta para a decisao.
    const cabecalho = m[0].slice(0, m[0].search(/\bas\s+\$[a-z_]*\$/i));
    if (!RE_SECURITY_DEFINER.test(cabecalho)) continue;
    if (RE_SET_SEARCH_PATH.test(cabecalho)) continue;
    const linha = mascarado.slice(0, m.index).split("\n").length;
    definerSemSearchPath.push({ file, linha, nome: m[1].toLowerCase() });
  }

  for (const m of mascarado.matchAll(RE_POLICY_BODY)) {
    const corpo = m[0];
    const linha = mascarado.slice(0, m.index).split("\n").length;
    // O nome sai do texto sem máscara: semLiterais preserva o tamanho, logo os offsets batem.
    const nome = (limpo.slice(m.index, m.index + corpo.length).match(RE_POLICY_NAME)?.[1] ?? "?")
      .replace(/"/g, "")
      .trim();
    if (!RE_TO_ROLE.test(corpo)) semTo.push({ file, linha, nome });
    if (ehEscrita(corpo) && !RE_WITH_CHECK.test(corpo)) semWithCheck.push({ file, linha, nome });
  }
}

const active = [...created].filter((t) => !dropped.has(t));
const missingRls = active.filter((t) => !rlsEnabled.has(t));
const missingPolicy = active.filter((t) => !withPolicy.has(t) && !(t in SEM_POLICY_EXCECOES));

const fase2Sql = existsSync(caminhoMigration(FASE2_FILE))
  ? readFileSync(caminhoMigration(FASE2_FILE), "utf8")
  : "";
const blocoVTabelas = fase2Sql.match(RE_V_TABELAS);
const vTabelas = new Set(
  [...(blocoVTabelas?.[1] ?? "").matchAll(/'([a-z0-9_]+)'/gi)].map((m) => m[1].toLowerCase())
);
// Sem o arquivo da Fase 2 o conjunto isolado por tenant nao existe para ser medido: e o caso de
// fixture de teste ou de outro repo, e o gate PULA. Se o arquivo esta la e o ARRAY sumiu, alguem
// quebrou a fonte da verdade e isso segue reprovando -- fail-closed onde importa.
const fase2Existe = existsSync(caminhoMigration(FASE2_FILE));
if (fase2Existe && !vTabelas.size) {
  console.error(
    `[rls-audit] nao achei o ARRAY v_tabelas em ${MIGRATIONS_DIR}/${FASE2_FILE} — o gate de isolamento por tenant nao pode rodar.`
  );
  process.exit(1);
}
// A tabela conta como isolada tambem quando alguma migration de `supabase/migrations`
// (nao `_history`) cria a policy RESTRICTIVE de tenant para ela.
const tabelasComPolicyRestrictive = (() => {
  const set = new Set();
  if (!existsSync(MIGRATIONS_DIR)) return set;
  for (const arquivo of readdirSync(MIGRATIONS_DIR)) {
    if (!arquivo.endsWith(".sql")) continue;
    const sql = readFileSync(join(MIGRATIONS_DIR, arquivo), "utf8");
    if (!RE_POLICY_RESTRICTIVE.test(sql)) continue;
    for (const m of sql.matchAll(
      /CREATE POLICY[\s\S]*?\bON\s+(?:public\.)?"?([a-z0-9_]+)"?[\s\S]*?AS RESTRICTIVE/gis
    )) {
      set.add(m[1].toLowerCase());
    }
  }
  return set;
})();
const gateTenantAtivo = fase2Existe && vTabelas.size > 0;
if (!gateTenantAtivo) {
  console.log(
    `[rls-audit] ${MIGRATIONS_DIR}/${FASE2_FILE} ausente — gate de isolamento por tenant pulado.`
  );
}
const semIsolamento = gateTenantAtivo
  ? active.filter(
      (t) =>
        rlsEnabled.has(t) &&
        !vTabelas.has(t) &&
        !tabelasComPolicyRestrictive.has(t) &&
        !(t in ISOLAMENTO_EXCECOES)
    )
  : [];
const pendentes = Object.entries(ISOLAMENTO_EXCECOES)
  .filter(([t, motivo]) => motivo.startsWith("PENDENTE") && active.includes(t))
  .map(([t, motivo]) => `- \`public.${t}\` — ${motivo}`);

const porArquivo = (lista) => {
  const perFile = {};
  for (const v of lista) perFile[v.file] = (perFile[v.file] ?? 0) + 1;
  return perFile;
};
const atual = {
  semTo: { total: semTo.length, perFile: porArquivo(semTo) },
  semWithCheck: { total: semWithCheck.length, perFile: porArquivo(semWithCheck) },
  definerSemSearchPath: {
    total: definerSemSearchPath.length,
    perFile: porArquivo(definerSemSearchPath),
  },
};

if (UPDATE) {
  writeFileSync(
    BASELINE_FILE,
    JSON.stringify({ generatedAt: new Date().toISOString(), ...atual }, null, 2) + "\n"
  );
  console.log(
    `[rls-audit] baseline gravado em ${BASELINE_FILE}: ${atual.semTo.total} policy(s) sem TO, ` +
      `${atual.semWithCheck.total} sem WITH CHECK, ` +
      `${atual.definerSemSearchPath.total} SECURITY DEFINER sem search_path.`
  );
  // Sem sair aqui: segue para regravar .qa-report/rls-audit.md, senão o relatório commitado
  // fica desatualizado até alguém rodar o script outra vez sem a flag.
}

const baseline = existsSync(BASELINE_FILE) ? JSON.parse(readFileSync(BASELINE_FILE, "utf8")) : null;
if (!baseline)
  console.warn(
    `[rls-audit] sem ${BASELINE_FILE} — regras de regressão de policy desligadas; gere com --update.`
  );

/** Regressão = arquivo com MAIS ocorrências do que o baseline congelado. */
const regressoes = (chave) => {
  const base = baseline?.[chave]?.perFile;
  if (!base) return [];
  return Object.entries(atual[chave].perFile)
    .filter(([file, n]) => n > (base[file] ?? 0))
    .map(([file, n]) => ({ file, n, antes: base[file] ?? 0 }));
};
const regTo = regressoes("semTo");
const regCheck = regressoes("semWithCheck");
// F475: SECURITY DEFINER novo sem SET search_path = escalonamento de privilegio.
const regDefiner = regressoes("definerSemSearchPath");

const detalhe = (lista, arquivos) =>
  lista
    .filter((v) => arquivos.some((r) => r.file === v.file))
    .map((v) => `- \`${MIGRATIONS_DIR}/${v.file}:${v.linha}\` — policy \`${v.nome}\``);

mkdirSync(REPORT_DIR, { recursive: true });
const lines = [
  "# RLS Audit",
  "",
  `- Tabelas ativas em \`public\`: **${active.length}**`,
  `- Sem RLS habilitado: **${missingRls.length}**`,
  `- Sem policy: **${missingPolicy.length}**`,
  `- Com RLS e sem isolamento por tenant: **${semIsolamento.length}** (${vTabelas.size} em \`v_tabelas\`, ${Object.keys(ISOLAMENTO_EXCECOES).length} exceções declaradas)`,
  `- Policies sem cláusula \`TO\`: **${atual.semTo.total}** (baseline ${baseline?.semTo?.total ?? "—"})`,
  `- Policies de escrita sem \`WITH CHECK\`: **${atual.semWithCheck.total}** (baseline ${baseline?.semWithCheck?.total ?? "—"})`,
  `- Funções \`SECURITY DEFINER\` sem \`SET search_path\`: **${atual.definerSemSearchPath.total}** (baseline ${baseline?.definerSemSearchPath?.total ?? "—"})`,
  "",
];
if (missingRls.length) {
  lines.push("## ❌ Tabelas sem `ENABLE ROW LEVEL SECURITY`", "");
  lines.push(...missingRls.map((t) => `- \`public.${t}\``), "");
}
if (missingPolicy.length) {
  lines.push("## ❌ Tabelas sem `CREATE POLICY`", "");
  lines.push(...missingPolicy.map((t) => `- \`public.${t}\``), "");
}
if (semIsolamento.length) {
  lines.push("## ❌ Tabelas com RLS e sem isolamento por tenant", "");
  lines.push(
    `Entre na lista \`v_tabelas\` de \`${MIGRATIONS_DIR}/${FASE2_FILE}\` ou nas exceções de \`scripts/rls-audit.mjs\`:`
  );
  lines.push(...semIsolamento.map((t) => `- \`public.${t}\``), "");
}
if (pendentes.length) {
  lines.push("## ⚠️ Dívida declarada: sem isolamento por tenant, não reprova", "");
  lines.push(...pendentes, "");
}
if (regTo.length) {
  lines.push("## ❌ Regressão: policy nova sem cláusula `TO` (vale para `anon`)", "");
  lines.push(...regTo.map((r) => `- \`${r.file}\`: ${r.antes} → ${r.n}`));
  lines.push(...detalhe(semTo, regTo), "");
}
if (regCheck.length) {
  lines.push(
    "## ❌ Regressão: policy nova de escrita sem `WITH CHECK` (`FOR UPDATE`/`FOR ALL`/sem `FOR`)",
    ""
  );
  lines.push(...regCheck.map((r) => `- \`${r.file}\`: ${r.antes} → ${r.n}`));
  lines.push(...detalhe(semWithCheck, regCheck), "");
}
if (regDefiner.length) {
  lines.push("## ❌ Regressão: função `SECURITY DEFINER` nova sem `SET search_path`", "");
  lines.push(...regDefiner.map((r) => `- \`${r.file}\`: ${r.antes} → ${r.n}`));
  lines.push(
    ...definerSemSearchPath
      .filter((v) => regDefiner.some((r) => r.file === v.file))
      .map((v) => `- \`${MIGRATIONS_DIR}/${v.file}:${v.linha}\` — função \`${v.nome}\``),
    ""
  );
}
if (
  !missingRls.length &&
  !missingPolicy.length &&
  !semIsolamento.length &&
  !regTo.length &&
  !regCheck.length &&
  !regDefiner.length
) {
  lines.push(
    "✅ Todas as tabelas públicas têm RLS habilitado e ao menos uma policy; sem regressão de `TO` nem de `WITH CHECK`."
  );
}
writeFileSync(REPORT_FILE, lines.join("\n").replace(/\n*$/, "") + "\n");

console.log(lines.join("\n"));

const falhas = [];
if (missingRls.length) falhas.push(`${missingRls.length} tabela(s) sem RLS`);
if (missingPolicy.length) falhas.push(`${missingPolicy.length} tabela(s) sem nenhuma policy`);
if (semIsolamento.length)
  falhas.push(`${semIsolamento.length} tabela(s) com RLS e sem isolamento por tenant`);
if (regTo.length) falhas.push(`${regTo.length} arquivo(s) com policy nova sem cláusula TO`);
if (regCheck.length)
  falhas.push(`${regCheck.length} arquivo(s) com policy nova de escrita sem WITH CHECK`);
if (regDefiner.length)
  falhas.push(
    `${regDefiner.length} arquivo(s) com função SECURITY DEFINER nova sem SET search_path`
  );
if (falhas.length) {
  console.error(`\n[rls-audit] FALHA: ${falhas.join("; ")}.`);
  for (const r of [...regTo, ...regCheck, ...regDefiner])
    console.error(`  ${r.antes} → ${r.n}\t${r.file}`);
  if (semIsolamento.length)
    console.error(
      `Entre na lista v_tabelas de ${MIGRATIONS_DIR}/${FASE2_FILE} ou nas excecoes de scripts/rls-audit.mjs: ${semIsolamento.join(", ")}`
    );
  if (regTo.length || regCheck.length || regDefiner.length)
    console.error(
      `Declare o papel em \`TO\`/o \`WITH CHECK\`/o \`SET search_path\` ou, se o passivo foi revisado, regrave o baseline: node scripts/rls-audit.mjs --update`
    );
  process.exit(1);
}
process.exit(0);
