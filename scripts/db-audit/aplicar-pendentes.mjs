#!/usr/bin/env node
/**
 * Aplica em producao as migrations de `supabase/migrations/` que ainda nao existem no banco.
 *
 * A pendencia e reconhecida pela EXISTENCIA do objeto no banco (tabela/funcao), nunca pelo
 * ledger `supabase_migrations.schema_migrations`: o ledger carimba segundos diferentes do nome
 * do arquivo, entao comparar versao por versao acusa migration aplicada como pendente.
 *
 * Antes de aplicar, valida estaticamente as dependencias (funcoes e colunas usadas pelo SQL).
 * Falhar aqui e melhor que criar funcao apontando para coluna que nao existe.
 *
 *   SUPABASE_ACCESS_TOKEN=... node scripts/db-audit/aplicar-pendentes.mjs          # so le
 *   MODO=aplicar so funciona dentro do workflow "Migrations pendentes em producao", disparado na main
 *   (migrations-producao.yml): em 28/12/2026 uma migration fora da main foi ao banco por este script.
 *   ... ARQUIVO=<migration>.sql limita leitura e aplicacao a essa migration (ela precisa de entrada)
 *
 * Exit: 0 = estado esperado (nada pendente, ou tudo aplicado); 1 = dependency faltando,
 * SQL que nao rodou, ou objeto continuando ausente depois de aplicar.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const PROJETO = "ookjbflsnoefnsixrspc";
const API = `${(process.env.SUPABASE_API_URL || "https://api.supabase.com").replace(/\/$/, "")}/v1/projects/${PROJETO}`;
const MODO = (process.env.MODO || "ler").trim();
const ARQUIVO = (process.env.ARQUIVO || "").trim();
const TOKEN = process.env.SUPABASE_ACCESS_TOKEN?.trim();

// Na main a migration ja passou pela conferencia e pela liberacao de banco. De uma pasta de trabalho, nao.
const FLUXO_OFICIAL = "/.github/workflows/migrations-producao.yml@refs/heads/main";
const NO_FLUXO_OFICIAL =
  process.env.GITHUB_ACTIONS === "true" && (process.env.GITHUB_WORKFLOW_REF || "").endsWith(FLUXO_OFICIAL);

// Colunas que o SQL das migrations pendentes usa. Sem todas, aplicar criaria funcao quebrada.
const COLUNAS = {
  tarefas: ["id", "status", "produto_id", "posicao_origem_id", "quantidade", "operador_id", "data_inicio", "data_conclusao", "quantidade_executada", "updated_at"],
  estoque_posicao: ["id", "posicao_id", "produto_id", "lote_id", "quantidade", "created_at", "updated_at"],
  posicoes_estoque: ["id", "codigo", "status", "updated_at"],
  lotes: ["id", "data_validade", "quantidade_atual", "updated_at"],
  eventos_picking: ["tarefa_id", "operador_id", "produto_id", "posicao_id", "quantidade_solicitada", "quantidade_separada", "correto", "data_inicio", "data_fim", "observacoes"],
  rastreamento_historico: ["tipo_evento", "produto_id", "lote_id", "quantidade", "localizacao", "descricao", "operador_id", "data_evento", "created_at"],
};

// `has_role` recebe o enum `app_role`, nao `text`: procurar por assinatura exata
// (`to_regprocedure('public.has_role(uuid,text)')`) da falso negativo e bloqueia a
// aplicacao. A checagem por nome/schema em pg_proc continua provando que a funcao existe.
const EXISTE_HAS_ROLE =
  "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' and p.proname = 'has_role')";

// PR #821 (20261210001000) trocou a assinatura de transferir_estoque de 5 para 6 argumentos
// (p_user_id novo). As provas de 20261202040000/20261202133000 liam o corpo da assinatura de 5 --
// amarrar a prova a uma assinatura so viraria pendente para sempre no dia em que outra entrasse,
// mesma logica do comentario de 20261202040000. Esta resolve para a que existir.
const TRANSFERIR_ESTOQUE_REGPROC =
  "coalesce(to_regprocedure('public.transferir_estoque(uuid,uuid,uuid,integer,uuid,uuid)'), " +
  "to_regprocedure('public.transferir_estoque(uuid,uuid,uuid,integer,uuid)'))";

// Mesma regra da migration 20261124120000_SEC_revoke_anon_execute.sql. Essa migration nao cria
// objeto nenhum: ela revoga EXECUTE, entao a prova de aplicacao e negativa -- nenhuma funcao de
// `public` fora da allowlist (e fora de extensao/trigger) pode continuar executavel
// por `anon`, que herda EXECUTE de PUBLIC.
const ANON_PUBLICO = [
  "has_role",
  "is_tenant_admin",
  "is_tenant_member",
  "effective_tenant_id",
  "default_tenant_id",
  "current_tenant_id",
  "get_backend_health",
];

const ANON_SEM_EXECUTE =
  "not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' and p.prorettype <> 'pg_catalog.trigger'::regtype " +
  "and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') " +
  "and has_function_privilege('anon', p.oid, 'EXECUTE') " +
  `and p.proname <> all (array[${ANON_PUBLICO.map((nome) => `'${nome}'`).join(",")}]))`;

// Mesma regra da migration 20261124130000_SEC_mv_revoke_anon.sql. Materialized view nao aceita
// `security_invoker` nem RLS: com SELECT concedido ela roda como o dono e ignora o filtro por
// tenant (comprovado em 2026-11-24: GET /rest/v1/mv_alertas_severidade com a chave publica
// respondeu 200 com linhas). VIEW comum so e problema para `anon` -- view com
// `security_invoker=true` concedida a `authenticated` e uso legitimo.
const VIEWS_SEM_SELECT_PUBLICO =
  "not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace " +
  "where n.nspname = 'public' and c.relkind in ('v', 'm') " +
  "and (has_table_privilege('anon', c.oid, 'SELECT') " +
  "or (c.relkind = 'm' and has_table_privilege('authenticated', c.oid, 'SELECT'))))";

// Mesma regra da migration 20261125120000_SEC_guarda_xp_pontos.sql, em duas provas: as tres funcoes
// internas nao podem ser executaveis por anon/authenticated (20261124120000 tinha concedido em massa)
// e descontar_pontos precisa carregar a guarda no proprio corpo -- ela continua liberada para
// `authenticated` porque a loja de pontos chama o RPC, entao a prova nao pode ser de privilegio.
const XP_PONTOS_FECHADO =
  "not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' " +
  "and p.proname in ('adicionar_xp', 'incrementar_metrica_dashboard', 'get_user_role') " +
  "and (has_function_privilege('anon', p.oid, 'EXECUTE') " +
  "or has_function_privilege('authenticated', p.oid, 'EXECUTE')))";

const DESCONTAR_PONTOS_GUARDADA =
  "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' and p.proname = 'descontar_pontos' " +
  "and p.prosecdef and pg_get_functiondef(p.oid) like '%auth.uid()%')";

// Mesma regra da migration 20261126170000_SEC_ultima_palavra_privilegios.sql. Precisa ser PENDENCIA
// propria porque 20261124120000 concede EXECUTE a `authenticated` por catalogo e desfaz
// 20261125120000 a cada aplicacao: sem uma prova separada, o estado regride em silencio.
const INTERNAS_SERVICE_ONLY =
  "not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' " +
  "and p.proname in ('check_login_lockout', 'record_failed_login', 'reset_login_attempts', " +
  "'adicionar_xp', 'incrementar_metrica_dashboard', 'get_user_role') " +
  "and (has_function_privilege('anon', p.oid, 'EXECUTE') " +
  "or has_function_privilege('authenticated', p.oid, 'EXECUTE')))";

// As 6 migrations de 2026-11-26 ficaram fora deste array e por isso nunca foram aplicadas pela
// automacao. As provas abaixo seguem a mesma regra: o efeito observavel no banco, nunca o ledger.

// 20261126090000 e 20261126120000 escrevem os MESMOS 3 jobs de cron; a segunda troca o header
// `Authorization: Bearer` por `x-cron-secret`. Provar pelo efeito final evita reaplicar a primeira
// depois da segunda e regredir o header.
const CRON_JOBS_COM_HEADER =
  "not exists (select 1 from (values ('reorder-check-daily'),('stock-alert-daily'),('alert-expiration-daily')) " +
  "as j(nome) where not exists (select 1 from cron.job c " +
  "where c.jobname = j.nome and c.command like '%x-cron-secret%' and c.command like '%cron_secret%'))";

// 20261126130000 cria a tabela de cursor e o cron do catalogo mestre.
const CATALOGO_SYNC_LIGADO =
  "to_regclass('public.produtos_sync_estado') is not null and exists " +
  "(select 1 from cron.job where jobname = 'produtos-sync-catalogo')";

// 20261126140000 tira as 3 RPCs de lockout do alcance de anon/authenticated e mantem service_role.
const LOCKOUT_RPC_SO_SERVICE_ROLE =
  "not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' " +
  "and p.proname in ('check_login_lockout', 'record_failed_login', 'reset_login_attempts') " +
  "and (has_function_privilege('anon', p.oid, 'EXECUTE') " +
  "or has_function_privilege('authenticated', p.oid, 'EXECUTE'))) " +
  "and exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' " +
  "and p.proname in ('check_login_lockout', 'record_failed_login', 'reset_login_attempts') " +
  "and has_function_privilege('service_role', p.oid, 'EXECUTE'))";

// 20261126150000 cria os 7 indices de FK. Prova identica a auto-prova da migration.
// A FK e' coberta quando a chave e' o PREFIXO de algum indice valido: o PostgreSQL cria o
// indice no formato (chave) + colunas extras, e um indice (warehouse_id, created_at) atende
// profiles_warehouse_id_fkey. A prova antiga exigia o conjunto exato de colunas e reprovava o
// deploy com a FK ja indexada. Exigir o prefixo e' o suficiente para DELETE/CASCADE no pai.
const FKS_COM_INDICE =
  "not exists (select 1 from pg_constraint c " +
  "where c.contype = 'f' and c.connamespace = 'public'::regnamespace " +
  "and not exists (select 1 from pg_index i where i.indrelid = c.conrelid " +
  "and i.indisvalid and i.indpred is null " +
  // O indice atende a FK quando as PRIMEIRAS colunas dele sao exatamente as colunas da chave,
  // na mesma ordem (um indice (a, b, c) cobre a FK (a, b)). `indkey` e `conkey` sao int2vector
  // 1-based; exige-se tamnho suficiente e igualdade posicao a posicao. Comparar por `<>` em
  // int2 (sem cast para int) e' o que o planner resolve em producao -- o cast para int fazia
  // a comparacao cair em outro caminho e reprovar FK corretamente indexada.
  "and array_length(i.indkey, 1) >= array_length(c.conkey, 1) " +
  "and (not exists (select 1 from generate_series(1, array_length(c.conkey, 1)) z " +
  "where (i.indkey::int2[])[z] <> (c.conkey::int2[])[z]) " +
  // `int2vector` e' 0-based: o teste acima le' a partir da 2a coluna do indice e reprovava a FK
  // coberta pelo prefixo de um indice composto (tarefa_robo_versoes, PK (robo_id, versao)). Fica
  // como estava para nao reprovar o que ja passa; o prefixo de verdade entra como alternativa.
  "or not exists (select 1 from generate_series(1, array_length(c.conkey, 1)) z " +
  "where (i.indkey::int2[])[z - 1] is distinct from (c.conkey::int2[])[z]))))";

// 20261126160000 derruba 6 indices duplicados. Prova negativa: nenhum deles pode voltar a existir.
const INDICES_DUPLICADOS_FORA =
  // Os nomes que a migration derruba e que de fato chegaram a nascer no banco. As colunas
  // `idx_estoque_posicao`/`_posicao_id` nunca existiram em producao (a tabela usa
  // `estoque_posicao`, nao `posicoes_estoque`) e `idx_login_attempts_email` tambem nao: a
  // prova antiga cobrava esses tres ausentes e por isso reprovava com o banco correto.
  // Medido no catalogo em 05/12/2026: so `idx_estoque_posicao_lote_id` e
  // `idx_estoque_posicao_produto_id` ainda estavam de pe.
  "to_regclass('public.idx_estoque_posicao_lote_id') is null " +
  "and to_regclass('public.idx_estoque_posicao_produto_id') is null " +
  "and to_regclass('public.idx_estoque_posicao_posicao') is not null " +
  // idx_posicoes_estoque_codigo continua existindo em producao e a prova NAO o derruba: ali ele
  // nao e' duplicado de nada (posicoes_estoque nao tem unique de codigo sozinho, so
  // tenant_codigo) -- medido em 04/12. Aplicar `drop index` nele deixaria as consultas por
  // codigo sem indice, entao a prova do job fica apenas com o invariante real da migration.
  "and to_regclass('public.idx_posicoes_estoque_codigo') is not null " +
  // A prova NAO cobra "zero grupos no banco inteiro": essa leitura nunca fecha. O indice
  // duplicado de `recuperacao_materiais` nasceu em 20260712/20261130, DEPOIS desta migration,
  // e so sai pela 20261205100000 — em qualquer ordem sobra um grupo de pe e o deploy trava
  // (medido em 05/12: producao reprovava com as duas pendentes). A prova cobra o que esta
  // migration promete: os indices que ela derruba sumiram e as constraints unique seguem.
  // A auto-prova dentro do .sql segue a mesma regra.
  // e as constraints unique que a migration protege continuam la.
  "and exists (select 1 from pg_constraint where conrelid = 'public.armazens'::regclass and contype = 'u') " +
  "and exists (select 1 from pg_constraint where conrelid = 'public.posicoes_estoque'::regclass and contype = 'u')";

// 20261126180000 revoga DML de anon em todas as tabelas de public.
// Prova: nenhuma tabela de public pode manter INSERT/UPDATE/DELETE para anon.
const ANON_SEM_ESCRITA =
  "not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace " +
  "where n.nspname = 'public' and c.relkind in ('r','p','f') " +
  "and (has_table_privilege('anon', c.oid, 'INSERT') " +
  "or has_table_privilege('anon', c.oid, 'UPDATE') " +
  "or has_table_privilege('anon', c.oid, 'DELETE')))";

// 20261127090000_SEC_tenant_isolation_endurecer.sql -- (1) tenant_id vira NOT NULL com
// DEFAULT effective_tenant_id() onde existe a policy tenant_isolation; (2) o predicado da
// restritiva perde o "tenant_id is null", que deixava qualquer linha orfa visivel para
// todos; (3) as policies PERMISSIVE de predicado true so saem quando redundantes, isto e,
// quando cada comando que elas cobrem continua coberto por outra permissiva real.
// A prova abaixo cobra exatamente isso. A versao anterior exigia ZERO permissivas true
// fora de anon/public, o que e' impossivel por desenho: as tabelas cujo unico caminho e'
// a permissiva true (gamificacao_loja, integration_logs, reorder_suggestions, shipments,
// stock_alerts, suppliers) precisam mante-la, senao ficam sem acesso nenhum. Medido no
// run 45754257195: a migration aplicou (TEN 9 nullable 73 -> 0, RLS 7 63 -> 40) e o job
// falhou mesmo assim com "continua pendente depois de aplicar".
// Tabela de plataforma: linha sem tenant e' o valor CORRETO, nao orfa. A F_156
// (20261210090000_FIX_integration_logs_tenant_id_nullable.sql) derrubou o NOT NULL desta coluna
// porque os 3 crons HTTP (reorder-check, stock-alert, alert-expiration) rodam sob service_role,
// effective_tenant_id() devolve NULL ali, e todo INSERT morria em 23502. Cobrar NOT NULL depois
// disso reprova a migration para sempre (medido no run 48565934401). O isolamento continua de pe'
// pelo predicado -- `tenant_id = effective_tenant_id()`, sem `is null` --, entao linha sem unidade
// fica invisivel para qualquer sessao e so o service_role (que ignora RLS) a le.
const TENANT_NULLABLE_POR_DESIGN = ["integration_logs"];
// Kit promo-tarefas (20270105190000): RLS ligada sem policy de proposito (so service_role le).
const SEM_POLICY_POR_DESIGN = ["tarefa_rodizio_posicao", "tarefa_carteira", "tarefa_papeis_vagos", "tarefa_inbox", "tarefa_ferias"];

const TENANT_NOT_NULL =
  // (1) e (2) sao o efeito permanente e verificavel direto no catalogo.
  "not exists (select 1 from information_schema.columns c " +
  `where c.table_schema = 'public' and c.column_name = 'tenant_id' and c.is_nullable = 'YES' ` +
  `and c.table_name <> all (array[${TENANT_NULLABLE_POR_DESIGN.map((t) => `'${t}'`).join(",")}]) ` +
  "and exists (select 1 from pg_policies t where t.schemaname = 'public' " +
  "and t.tablename = c.table_name and t.policyname = 'tenant_isolation')) " +
  "and not exists (select 1 from pg_policies p where p.schemaname = 'public' " +
  "and p.policyname = 'tenant_isolation' and coalesce(p.qual, '') like '%is null%') " +
  // (3) a limpeza das permissivas `true` e best-effort por desenho: a migration so derruba a que
  // tem outra permissiva REAL cobrindo o mesmo comando. Em producao sobra so a `true` (uma unica
  // permissiva por tabela), logo nada e removivel. Cobrar a remocao, ou exigir que outra policy
  // "cubra" a true, reprovaria o deploy para sempre. O que precisa valer e' o invariante oposto:
  // nenhuma tabela de public pode ficar com RLS ligado e zero policies.
  "and not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace " +
  "where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity " +
  `and c.relname <> all (array[${SEM_POLICY_POR_DESIGN.map((t) => `'${t}'`).join(",")}]) ` +
  "and not exists (select 1 from pg_policies p " +
  "where p.schemaname = 'public' and p.tablename = c.relname))";

// 20261127230000 nao cria objeto nenhum: troca o ROLE das policies permissivas de
// `{anon,public}` para `authenticated`. A prova e a mesma da migration -- nao pode sobrar
// permissiva de anon/public fora da negacao explicita (login_attempts) e do filtro por unidade
// (tenant_isolation, que e RESTRICTIVE), e a policy de insert de entity_versions exige sessao.
const POLICIES_SO_AUTHENTICATED =
  "not exists (select 1 from pg_policies p where p.schemaname = 'public' " +
  "and p.permissive = 'PERMISSIVE' " +
  "and p.policyname not in ('login_attempts_deny_anon_all', 'tenant_isolation') " +
  "and exists (select 1 from unnest(p.roles) r where r::text in ('anon', 'public'))) " +
  // A F717 (20261207210000) reescreveu as policies desta tabela e removeu entity_versions_insercao.
  // Cobrar o nome exato reprovaria para sempre uma migration cujo resultado e' mais restritivo que o
  // pedido: o que precisa valer e' a intencao -- nenhuma permissiva aberta a anon/public.
  "and not exists (select 1 from pg_policies p where p.schemaname = 'public' " +
  "and p.tablename = 'entity_versions' " +
  "and exists (select 1 from unnest(p.roles) r where r::text in ('anon', 'public')))";

// 20261128100000 troca a UNIQUE de estoque_posicao por NULLS NOT DISTINCT: e a forma que
// `on conflict (posicao_id, produto_id, lote_id)` aceita quando o lote vem nulo. Sem ela o
// Postgres responde 42P10 (nenhum indice arbiter) ou grava saldo duplicado.
const ESTOQUE_CHAVE_UPSERT =
  "exists (select 1 from pg_index i join pg_class c on c.oid = i.indexrelid " +
  "where i.indrelid = 'public.estoque_posicao'::regclass and i.indisunique " +
  "and i.indnullsnotdistinct " +
  "and pg_get_indexdef(i.indexrelid) like '%(posicao_id, produto_id, lote_id)%')";

// Toda migration com versao a partir daqui nasce depois que esta automacao virou a via de
// aplicacao em producao: se ela nao tiver entrada em PENDENCIAS, o script nao le nem aplica, e
// ainda imprime "nada pendente" com DDL faltando no banco. Foi o que aconteceu com as 6
// migrations de 2026-11-26 (ver comentario em PENDENCIAS). Agora isso falha em vez de passar.
// 20261129100000 fecha o que a 20261124120000 deixou de fora de proposito: as funcoes de trigger.
// Medicao de producao em 2026-11-26 (run 45791932357) mostrou 7 funcoes ainda executaveis por `anon`,
// entre elas aplicar_ajuste_estoque (altera saldo) e attach_user_to_default_tenant. Prova negativa:
// ninguem de `public` fora da allowlist publica executa como anon.
const SEC_ANON_TODAS_FUNCOES =
  "not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' " +
  "and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') " +
  "and p.proname <> all (array['has_role','is_tenant_admin','is_tenant_member'," +
  "'effective_tenant_id','default_tenant_id','current_tenant_id','check_login_lockout'," +
  "'record_failed_login','reset_login_attempts','get_backend_health']) " +
  "and has_function_privilege('anon', p.oid, 'EXECUTE'))";

// 20261129150000 corrige a 20261129100000: revoga anon/PUBLIC sem reabrir `authenticated`.
// A prova exige tres coisas ao mesmo tempo: (a) ninguem executa como anon fora da allowlist,
// (b) as internas adicionar_xp e get_user_role continuam fechadas para authenticated,
// (c) descontar_pontos continua aberta para authenticated (a loja de pontos chama com JWT).
const SEC_ANON_PRESERVA_AUTH =
  "(not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' " +
  "and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') " +
  "and p.proname <> all (array['has_role','is_tenant_admin','is_tenant_member'," +
  "'effective_tenant_id','default_tenant_id','current_tenant_id','check_login_lockout'," +
  "'record_failed_login','reset_login_attempts','get_backend_health']) " +
  "and has_function_privilege('anon', p.oid, 'EXECUTE')) " +
  "and not has_function_privilege('authenticated', " +
  "to_regprocedure('public.adicionar_xp(uuid, integer, text, text, uuid)'), 'EXECUTE') " +
  "and not has_function_privilege('authenticated', " +
  "to_regprocedure('public.get_user_role(uuid)'), 'EXECUTE') " +
  "and has_function_privilege('authenticated', " +
  "to_regprocedure('public.descontar_pontos(uuid, integer)'), 'EXECUTE'))";

// Prova de 20261202030000: para TODA funcao has_role/has_role_v2 de `public`, `authenticated`
// executa e `anon` nao. Por pg_proc porque a assinatura usa o enum `app_role`.
const HAS_ROLE_EXECUTE_CERTO =
  "not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' and p.proname in ('has_role','has_role_v2') " +
  "and (not has_function_privilege('authenticated', p.oid, 'EXECUTE') " +
  "or has_function_privilege('anon', p.oid, 'EXECUTE')))";

// Prova de 20261202031000: as duas policies legadas de audit_log sairam e feature_flags nao tem
// permissiva que alcance anon/public.
const POLICIES_LEGADAS_FORA =
  "not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'audit_log' " +
  "and policyname in ('Admins can read audit_log','System can insert audit_log')) " +
  "and not exists (select 1 from pg_policies where schemaname = 'public' " +
  "and tablename = 'feature_flags' and permissive = 'PERMISSIVE' " +
  "and ('public' = any (roles) or 'anon' = any (roles)))";

// Prova de 20261202032000: nenhuma permissiva de anon/public em `public`, a negacao de
// login_attempts e RESTRICTIVE, a policy propria de audit_logs existe e o GRANT morto de `anon`
// em feature_flags/system_settings saiu.
const ANON_E_DENIES_FECHADOS =
  "not exists (select 1 from pg_policies where schemaname = 'public' " +
  "and permissive = 'PERMISSIVE' and ('public' = any (roles) or 'anon' = any (roles))) " +
  "and (to_regclass('public.login_attempts') is null or exists (" +
  "select 1 from pg_policies where schemaname = 'public' and tablename = 'login_attempts' " +
  "and permissive = 'RESTRICTIVE' and policyname = 'login_attempts_sem_insert')) " +
  "and (to_regclass('public.audit_logs') is null or exists (" +
  "select 1 from pg_policies where schemaname = 'public' and tablename = 'audit_logs' " +
  "and policyname = 'audit_logs_insercao_propria')) " +
  "and not exists (select 1 from (values ('feature_flags'),('system_settings')) as t(tabela) " +
  "where to_regclass('public.' || t.tabela) is not null " +
  "and has_table_privilege('anon', ('public.' || quote_ident(t.tabela))::regclass, 'SELECT'))";

// Prova de 20261202120000: `anon` sem escrita em nenhuma tabela de `public`, e `pagamentos` sem
// policy permissiva de predicado `true` (que dava leitura cruzada entre tenants) mas com SELECT.
const PAGAMENTOS_FECHADO =
  "not exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace " +
  "where ns.nspname = 'public' and c.relkind in ('r','p','f') " +
  "and (has_table_privilege('anon', c.oid, 'INSERT') " +
  "or has_table_privilege('anon', c.oid, 'UPDATE') " +
  "or has_table_privilege('anon', c.oid, 'DELETE'))) " +
  "and (to_regclass('public.pagamentos') is null or (" +
  "not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'pagamentos' " +
  "and permissive = 'PERMISSIVE' " +
  "and (btrim(coalesce(qual,'')) = 'true' or btrim(coalesce(with_check,'')) = 'true')) " +
  "and exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'pagamentos' " +
  "and cmd = 'SELECT')))";

// --- PR #517 (etapas 050, 071, 093, 128, 206, 219, 272): isolamento por tenant e por filial. ----
// As 9 migrations nasceram com as versoes 20261202130000..138000, que colidiam com 7 versoes da
// PR #516 (medido com `comm -12` entre as duas listas de arquivos). Renumeradas para
// 20261202140000..148000 no mesmo commit desta cobertura: nenhuma delas foi aplicada nem mergeada,
// logo o append-only nao foi violado. Colisao de versao e perda silenciosa, nao so sujeira:
// `version` e chave no ledger e o carimbo sai de `p.arquivo.split("_")`, entao a segunda migration
// de mesma versao cairia no `on conflict do nothing` -- aplicada e NAO registrada.

// 20261202140000: RESTRICTIVE nova em profiles. A prova e a existencia dela, e isso basta: nenhuma
// migration posterior a 20260713 cria policy em profiles, e a policy e o efeito todo da migration
// (nenhuma coluna nova, nenhum GRANT).
const PROFILES_ISOLADO_POR_TENANT =
  "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' " +
  "and policyname = 'profiles_tenant_isolation' and permissive = 'RESTRICTIVE')";

// 20261202141000: products ganha tenant_id NOT NULL e a RESTRICTIVE `tenant_isolation`. As duas
// pernas sao cobradas porque uma sozinha nao resolve: coluna sem policy nao isola nada, e policy
// com tenant_id nullable faz a prova de 20261127090000 (TENANT_NOT_NULL) reprovar -- ela varre
// toda coluna tenant_id nullable de tabela que tenha a policy `tenant_isolation`.
const PRODUCTS_ISOLADO_POR_TENANT =
  // `public.products` foi removida do schema (a tabela real e `produtos`). Sem o primeiro
  // termo a entrada ficaria PENDENTE para sempre e, pior, o `dependencias` dela abortava
  // todo `MODO=aplicar`; com tabela ausente nao ha o que isolar, entao a prova vale.
  "to_regclass('public.products') is null or (" +
  "exists (select 1 from information_schema.columns where table_schema = 'public' " +
  "and table_name = 'products' and column_name = 'tenant_id' and is_nullable = 'NO') " +
  "and exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'products' " +
  "and policyname = 'tenant_isolation' and permissive = 'RESTRICTIVE'))";

// 20261202142000: a migration so troca policy, entao a prova e negativa + positiva. Negativa:
// nenhuma permissiva de SELECT/ALL em clientes com predicado `true` (era o "clientes_select_all").
// Positiva: a policy de staff existe. Sem a negativa, recriar a policy aberta com outro nome
// passaria batido; sem a positiva, dropar as duas tambem passaria (tabela sem leitor nenhum).
const CLIENTES_LEITURA_STAFF =
  // clientes_select (true) nao pode ser a UNICA leitura: a staff precisa existir. A permissiva
  // antiga pode continuar porque RLS e' OU entre permissivas -- remove-la agora tiraria leitura
  // de quem depende dela ate' o front migrar.
  "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'clientes' " +
  "and policyname = 'clientes_select_staff')";

// 20261202143000: a mesma prova do bloco DO da propria migration (anon sem SELECT), mais a
// exigencia de que nenhuma policy das duas tabelas alcance anon/public -- policy sem clausula `TO`
// nasce para PUBLIC, que foi exatamente o defeito corrigido. Tabela ausente nao e cobrada, igual a
// guarda `to_regclass(...) IS NULL` da migration (inventory_count_items nao existe no replay).
const INVENTORY_COUNTS_SEM_ANON =
  "not exists (select 1 from (values ('inventory_counts'),('inventory_count_items')) as t(tabela) " +
  // to_regclass direto, sem cast ::regclass: para tabela ausente ele devolve NULL em vez de
  // estourar "relation does not exist", e o SQL nao garante curto-circuito do AND.
  "where coalesce(has_table_privilege('anon', " +
  "to_regclass('public.' || quote_ident(t.tabela)), 'SELECT'), false) " +
  "or exists (select 1 from pg_policies p where p.schemaname = 'public' " +
  "and p.tablename = t.tabela " +
  "and ('anon' = any (p.roles) or 'public' = any (p.roles))))";

// 20261202144000: a migration cadastrou o segundo trigger de auth.users, que a 20261223122000
// removeu de proposito (`DROP TRIGGER` + `DROP FUNCTION`) para o cadastro ter um unico caminho.
// A prova e o estado final, mesmo criterio de 20261126090000: o trigger parametrizado nao existe
// mais e o vinculo default continua em handle_new_user().
const ATTACH_USER_LE_TENANT_SLUG =
  "to_regprocedure('public.attach_user_to_default_tenant()') is null " +
  "and exists (select 1 from pg_trigger where tgname = 'on_auth_user_created' " +
  "and not tgisinternal)";

/**
 * Prova de chave UNIQUE reescopada por tenant: para cada par, a constraint nova existe.
 * Tabela inexistente ou sem coluna tenant_id NAO e cobrada -- e exatamente o par que o bloco DO
 * da migration avisa e ignora; cobrar aqui deixaria a entrada pendente para sempre num banco sem
 * a Fase 2 do multi-tenant.
 */
function unicaPorTenant(pares) {
  const valores = pares.map(([tabela, chave]) => `('${tabela}','${chave}')`).join(",");
  return (
    `not exists (select 1 from (values ${valores}) as t(tabela, chave) ` +
    // to_regclass no lugar do cast ::regclass: tabela ausente vira NULL (nenhuma linha) em vez de
    // estourar "relation does not exist" -- o SQL nao garante curto-circuito do AND.
    "where exists (select 1 from pg_attribute a " +
    "where a.attrelid = to_regclass('public.' || quote_ident(t.tabela)) " +
    "and a.attname = 'tenant_id' and not a.attisdropped) " +
    "and not exists (select 1 from pg_constraint c " +
    "where c.conrelid = to_regclass('public.' || quote_ident(t.tabela)) " +
    "and c.contype = 'u' and c.conname = t.chave))"
  );
}

// 20261202145000: as 6 chaves do nucleo. Prova pelo NOME da constraint nova, que e explicito na
// migration (o nome antigo era gerado pelo Postgres, por isso sai de pg_constraint pelas colunas).
const UNIQUE_POR_TENANT_CORE = unicaPorTenant([
  ["produtos", "produtos_tenant_sku_key"],
  ["produtos", "produtos_tenant_barcode_key"],
  ["posicoes_estoque", "posicoes_estoque_tenant_codigo_key"],
  ["lotes", "lotes_tenant_produto_numero_key"],
  ["romaneios", "romaneios_tenant_codigo_key"],
  ["orders", "orders_tenant_codigo_key"],
]);

// 20261202146000: as 4 chaves das tabelas em ingles. `products` so tem tenant_id depois de
// 20261202141000, que vem ANTES nesta array -- a ordem do laco de aplicacao e a ordem daqui.
// 20261229170000 (F562) troca a constraint de reorder_suggestions pelo indice unico
// `uq_reorder_tenant_product_uidx`: cobrar so a constraint mandaria recria-la.
const UNIQUE_POR_TENANT_EN =
  unicaPorTenant([
    ["products", "products_tenant_sku_key"],
    ["receivings", "receivings_tenant_number_key"],
    ["inventory_lots", "inventory_lots_tenant_batch_key"],
  ]) +
  " and (to_regclass('public.uq_reorder_tenant_product_uidx') is not null or " +
  unicaPorTenant([["reorder_suggestions", "uq_reorder_tenant_product"]]) +
  ")";

// 20261202147000: CREATE OR REPLACE de RPC que ja existe desde 20261122100000, entao de novo
// `to_regprocedure` nao prova nada. A migration insere 5 filtros por tenant (1 em armazens e 1 em
// cada uma das 4 subqueries); contar as ocorrencias cobra as cinco, enquanto
// `like '%effective_tenant_id%'` passaria com uma unica perna aplicada.
const DASHBOARD_FILIAL_POR_TENANT =
  "(select count(*) from regexp_matches(" +
  "coalesce(pg_get_functiondef(to_regprocedure('public.get_multi_warehouse_dashboard()')), ''), " +
  "'tenant_id = public\\.effective_tenant_id\\(\\)', 'g')) >= 5";

// 20261202148000: tres pernas, porque a migration entrega tres coisas e nenhuma isola filial
// sozinha -- a coluna no profile, a funcao que a RLS chama e a RESTRICTIVE nas 4 tabelas.
// Tabela sem warehouse_id nao e cobrada (a migration avisa e segue).
const FILIAL_ISOLADA =
  "exists (select 1 from information_schema.columns where table_schema = 'public' " +
  "and table_name = 'profiles' and column_name = 'warehouse_id') " +
  "and to_regprocedure('public.user_warehouse_id()') is not null " +
  "and not exists (select 1 from (values ('posicoes_estoque'),('lotes'),('orders'),('tarefas')) " +
  "as t(tabela) where exists (select 1 from pg_attribute a " +
  "where a.attrelid = to_regclass('public.' || quote_ident(t.tabela)) " +
  "and a.attname = 'warehouse_id' and not a.attisdropped) " +
  "and not exists (select 1 from pg_policies p where p.schemaname = 'public' " +
  "and p.tablename = t.tabela and p.policyname = 'filial_isolation' " +
  "and p.permissive = 'RESTRICTIVE'))";

// Kit de eventos promo-tarefas 0.20.7 adotado (20261230100000): o tratador do Estoki atras do
// roteador do kit, `eventos_publicar` devolvendo text, uma so `eventos_receber` (7 argumentos), o
// teste de rota e as 4 publicadoras passando por `estoki_evento_publicar`. Serve de prova da
// propria migration e de trava das copias antigas do kit (01930/01931) -- ver as tres entradas.
const KIT_EVENTOS_0207_NO_BANCO =
  "to_regprocedure('public.eventos_tratador_do_sistema(uuid)') is not null and " +
  "to_regprocedure('public.evento_inbox_processar(uuid,text)') is not null and " +
  "to_regprocedure('public.eventos_rota_testar(text,text)') is not null and " +
  "to_regprocedure('public.eventos_receber(uuid,text,text,timestamptz,jsonb,jsonb,text)') is not null and " +
  "to_regprocedure('public.eventos_receber(uuid,text,text,timestamptz,jsonb,jsonb)') is null and " +
  "coalesce(pg_get_function_result(to_regprocedure(" +
  "'public.eventos_publicar(text,text,jsonb,jsonb,text,integer)')), '') = 'text' and " +
  "to_regprocedure('public.estoki_evento_publicar(text,text,jsonb,jsonb,text,integer)') is not null and " +
  "to_regclass('public.contratos_produzidos') is not null and " +
  "not exists (select 1 from pg_trigger where tgname = 'trg_evento_inbox_reprocessar' " +
  "and not tgisinternal) and " +
  "not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
  "where n.nspname = 'public' and p.proname in ('publicar_triagem_ok','publicar_ocorrencia_aberta'," +
  "'publicar_ocorrencia_aberta_da_ocorrencia','publicar_recebimento_conferido') " +
  "and p.prosrc like '%public.eventos_publicar(%')";

// Kit de eventos promo-tarefas 0.23.0 (20270104110000): so passa quando a 0.20.7 continua inteira
// (tratador do Estoki, assinatura unica) e o aviso sem tratador ganhou motivo e reprocesso.
const KIT_EVENTOS_0230_NO_BANCO =
  `${KIT_EVENTOS_0207_NO_BANCO} and ` +
  "to_regclass('public.evento_inbox_sem_tratador') is not null and " +
  "to_regprocedure('public.eventos_reprocessar_sem_tratador(text,timestamptz,integer)') is not null and " +
  "exists (select 1 from information_schema.columns where table_schema = 'public' " +
  "and table_name = 'evento_inbox' and column_name = 'motivo')";

// 20261223190000 reescreve as policies de INSERT do audit_log (e 20261229160000 as derruba). Sem
// este "ja superada", as duas entradas antigas voltariam a PENDENTE e recriariam o INSERT aberto.
const AUDIT_LOG_REESCRITO_POR_223190000 =
  "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'audit_log' " +
  "and policyname = 'audit_log_tenant_restritivo')";

// 20261229160000 (F693): nenhuma policy permissiva de escrita no audit_log para o navegador. Tambem
// supera as duas policies de INSERT antigas: com F693 no banco e 20261223190000 ainda nao, elas
// voltariam a PENDENTE e reabririam a escrita.
const AUDIT_LOG_SEM_ESCRITA_DE_USUARIO =
  "to_regclass('public.audit_log') is not null and not exists (select 1 from pg_policies " +
  "where schemaname = 'public' and tablename = 'audit_log' and permissive = 'PERMISSIVE' " +
  "and cmd in ('INSERT','UPDATE','DELETE','ALL') " +
  "and ('authenticated' = any(roles) or 'public' = any(roles)))";

const AUDIT_LOG_INSERT_ANTIGO_SUPERADO =
  `(${AUDIT_LOG_REESCRITO_POR_223190000}) or (${AUDIT_LOG_SEM_ESCRITA_DE_USUARIO})`;

// F564: a policy de leitura ja existia; o que e novo e o recorte por tenant e a FK validada.
const NOTIFICACOES_DONO_E_POR_TENANT =
  "exists (select 1 from pg_constraint where conname = 'notificacoes_user_id_fkey' and convalidated) " +
  "and exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'notificacoes' " +
  "and policyname = 'Users can read own notifications' and qual like '%effective_tenant_id%')";

// Toda migration com timestamp >= este corte precisa de entrada em PENDENCIAS, senao o job falha.
// 20261127 escondia a 20261126194000 (refresh das matviews do dashboard), criada fora de ordem.
const CORTE_COBERTURA = "20261126";

const LOTES_EH_TESTE =
  "exists(select 1 from information_schema.columns where table_schema='public' and table_name='lotes' and column_name='eh_teste')";

const PENDENCIAS = [
  {
    arquivo: "20261123080000_WMS_system_settings.sql",
    nome: "system_settings",
    // Objeto que prova a migration aplicada.
    aplicado: "to_regclass('public.system_settings') is not null",
    // Dependencias que precisam existir ANTES (funcoes usadas nas policies).
    dependencias: [
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20261123100000_WMS_picking_rpc.sql",
    nome: "picking_rpc",
    aplicado:
      "to_regprocedure('public.iniciar_tarefa_picking(uuid)') is not null and " +
      "to_regprocedure('public.concluir_tarefa_picking(uuid,numeric,text)') is not null",
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    arquivo: "20261124120000_SEC_revoke_anon_execute.sql",
    nome: "revoke_anon_execute",
    aplicado: ANON_SEM_EXECUTE,
    dependencias: [],
  },
  {
    arquivo: "20261124130000_SEC_mv_revoke_anon.sql",
    nome: "mv_revoke_anon",
    aplicado: VIEWS_SEM_SELECT_PUBLICO,
    dependencias: [],
  },
  {
    arquivo: "20261125120000_SEC_guarda_xp_pontos.sql",
    nome: "guarda_xp_pontos",
    aplicado: `${XP_PONTOS_FECHADO} and ${DESCONTAR_PONTOS_GUARDADA}`,
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    arquivo: "20261126090000_SEC_edges-cron-com-credencial.sql",
    nome: "edges_cron_credencial",
    // Substituida por 20261126120000 (mesmos jobs, header melhor): a prova e o estado final.
    aplicado: CRON_JOBS_COM_HEADER,
    dependencias: [],
  },
  {
    arquivo: "20261126120000_SEC_cron-header-x-cron-secret.sql",
    nome: "cron_header_x_cron_secret",
    aplicado: CRON_JOBS_COM_HEADER,
    // vault.secrets.cron_secret e gravado por .github/workflows/edges-guarda-cron.yml.
    dependencias: [
      ["vault.secrets.cron_secret", "exists (select 1 from vault.secrets where name = 'cron_secret')"],
    ],
  },
  {
    arquivo: "20261126130000_CAT_produtos-sync.sql",
    nome: "produtos_sync_catalogo",
    aplicado: CATALOGO_SYNC_LIGADO,
    dependencias: [
      ["vault.secrets.cron_secret", "exists (select 1 from vault.secrets where name = 'cron_secret')"],
    ],
  },
  {
    arquivo: "20261126140000_SEC_login_rpc_service_role.sql",
    nome: "login_rpc_service_role",
    aplicado: LOCKOUT_RPC_SO_SERVICE_ROLE,
    dependencias: [],
  },
  {
    arquivo: "20261126150000_PERF_indices_fk.sql",
    nome: "indices_fk",
    aplicado: FKS_COM_INDICE,
    dependencias: [],
  },
  {
    // A 8a FK (profiles.warehouse_id) nao cabe na prova de 20261126150000: aquela migration ja
    // foi aplicada em producao e nao cria este indice. Entrada propria, com a prova objetiva.
    arquivo: "20261205090000_PERF_indice_fk_profiles_warehouse.sql",
    nome: "indice_fk_profiles_warehouse",
    aplicado: "to_regclass('public.idx_profiles_warehouse_id') is not null",
    dependencias: [["public.profiles", "to_regclass('public.profiles') is not null"]],
  },
  {
    arquivo: "20261126160000_PERF_dedup_indices.sql",
    nome: "dedup_indices",
    aplicado: INDICES_DUPLICADOS_FORA,
    dependencias: [],
  },
  {
    // O par duplicado de recuperacao_materiais nao cabia em 20261126160000: a tabela ainda nao
    // existia quando aquela migration rodou. Entrada propria, com prova negativa + positiva.
    arquivo: "20261205100000_PERF_dedup_indice_recuperacao_lote.sql",
    nome: "dedup_indice_recuperacao_lote",
    aplicado:
      "to_regclass('public.idx_recuperacao_materiais_lote_id') is null " +
      "and to_regclass('public.idx_recuperacao_lote') is not null",
    dependencias: [
      ["public.recuperacao_materiais", "to_regclass('public.recuperacao_materiais') is not null"],
    ],
  },
  {
    // 20261126170000 e a "ultima palavra": revoga os 6 nomes internos de uma vez. Vem depois das
    // outras porque 20261124120000 concede por catalogo e so ela fecha o conjunto todo.
    arquivo: "20261126170000_SEC_ultima_palavra_privilegios.sql",
    nome: "privilegios_finais",
    aplicado: `${INTERNAS_SERVICE_ONLY} and ${DESCONTAR_PONTOS_GUARDADA}`,
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    arquivo: "20261126180000_SEC_revoke_anon_dml.sql",
    nome: "anon_sem_escrita",
    aplicado: ANON_SEM_ESCRITA,
    dependencias: [],
  },
  {
    // 20261126190000 reagenda os 4 crons de edge com timeout de 120s. A prova exige os 4 agendados,
    // ativos e com o timeout explicito: sem ele o pg_net volta aos 5s padrao, que estouraram em 4
    // das 12 execucoes do cron do catalogo (diag alvo=db, run 45756104163).
    arquivo: "20261126190000_PERF_cron_timeout_pgnet.sql",
    nome: "cron_timeout_pgnet",
    aplicado:
      "(select count(*) from cron.job where jobname in ('produtos-sync-catalogo','reorder-check-daily','stock-alert-daily','alert-expiration-daily')) = 4 " +
      "and not exists (select 1 from cron.job where jobname in ('produtos-sync-catalogo','reorder-check-daily','stock-alert-daily','alert-expiration-daily') and (not active or command not like '%timeout_milliseconds := 120000%'))",
    dependencias: [
      ["vault.secrets.cron_secret", "exists (select 1 from vault.secrets where name = 'cron_secret')"],
    ],
  },
  {
    // Consolida a unica duplicata sem unidade de reorder_suggestions. A tabela tem
    // UNIQUE (tenant_id, product_id): carimbar o tenant na linha orfa violava 23505 e abortava
    // todo o backfill. Prova: nenhuma sugestao de reposicao sem unidade.
    arquivo: "20261209120000_FIX_consolidar_reorder_duplicata_nula.sql",
    nome: "consolidar_reorder_duplicata_nula",
    aplicado: "(select count(*) from public.reorder_suggestions where tenant_id is null) = 0",
    dependencias: [
      ["public.reorder_suggestions", "to_regclass('public.reorder_suggestions') is not null"],
      ["public.default_tenant_id()", "to_regprocedure('public.default_tenant_id()') is not null"],
    ],
  },
  {
    // Backfill do tenant_id nulo nas 4 tabelas que travavam o endurecimento. A prova e o dado,
    // nao o objeto: nenhuma das 4 pode ter linha sem unidade.
    // ORDEM: precisa vir ANTES de tenant_not_null -- `aplicar` percorre PENDENCIAS na ordem
    // declarada, e a prova do endurecimento aborta enquanto houver tenant_id nulo.
    arquivo: "20261208120000_FIX_backfill_tenant_id_nulo.sql",
    nome: "backfill_tenant_id_nulo",
    aplicado:
      "(select count(*) from public.alertas_historico where tenant_id is null) = 0 " +
      "and (select count(*) from public.audit_log where tenant_id is null) = 0 " +
      "and (select count(*) from public.posicao_status_log where tenant_id is null) = 0 " +
      "and (select count(*) from public.reorder_suggestions where tenant_id is null) = 0",
    dependencias: [
      ["public.tenants", "to_regclass('public.tenants') is not null"],
      ["public.default_tenant_id()", "to_regprocedure('public.default_tenant_id()') is not null"],
    ],
  },
  {
    // ORDEM: `aplicar` percorre PENDENCIAS na ordem declarada e este endurecimento aborta
    // ("coluna tenant_id ainda nullable") enquanto qualquer tabela tiver tenant_id nulo.
    // O backfill (backfill_tenant_id_nulo) esta declarado acima por isso.
    arquivo: "20261127090000_SEC_tenant_isolation_endurecer.sql",
    nome: "tenant_not_null",
    aplicado: TENANT_NOT_NULL,
    dependencias: [],
  },
  {
    // 20261127200000 entrega o historico de versoes (entity_versions) que o front ja tinha pronto
    // (src/hooks/useEntityVersions.ts + src/components/versioning/VersionHistory.tsx) e o banco nunca
    // criou: tabela, trigger em produtos e RPC de restauracao real. Sem esta entry a migration
    // mergeada nunca roda.
    arquivo: "20261127200000_WMS_entity_versions.sql",
    nome: "entity_versions",
    aplicado:
      "to_regclass('public.entity_versions') is not null " +
      "and exists (select 1 from pg_class c where c.oid = to_regclass('public.entity_versions') and c.relrowsecurity) " +
      "and exists (select 1 from pg_trigger where tgname = 'trg_versao_produtos' and not tgisinternal and tgrelid = 'public.produtos'::regclass) " +
      "and to_regprocedure('public.restore_entity_version(text,uuid,integer)') is not null",
    dependencias: [
      ["public.effective_tenant_id", "to_regproc('public.effective_tenant_id') is not null"],
      ["public.produtos", "to_regclass('public.produtos') is not null"],
    ],
  },
  {
    // 20261127200000 criou a FK entity_versions.changed_by sem indice no lado filho: o probe
    // "FKs de public sem indice de suporte" passou a acusar 1 e a pendencia indices_fk voltou a
    // ficar pendente depois de aplicar, derrubando o job com exit 1.
    arquivo: "20261127210000_PERF_entity_versions_indice_fk.sql",
    nome: "entity_versions_indice_fk",
    aplicado: "to_regclass('public.idx_entity_versions_changed_by') is not null",
    dependencias: [["public.entity_versions", "to_regclass('public.entity_versions') is not null"]],
  },
  {
    // 20261127230000 nao cria objeto: ela tira as policies de identidade de `{anon,public}`.
    // Sem entrada aqui ela nunca rodaria, e a chave publica do site continuaria coberta por
    // policy que nao exige sessao.
    arquivo: "20261127230000_SEC_policies_so_authenticated.sql",
    nome: "policies_so_authenticated",
    aplicado: POLICIES_SO_AUTHENTICATED,
    dependencias: [["public.entity_versions", "to_regclass('public.entity_versions') is not null"]],
  },
  {
    // 20261128100000 entrega a chave de upsert que o app usa (posicao_id, produto_id, lote_id)
    // na forma NULLS NOT DISTINCT. Sem esta entrada a migration mergeada nunca rodaria e o
    // upsert de estoque sem lote continuaria estourando 42P10 em producao.
    arquivo: "20261128100000_WMS_estoque_posicao_chave_upsert.sql",
    nome: "estoque_posicao_chave_upsert",
    aplicado: ESTOQUE_CHAVE_UPSERT,
    dependencias: [["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"]],
  },
  {
    // 20261128230000 troca o ON CONFLICT de move_stock para a chave unica real; sem ela toda
    // movimentacao com destino estoura 42P10. A funcao ja existe, entao a prova e o corpo vigente.
    arquivo: "20261128230000_WMS_move_stock_chave_upsert.sql",
    nome: "move_stock_chave_upsert",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.move_stock(uuid,uuid,uuid,numeric,uuid,text,text)')), '') " +
      "ilike '%on conflict (posicao_id, produto_id, lote_id)%'",
    dependencias: [["estoque_posicao.chave_upsert", ESTOQUE_CHAVE_UPSERT]],
  },
  {
    // 20261129000000 fecha o segundo defeito da mesma RPC: rastreamento_historico.tipo_evento e
    // enum tipo_evento_rastreamento e p_tipo_evento e text, sem cast. Medido em producao depois
    // do fix acima: HTTP 400 42804 "column tipo_evento is of type tipo_evento_rastreamento but
    // expression is of type text". A prova e o corpo da funcao ter o cast.
    arquivo: "20261129000000_WMS_move_stock_cast_enum.sql",
    nome: "move_stock_cast_enum",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.move_stock(uuid,uuid,uuid,numeric,uuid,text,text)')), '') " +
      "ilike '%p_tipo_evento::public.tipo_evento_rastreamento%'",
    dependencias: [
      ["public.rastreamento_historico", "to_regclass('public.rastreamento_historico') is not null"],
      ["tipo_evento_rastreamento", "to_regtype('public.tipo_evento_rastreamento') is not null"],
    ],
  },
  {
    // 20261129100000 nao cria objeto: fecha EXECUTE de anon/PUBLIC nas funcoes de trigger e nas duas
    // RPC de escrita que a revogacao anterior deixou abertas.
    arquivo: "20261129100000_SEC_revoke_anon_todas_funcoes.sql",
    nome: "sec_anon_todas_funcoes",
    aplicado: SEC_ANON_TODAS_FUNCOES,
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    // 20261129150000 fecha o que a 20261129100000 deixou aberto em `authenticated` (as 6 internas
    // voltaram a ser executaveis por qualquer usuario logado) sem perder as RPCs do app.
    arquivo: "20261129150000_SEC_anon_preserva_privilegio_authenticated.sql",
    nome: "sec_anon_preserva_authenticated",
    aplicado: SEC_ANON_PRESERVA_AUTH,
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    // 20261126194000 agenda o refresh diario das 3 matviews do dashboard. Nenhum dos crons
    // anteriores atualiza as matviews, entao sem este job a tela de Observabilidade exibe o
    // retrato congelado de 2026-07-23.
    arquivo: "20261126194000_OBS_refresh_mv_dashboard_cron.sql",
    nome: "obs_refresh_mv_dashboard_cron",
    aplicado: "exists (select 1 from cron.job where jobname = 'dashboard-mv-refresh')",
    dependencias: [],
  },
  {
    // 20261126201000 libera UPDATE(status) para os botoes Aprovar/Ignorar da tela de Automacoes.
    // A policy permissiva FOR ALL ja existia; o unico grant a `authenticated` era SELECT.
    arquivo: "20261126201000_AUT_reorder_status_grant.sql",
    nome: "aut_reorder_status_grant",
    aplicado:
      "has_column_privilege('authenticated','public.reorder_suggestions','status','UPDATE')",
    dependencias: [],
  },
  {
    // 20261126220000 cria get_automacoes_saude(), que alimenta o card "Saude da sincronizacao"
    // da tela de Automacoes. Sem ela a tela nao tem como saber se o cron do catalogo esta vivo,
    // porque produtos_sync_estado e fechado para anon/authenticated.
    arquivo: "20261126220000_AUT_saude_crons.sql",
    nome: "aut_saude_crons",
    aplicado: "to_regprocedure('public.get_automacoes_saude()') is not null",
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    // 20261130095000 fecha a superficie anon de funcoes de forma permanente. A varredura por
    // catalogo pega get_automacoes_saude, criada depois das revogacoes de 24/11, e o event
    // trigger impede que a proxima funcao criada em `public` nasca executavel pela chave
    // publica. Sem o event trigger a prova de ANON_SEM_EXECUTE volta a reprovar na proxima
    // funcao criada.
    arquivo: "20261130095000_SEC_anon_autoprotecao_funcoes.sql",
    nome: "sec_anon_autoprotecao_funcoes",
    aplicado:
      ANON_SEM_EXECUTE +
      " and exists (select 1 from pg_event_trigger " +
      "where evtname = 'fechar_execute_anon_funcao_nova')",
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    // 20261130090000 cria `feature_flags`: a tabela que src/lib/featureFlags.ts lia desde
    // sempre e que nunca existiu (HTTP 404 PGRST205 medido em producao em 26/11/2026).
    arquivo: "20261130090000_FLAGS_feature_flags.sql",
    nome: "feature_flags",
    aplicado:
      "to_regclass('public.feature_flags') is not null and " +
      "coalesce((select relrowsecurity from pg_class where oid = to_regclass('public.feature_flags')), false) " +
      "and (select count(*) from pg_policies where schemaname = 'public' and tablename = 'feature_flags') = 4",
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },  {
    // 20261130096000 cria o indice de suporte da FK feature_flags.updated_by. Sem ele a prova
    // global de `indices_fk` (nenhuma FK de public sem indice de suporte) reprova: a lista da
    // 20261126150000 e fechada e nao cobria a FK da tabela nova.
    arquivo: "20261130096000_PERF_feature_flags_indice_fk.sql",
    nome: "feature_flags_indice_fk",
    aplicado: FKS_COM_INDICE,
    dependencias: [],
  },
  {
    // 20261130100000 libera SELECT em produtos_sync_estado para a tela de integracoes: a tabela
    // nasceu com RLS e nenhuma policy, entao a edge escrevia o cursor e ninguem lia.
    arquivo: "20261130100000_UI_produtos_sync_estado_leitura.sql",
    nome: "produtos_sync_estado_leitura",
    aplicado:
      "has_table_privilege('authenticated', 'public.produtos_sync_estado', 'SELECT') " +
      "and not has_table_privilege('anon', 'public.produtos_sync_estado', 'SELECT') " +
      "and exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'produtos_sync_estado' and cmd = 'SELECT')",
    dependencias: [
      ["public.produtos_sync_estado", "to_regclass('public.produtos_sync_estado') is not null"],
    ],
  },
  {
    // 20261130110000 garante a linha unica de `inventario_config` e o INSERT do admin.
    // A aba Configuracoes do inventario exibia constantes e nao gravava nada; a tabela estava
    // vazia em producao, entao o UPDATE autorizado atingia 0 linhas em silencio.
    arquivo: "20261130110000_UI_inventario_config_edicao.sql",
    nome: "inventario_config",
    aplicado:
      "to_regclass('public.inventario_config') is not null and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'inventario_config' " +
      "and policyname = 'Admins can insert config')",
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    // 20261130120000 popula as 8 regras de `alertas_config`: a tela Alertas > Configuracoes
    // exibia "nenhuma configuracao encontrada" e nao tinha o que ligar/desligar por tipo.
    arquivo: "20261130120000_UI_alertas_config_edicao.sql",
    nome: "alertas_config",
    aplicado:
      "to_regclass('public.alertas_config') is not null " +
      "and (select count(*) from public.alertas_config) = 8",
    dependencias: [],
  },
  {
    // 20261130130000 da regra de negocio ao setor de conserto: a tela de retrabalho da triagem
    // e a pagina /setor-conserto gravam em `recuperacao_materiais` e `setores_checkpoint`, que
    // estavam sem GRANT de tabela e sem nenhuma CHECK (recuperar mais do que entrou era aceito).
    arquivo: "20261130130000_UI_setor_conserto.sql",
    nome: "setor_conserto",
    aplicado:
      "has_table_privilege('authenticated', 'public.recuperacao_materiais', 'UPDATE') " +
      "and has_table_privilege('authenticated', 'public.setores_checkpoint', 'INSERT') " +
      "and exists (select 1 from pg_constraint where conname = 'recuperacao_nao_excede_original') " +
      "and exists (select 1 from pg_constraint where conname = 'recuperacao_status_valido')",
    dependencias: [
      ["public.recuperacao_materiais", "to_regclass('public.recuperacao_materiais') is not null"],
      ["public.setores_checkpoint", "to_regclass('public.setores_checkpoint') is not null"],
    ],
  },
  {
    // As edges de pagamento (boleto/pix/payment/invoice/nfe) gravavam em `boletos`,
    // `pix_payments`, `payments`, `invoices` e `nfe` — nenhuma existe (todas 404 em
    // producao). Sem esta tabela as cinco respondiam 2xx sem registrar nada.
    arquivo: "20261130140000_UI_pagamentos_registro.sql",
    nome: "pagamentos_registro",
    aplicado: "to_regclass('public.pagamentos') is not null",
    dependencias: [],
  },
  {
    // Devolve EXECUTE de has_role/has_role_v2 a `authenticated` e tira de `anon`. A prova e
    // por pg_proc, nao por assinatura: has_role recebe o enum `app_role`, e
    // to_regprocedure('public.has_role(uuid,text)') daria falso negativo.
    arquivo: "20261202030000_SEC_restaura_execute_has_role.sql",
    nome: "restaura_execute_has_role",
    aplicado: HAS_ROLE_EXECUTE_CERTO,
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    // Remove as policies legadas que citam a tabela `roles` (que nunca existiu aqui) e fecha a
    // leitura anonima de feature_flags. Em producao a policy legada nunca chegou a ser criada
    // (pg_policies: zero permissiva de anon/public em 02/12/2026), entao a prova ja passa e o
    // arquivo e inocuo la; a entrada existe para cobrir a CORTE_COBERTURA e o dia em que alguem
    // aplicar o repo num banco novo.
    arquivo: "20261202031000_SEC_policies_legadas_tabela_roles.sql",
    nome: "policies_legadas_roles",
    aplicado: POLICIES_LEGADAS_FORA,
    dependencias: [],
  },
  {
    // Fecha as permissivas que alcancam anon/public, troca as negacoes de login_attempts para
    // RESTRICTIVE (permissiva com `using false` nao nega nada, porque permissiva combina com OR)
    // e revoga GRANT morto de `anon`.
    arquivo: "20261202032000_SEC_fecha_policies_de_anon_e_denies_restritivos.sql",
    nome: "fecha_anon_e_denies_restritivos",
    aplicado: ANON_E_DENIES_FECHADOS,
    dependencias: [],
  },
  {
    // Entrou na main pela PR #513 SEM entrada aqui, o que fazia o proprio script abortar em
    // `migration sem entrada em PENDENCIAS` e travava a aplicacao de DDL inteira. A migration so
    // faz CREATE OR REPLACE de transferir_estoque trocando a chave do ON CONFLICT, entao
    // `to_regprocedure is not null` passaria antes de aplicar: a prova e o corpo vigente NAO
    // conter mais a chave de 2 colunas que da 42P10. A prova continua verdadeira depois de
    // 20261202133000 (que reescreve a mesma funcao sem ON CONFLICT nenhum), de proposito -- prova
    // amarrada ao texto novo viraria pendente para sempre no dia em que a 133000 entrasse.
    arquivo: "20261202040000_WMS_transferir_estoque_chave_upsert.sql",
    nome: "transferir_estoque_chave_upsert",
    aplicado:
      TRANSFERIR_ESTOQUE_REGPROC + " is not null and " +
      "coalesce(pg_get_functiondef(" + TRANSFERIR_ESTOQUE_REGPROC + "), '') " +
      "not ilike '%on conflict (produto_id, posicao_id)%'",
    dependencias: [
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
    ],
  },
  {
    // `pagamentos` nasceu depois de 20261126180000 e de 20261127090000 e herdou do ALTER DEFAULT
    // PRIVILEGES do projeto o GRANT de escrita para `anon` -- o que fazia as DUAS aparecerem como
    // PENDENTE sem nunca terem deixado de ser aplicadas. Esta migration revoga em loop, fecha a
    // leitura cruzada entre tenants da tabela e corta o default do schema.
    arquivo: "20261202120000_SEC_pagamentos_anon_e_tenant.sql",
    nome: "pagamentos_anon_e_tenant",
    aplicado: PAGAMENTOS_FECHADO,
    dependencias: [
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    // Acrescenta a guarda de tenant/filial ao corpo de move_stock; nao cria objeto nenhum.
    // A funcao existe desde 20260619152035, entao `to_regprocedure is not null` passaria antes de
    // aplicar: a prova e o corpo vigente carregar os dois RAISE que so existem depois dela.
    arquivo: "20261202130000_SEC_move_stock_guarda_tenant_filial.sql",
    nome: "move_stock_guarda_tenant_filial",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.move_stock(uuid,uuid,uuid,numeric,uuid,text,text)')), '') " +
      "ilike '%Lote de outro tenant%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.move_stock(uuid,uuid,uuid,numeric,uuid,text,text)')), '') " +
      "ilike '%Origem e destino em filiais diferentes%'",
    dependencias: [
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
      [
        "lotes.tenant_id",
        "exists (select 1 from information_schema.columns where table_schema = 'public' " +
          "and table_name = 'lotes' and column_name = 'tenant_id')",
      ],
      [
        "posicoes_estoque.warehouse_id",
        "exists (select 1 from information_schema.columns where table_schema = 'public' " +
          "and table_name = 'posicoes_estoque' and column_name = 'warehouse_id')",
      ],
    ],
  },
  {
    // Cria confirmar_armazenamento, a RPC que a tela de Enderecamento Automatico passa a chamar no
    // lugar das duas escritas soltas. Prova: a assinatura exata existe, `authenticated` executa e
    // `anon` nao -- o REVOKE de anon e parte do estado final e e cobrado tambem por ANON_SEM_EXECUTE.
    arquivo: "20261202131000_WMS_confirmar_armazenamento.sql",
    nome: "confirmar_armazenamento",
    aplicado:
      "to_regprocedure('public.confirmar_armazenamento(uuid,uuid,numeric)') is not null and " +
      "has_function_privilege('authenticated', to_regprocedure('public.confirmar_armazenamento(uuid,uuid,numeric)'), 'EXECUTE') and " +
      "not has_function_privilege('anon', to_regprocedure('public.confirmar_armazenamento(uuid,uuid,numeric)'), 'EXECUTE')",
    dependencias: [
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.produtos", "to_regclass('public.produtos') is not null"],
      [
        "rastreamento_historico.posicao_id",
        "exists (select 1 from information_schema.columns where table_schema = 'public' " +
          "and table_name = 'rastreamento_historico' and column_name = 'posicao_id')",
      ],
      [
        "tipo_evento_rastreamento.armazenamento",
        "exists (select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid " +
          "join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'public' " +
          "and t.typname = 'tipo_evento_rastreamento' and e.enumlabel = 'armazenamento')",
      ],
    ],
  },
  {
    // Tira o DELETE do livro-razao (stock_movements/lot_movements). Nao cria objeto: a prova e
    // negativa (o GRANT de DELETE de `authenticated` saiu e as duas policies legadas FOR DELETE
    // nao existem mais) somada a positiva das duas RESTRICTIVE de negacao -- so o conjunto prova
    // que nao sobrou caminho de DELETE para quem tem JWT, mesmo se alguem recriar uma permissiva.
    arquivo: "20261202132000_SEC_livro_razao_append_only.sql",
    nome: "livro_razao_append_only",
    aplicado:
      "to_regclass('public.stock_movements') is not null and " +
      "to_regclass('public.lot_movements') is not null and " +
      "not has_table_privilege('authenticated', to_regclass('public.stock_movements'), 'DELETE') and " +
      "not has_table_privilege('authenticated', to_regclass('public.lot_movements'), 'DELETE') and " +
      "not exists (select 1 from pg_policies where schemaname = 'public' " +
      "and policyname in ('Authenticated delete stock_movements', 'Authenticated delete lot_movements')) and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'stock_movements' " +
      "and policyname = 'stock_movements_sem_delete' and permissive = 'RESTRICTIVE' and cmd = 'DELETE') and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'lot_movements' " +
      "and policyname = 'lot_movements_sem_delete' and permissive = 'RESTRICTIVE' and cmd = 'DELETE')",
    dependencias: [],
  },
  {
    // Reescreve transferir_estoque (chave do upsert, colunas inexistentes de stock_movements e o
    // lote fora do predicado da origem). A funcao ja existe, logo a prova e o corpo vigente: tem o
    // predicado por lote e NAO tem mais `location_id`, a coluna que estourava 42703 em toda chamada.
    arquivo: "20261202133000_WMS_transferir_estoque_upsert_e_colunas.sql",
    nome: "transferir_estoque_upsert_e_colunas",
    aplicado:
      "coalesce(pg_get_functiondef(" + TRANSFERIR_ESTOQUE_REGPROC + "), '') " +
      "ilike '%lote_id is not distinct from p_lote_id%' and " +
      "coalesce(pg_get_functiondef(" + TRANSFERIR_ESTOQUE_REGPROC + "), '') " +
      "not ilike '%location_id%'",
    dependencias: [
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
      [
        "stock_movements.from_location",
        "exists (select 1 from information_schema.columns where table_schema = 'public' " +
          "and table_name = 'stock_movements' and column_name = 'from_location')",
      ],
    ],
  },
  {
    // Fecha saldo negativo com 6 CHECK em lotes, estoque_posicao e inventario_contagens. Cada uma
    // entra NOT VALID e so depois VALIDATE, entao a prova exige `convalidated`: constraint parada
    // em NOT VALID aceitaria linha negativa nova e passaria num `exists` simples.
    arquivo: "20261202134000_WMS_integridade_saldo_nao_negativo.sql",
    nome: "integridade_saldo_nao_negativo",
    aplicado:
      "(select count(*) from pg_constraint where connamespace = 'public'::regnamespace " +
      "and contype = 'c' and convalidated and conname in (" +
      "'ck_lotes_qtd_atual_nao_negativa','ck_lotes_qtd_inicial_nao_negativa'," +
      "'ck_estoque_posicao_qtd_nao_negativa','ck_inv_contagens_qtd_sistema'," +
      "'ck_inv_contagens_qtd_contada','ck_inv_contagens_qtd_recontada')) = 6",
    dependencias: [
      ["public.lotes", "to_regclass('public.lotes') is not null"],
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
      ["public.inventario_contagens", "to_regclass('public.inventario_contagens') is not null"],
    ],
  },
  {
    // Carimba em CHECK o vocabulario de `ajustes_estoque`, que vivia so em comentario. Mesma regra
    // da entrada acima: `convalidated`, porque e o VALIDATE que prova que nenhuma linha existente
    // esta fora da lista -- e e esse fato que permite o casamento literal do trigger de 20261202136000.
    arquivo: "20261202135000_WMS_ajustes_estoque_vocabulario.sql",
    nome: "ajustes_estoque_vocabulario",
    aplicado:
      "(select count(*) from pg_constraint where connamespace = 'public'::regnamespace " +
      "and contype = 'c' and convalidated " +
      "and conname in ('ck_ajustes_status','ck_ajustes_motivo','ck_ajustes_qtd')) = 3",
    dependencias: [["public.ajustes_estoque", "to_regclass('public.ajustes_estoque') is not null"]],
  },
  {
    // aplicar_ajuste_estoque passa a somar o DELTA (NEW.diferenca) em vez de sobrescrever o saldo do
    // lote com valor absoluto, e ganha o ramo de estorno. A funcao de trigger ja existe, entao a
    // prova sao os dois ramos no corpo vigente: `+ NEW.diferenca` na aprovacao e `- NEW.diferenca` no
    // estorno. Exigir so um dos dois deixaria passar a versao antiga meio corrigida.
    arquivo: "20261202136000_WMS_aplicar_ajuste_estoque_delta.sql",
    nome: "aplicar_ajuste_estoque_delta",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.aplicar_ajuste_estoque()')), '') " +
      "ilike '%quantidade_atual + new.diferenca%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.aplicar_ajuste_estoque()')), '') " +
      "ilike '%quantidade_atual - new.diferenca%'",
    dependencias: [
      ["public.audit_log", "to_regclass('public.audit_log') is not null"],
      [
        "ajustes_estoque.diferenca",
        "exists (select 1 from information_schema.columns where table_schema = 'public' " +
          "and table_name = 'ajustes_estoque' and column_name = 'diferenca')",
      ],
    ],
  },
  {
    // Etapa 050: admin/supervisor de outro tenant deixa de ler profile alheio. A policy e
    // RESTRICTIVE porque PERMISSIVE combina por OR e seria inutil ao lado das 3 ja vigentes.
    arquivo: "20261202140000_SEC_profiles_tenant_isolation.sql",
    nome: "profiles_tenant_isolation",
    aplicado: PROFILES_ISOLADO_POR_TENANT,
    dependencias: [
      ["public.is_tenant_member(uuid,uuid)", "to_regprocedure('public.is_tenant_member(uuid,uuid)') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.tenant_members", "to_regclass('public.tenant_members') is not null"],
    ],
  },
  {
    // Etapa 071: `products` ficou fora da ARRAY de 72 tabelas da Fase 2 (20261122134000:54) e as 4
    // policies de 20260619150429:27-30 seguem abertas. Coluna + backfill + indice + RESTRICTIVE.
    // Vem ANTES de unique_por_tenant_en: o bloco de `products` de la depende desta coluna.
    arquivo: "20261202141000_WMS9_products_tenant_isolation.sql",
    nome: "products_tenant_isolation",
    aplicado: PRODUCTS_ISOLADO_POR_TENANT,
    // `public.products` saiu do schema: como dependencia ela so servia para abortar o apply
    // inteiro ("aplicar criaria objeto quebrado"), e nao ha objeto a criar nessa tabela.
    dependencias: [
      ["public.tenants", "to_regclass('public.tenants') is not null"],
      ["public.default_tenant_id()", "to_regprocedure('public.default_tenant_id()') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },
  {
    // Etapa 093: 20260520120000:78 da SELECT a todo autenticado (cpf_cnpj, email, telefone,
    // endereco) enquanto :79-87 exigem admin/supervisor para escrever. A policy nova reusa o
    // mesmo predicado das 3 de escrita.
    arquivo: "20261202142000_SEC_clientes_leitura_staff.sql",
    nome: "clientes_leitura_staff",
    aplicado: CLIENTES_LEITURA_STAFF,
    dependencias: [
      ["public.clientes", "to_regclass('public.clientes') is not null"],
      ["public.user_roles", "to_regclass('public.user_roles') is not null"],
    ],
  },
  {
    // 20240115000003:39-40 cria SELECT `USING (true)` SEM clausula `TO`, logo vale para PUBLIC --
    // e 20261126180000 revogou so o DML de anon (:21), nunca o SELECT. Com a chave publica do
    // bundle da para ler contagem, divergencia por produto e quem contou.
    arquivo: "20261202143000_SEC_inventory_counts_fecha_anon.sql",
    nome: "inventory_counts_fecha_anon",
    aplicado: INVENTORY_COUNTS_SEM_ANON,
    dependencias: [],
  },
  {
    // Etapa 111: 20260723151620:146 fixa `slug = 'default'` dentro do trigger de auth.users.
    // Agora le `raw_user_meta_data->>'tenant_slug'` casando so com tenant existente.
    arquivo: "20261202144000_WMS9_attach_user_tenant_parametrizado.sql",
    nome: "attach_user_tenant_parametrizado",
    aplicado: ATTACH_USER_LE_TENANT_SLUG,
    dependencias: [
      ["public.tenants", "to_regclass('public.tenants') is not null"],
      ["public.tenant_members", "to_regclass('public.tenant_members') is not null"],
    ],
  },
  {
    // Etapa 206: unicidade e avaliada ANTES da RLS, logo a RESTRICTIVE `tenant_isolation` nao
    // reescopa chave nenhuma -- o tenant B nao cadastra um SKU que o A usa, e a mensagem de chave
    // duplicada confirma a ele que o valor existe na base do concorrente.
    arquivo: "20261202145000_WMS9_unique_por_tenant_core.sql",
    nome: "unique_por_tenant_core",
    aplicado: UNIQUE_POR_TENANT_CORE,
    dependencias: [],
  },
  {
    // Etapa 219: mesma mecanica nas 4 tabelas em ingles. `products.tenant_id` nao entra em
    // `dependencias` de proposito: a coluna nasce na entrada products_tenant_isolation, aplicada
    // antes desta no mesmo laco. Como dependencia, travaria o run inteiro no primeiro apply.
    arquivo: "20261202146000_WMS9_unique_por_tenant_en.sql",
    nome: "unique_por_tenant_en",
    aplicado: UNIQUE_POR_TENANT_EN,
    // `unicaPorTenant()` ja ignora tabela que nao existe, entao `products` removida nao deixa a
    // entrada pendente; manter a dependencia, porem, abortava todo `MODO=aplicar`.
    dependencias: [],
  },
  {
    // Etapa 272: a RPC e SECURITY DEFINER (RLS nao vale dentro dela) e o corpo de
    // 20261122100000:80-108 nao tem NENHUM WHERE -- o comparativo de filiais soma todos os
    // tenants. Depois do apply, redeploy de edge nao e necessario: a RPC e chamada pelo front.
    arquivo: "20261202147000_SEC_multi_warehouse_dashboard_por_tenant.sql",
    nome: "multi_warehouse_dashboard_por_tenant",
    aplicado: DASHBOARD_FILIAL_POR_TENANT,
    dependencias: [
      ["public.has_role", EXISTE_HAS_ROLE],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.armazens", "to_regclass('public.armazens') is not null"],
    ],
  },
  {
    // Etapa 128, a de maior risco do conjunto: RESTRICTIVE errada esconde estoque de quem trabalha
    // com ele. Fica por ultimo na array porque o apply dela espera decisao do dono (filial e
    // fronteira de seguranca ou filtro de tela?) e o seletor de filial na UI.
    arquivo: "20261202148000_SEC_isolamento_por_filial.sql",
    nome: "isolamento_por_filial",
    aplicado: FILIAL_ISOLADA,
    dependencias: [
      ["public.armazens", "to_regclass('public.armazens') is not null"],
      ["public.profiles", "to_regclass('public.profiles') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    // 20261203090000 (etapas 009/016/017/035): troca de papel transacional. A tela Alterar
    // Cargo passou a chamar a RPC; sem esta entrada o DELETE/INSERT antigo continuaria e
    // nenhuma trilha de auditoria seria gravada.
    arquivo: "20261203090000_SEC_definir_papel_usuario_e_auditoria.sql",
    nome: "sec_definir_papel_usuario",
    aplicado:
      "to_regprocedure('public.definir_papel_usuario(uuid, public.app_role)') is not null " +
      "and exists (select 1 from pg_trigger where tgname = 'user_roles_auditoria')",
    dependencias: [
      ["public.user_roles", "to_regclass('public.user_roles') is not null"],
      ["public.audit_log", "to_regclass('public.audit_log') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
      ["enum app_role", "to_regtype('public.app_role') is not null"],
    ],
  },
  {
    // 20261203100000 (etapa 043): devolve ao operador o UPDATE da propria triagem em aberto.
    // Sem ela qualityService.update/finalize responde 42501 e o operador nao fecha a triagem.
    arquivo: "20261203100000_QUAL_operador_update_triagem.sql",
    nome: "qual_operador_update_triagem",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'eventos_triagem' and policyname = 'Operators can update own open triage' " +
      "and cmd = 'UPDATE')",
    dependencias: [["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"]],
  },
  {
    // 20261203101000 (etapa 048): o tenant nunca fica sem admin. Sem esta entrada um admin
    // pode se rebaixar e o tenant fica sem ninguem que gerencie papeis.
    arquivo: "20261203101000_SEC_user_roles_exige_admin.sql",
    nome: "sec_user_roles_exige_admin",
    aplicado: "exists (select 1 from pg_trigger where tgname = 'user_roles_exige_admin')",
    dependencias: [["public.user_roles", "to_regclass('public.user_roles') is not null"]],
  },
  {
    // 20261203102000 (etapa 049): devolve EXECUTE de log_audit_event a authenticated.
    // A funcao e SECURITY INVOKER e a policy de INSERT ja exige user_id = auth.uid().
    arquivo: "20261203102000_SEC_log_audit_event_authenticated.sql",
    nome: "sec_log_audit_event_authenticated",
    aplicado:
      "has_function_privilege('authenticated', " +
      "to_regprocedure('public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb)'), 'EXECUTE')",
    dependencias: [
      ["public.log_audit_event", "to_regprocedure('public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb)') is not null"],
    ],
  },
  {
    // 20261204090000 (etapa 253): o trigger aplica DELTA no saldo do lote, com estorno.
    // A prova e o corpo da funcao vigente: a versao antiga gravava saldo absoluto e nao tinha
    // caminho de volta, entao a existencia da funcao nao prova nada.
    arquivo: "20261204090000_ajuste_estoque_delta_e_estorno.sql",
    nome: "ajuste_estoque_delta_e_estorno",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.aplicar_ajuste_estoque()')), '') " +
      "ilike '%quantidade_atual + new.diferenca%'",
    dependencias: [
      ["public.ajustes_estoque", "to_regclass('public.ajustes_estoque') is not null"],
      ["public.lotes", "to_regclass('public.lotes') is not null"],
    ],
  },
  {
    // 20261204090100 (etapa 254): a FK lotes.produto_id deixa de apagar historico em cascata.
    // Sem ela apagar um produto apaga todos os lotes dele em silencio.
    arquivo: "20261204090100_lotes_produto_fk_restrict.sql",
    nome: "lotes_produto_fk_restrict",
    aplicado:
      "exists (select 1 from pg_constraint where conname = 'lotes_produto_id_fkey' " +
      "and conrelid = to_regclass('public.lotes') and confdeltype = 'r')",
    dependencias: [["public.lotes", "to_regclass('public.lotes') is not null"]],
  },
  {
    // 20261205120000 (F667): cron horario que chama a edge relatorios-agendados-enviar.
    // Prova: o job existe em cron.job com o nome que a migration cria.
    arquivo: "20261205120000_F667_relatorios-agendados-cron.sql",
    nome: "relatorios_agendados_cron",
    aplicado:
      "exists (select 1 from cron.job where jobname = 'relatorios-agendados-enviar-hourly')",
    dependencias: [],
  },
  {
    // 20261205130000 (V11): cria o bucket backups, sem o qual o backup-database falha no upload.
    arquivo: "20261205130000_V11_bucket_backups.sql",
    nome: "bucket_backups",
    aplicado: "exists (select 1 from storage.buckets where id = 'backups')",
    dependencias: [],
  },
  {
    // 20261205160000 (F470): login_logs, job_queue e feature_flags deixam de aceitar escrita forjada.
    // Prova: login_logs/job_queue sem policy de escrita para authenticated e sem grant de escrita;
    // feature_flags exige is_tenant_admin no lugar do role global.
    arquivo: "20261205160000_F470_escrita_forjada_login_logs_job_queue_flags.sql",
    nome: "escrita_forjada_login_logs_job_queue_flags",
    aplicado:
      "not exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename in ('login_logs','job_queue') and cmd in ('INSERT','UPDATE','DELETE','ALL') " +
      "and ('public' = any(roles) or 'authenticated' = any(roles) or 'anon' = any(roles))) " +
      "and not exists (select 1 from information_schema.role_table_grants where table_schema = 'public' " +
      "and table_name in ('login_logs','job_queue') and privilege_type in ('INSERT','UPDATE','DELETE') " +
      "and grantee in ('anon','authenticated')) " +
      "and exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'feature_flags' " +
      "and cmd = 'INSERT' and with_check like '%is_tenant_admin%')",
    dependencias: [
      ["public.login_logs", "to_regclass('public.login_logs') is not null"],
      ["public.job_queue", "to_regclass('public.job_queue') is not null"],
      ["public.feature_flags", "to_regclass('public.feature_flags') is not null"],
    ],
  },  {
    // 20261205140000 (F467): audit_log deixa de aceitar INSERT de usuario autenticado.
    // Este efeito foi REVERTIDO de proposito por 20261214043000_AUDIT_insert_autenticado.sql
    // (o navegador precisa gravar a propria auditoria, com `user_id = auth.uid()`). A prova antiga
    // exigia o estado intermediario e ficaria PENDENTE para sempre. Prova do estado final: nem
    // `public` nem `anon` podem inserir, e a policy de INSERT de `authenticated` amarra auth.uid().
    // (A entrada ficou sem `arquivo`/`nome` por engano numa edicao anterior.)
    arquivo: "20261205140000_F467_audit_log_insert_sem_public.sql",
    nome: "audit_log_insert_sem_public",
    aplicado:
      "not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'audit_log' " +
      "and cmd in ('INSERT','ALL') and ('public' = any(roles) or 'anon' = any(roles))) " +
      "and not exists (select 1 from information_schema.role_table_grants where table_schema = 'public' " +
      "and table_name = 'audit_log' and privilege_type = 'INSERT' and grantee in ('anon','public')) " +
      // Sem exigir que a policy exista: 20261229160000 (F693) derruba o INSERT de `authenticated`.
      "and not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'audit_log' " +
      "and cmd = 'INSERT' and permissive = 'PERMISSIVE' and 'authenticated' = any(roles) " +
      "and (coalesce(with_check, '') not ilike '%auth.uid()%' " +
      "or coalesce(with_check, '') not ilike '%user_id%'))",
    dependencias: [["public.audit_log", "to_regclass('public.audit_log') is not null"]],
  },
  {
    // 20261205150000 (F670): RPCs que faltavam para picking-cancel, picking-skip, wave-cancel,
    // return-order e receiving-inspect. Prova: as cinco funcoes existem em public.
    arquivo: "20261205150000_F670_rpcs_picking_onda_devolucao.sql",
    nome: "rpcs_picking_onda_devolucao",
    aplicado:
      "(select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname in ('pular_item_picking','cancelar_tarefa_picking'," +
      "'cancelar_onda_separacao','registrar_devolucao','inspecionar_recebimento')) = 5",
    dependencias: [
      ["public.tarefas", "to_regclass('public.tarefas') is not null"],
      ["public.trocas_devolucoes", "to_regclass('public.trocas_devolucoes') is not null"],
      ["public.lotes", "to_regclass('public.lotes') is not null"],
    ],
  },
  {
    // 20261205110000 (F469): effective_tenant_id nao cai mais em tenant default.
    // Prova: o corpo da funcao vigente nao menciona ''default''.
    arquivo: "20261205110000_SEC_effective_tenant_sem_fallback_F469.sql",
    nome: "effective_tenant_sem_fallback",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.effective_tenant_id()')), '') " +
      "not ilike '%''default''%'",
    dependencias: [["public.tenant_members", "to_regclass('public.tenant_members') is not null"]],
  },
  {
    // 20261205111000: handle_new_user passa a criar o vinculo em tenant_members.
    // Prova: o corpo cita tenant_members e nao sobra user_roles orfao.
    arquivo: "20261205111000_FIX_handle_new_user_tenant_id.sql",
    nome: "handle_new_user_com_tenant",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.handle_new_user()')), '') " +
      "ilike '%tenant_members%' and not exists (select 1 from public.user_roles where tenant_id is null)",
    dependencias: [["public.tenant_members", "to_regclass('public.tenant_members') is not null"]],
  },
  {
    // F029/F030/F031: receber uma troca/devolucao passa a bater a peca no estoque.
    // Prova: a coluna `estoque_reposto` nasce nesta migration, entao era falsa antes dela.
    // As tres funcoes criadas aqui (posicao_retorno_devolucao, ajustar_saldo_posicao,
    // mover_status_devolucao) sao da propria migration e nao entram como dependencia.
    arquivo: "20261206140000_F029_bater_troca_devolucao_no_estoque.sql",
    nome: "f029_bater_troca_devolucao",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'trocas_devolucoes' and column_name = 'estoque_reposto')",
    dependencias: [
      ["public.trocas_devolucoes", "to_regclass('public.trocas_devolucoes') is not null"],
      ["public.produtos", "to_regclass('public.produtos') is not null"],
      ["public.posicoes_estoque", "to_regclass('public.posicoes_estoque') is not null"],
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
      ["public.rastreamento_historico", "to_regclass('public.rastreamento_historico') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },
  {
    // SYNC mestres: espelho de fornecedores/clientes/transportadoras (Singu) e colaboradores (DP).
    // Prova: as 4 tabelas nascem nesta migration, entao eram falsas antes dela.
    // As policies e os indices tambem sao criados aqui -- nao entram como dependencia.
    arquivo: "20261206160000_SYNC_mestres_singu_dp.sql",
    nome: "sync_mestres_singu_dp",
    aplicado:
      "to_regclass('public.mestres_sync_estado') is not null " +
      "and to_regclass('public.cadastros_parceiros') is not null " +
      "and to_regclass('public.cadastros_contatos') is not null " +
      "and to_regclass('public.colaboradores_espelho') is not null",
    dependencias: [
      ["public.tenants", "to_regclass('public.tenants') is not null"],
      ["public.user_roles", "to_regclass('public.user_roles') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },

  {
    // RB-100: concluir_triagem passa a gravar as quantidades e os grupos de reprovacao numa
    // transacao so. A prova e a assinatura nova (10 parametros) + o corpo derivando
    // quantidade_conserto -- a assinatura de 8 parametros nao tem nenhum dos dois.
    arquivo: "20261206235000_RB100_triagem_quantidades_e_grupos.sql",
    nome: "rb100_triagem_quantidades_grupos",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure(" +
      "'public.concluir_triagem(uuid,integer,integer,integer,jsonb,boolean,text,text,jsonb,jsonb)')), '') " +
      "ilike '%quantidade_conserto%'",
    // triagem_reprovacoes nasce dentro desta propria migration (:73), entao nao pode ser
    // dependencia dela -- o guarda abortava o aplicar declarando a tabela faltando.
    dependencias: [["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"]],
  },
  // --- Cobertura retroativa (20261205..20261207) ------------------------------------------
  // O modo `ler` do run 48161525509 (08/12/2026) falhou listando 25 migrations sem entrada
  // aqui. O efeito real nao era so o job vermelho: `aplicar` so percorre PENDENCIAS, entao
  // esse DDL nunca chegaria em producao e a leitura ainda imprimiria "nada pendente".
  // Prova de cada item amarrada ao objeto que a migration cria/conserta, nao a existencia
  // do objeto antes dela (nada de prova que ja era verdadeira no dia anterior).
  {
    arquivo: "20261205170000_F471_delete_produtos_admin.sql",
    nome: "produtos_delete_admin_policy",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'produtos' " +
      "and policyname = 'produtos_delete_admin')",
    dependencias: [["public.produtos", "to_regclass('public.produtos') is not null"]],
  },
  {
    arquivo: "20261205171000_F466_baseline_ip_whitelist_login_logs_user_devices.sql",
    nome: "baseline_devices_login_ip",
    aplicado:
      "to_regclass('public.user_devices') is not null " +
      "and to_regclass('public.login_logs') is not null " +
      "and to_regclass('public.ip_whitelist') is not null",
    dependencias: [],
  },
  {
    arquivo: "20261205172000_F140_trocas_quantidade_positiva.sql",
    nome: "trocas_quantidade_positiva",
    aplicado:
      "exists (select 1 from pg_constraint where conname = 'trocas_devolucoes_quantidade_positiva' " +
      "and conrelid = to_regclass('public.trocas_devolucoes'))",
    dependencias: [["public.trocas_devolucoes", "to_regclass('public.trocas_devolucoes') is not null"]],
  },
  {
    arquivo: "20261205173000_F016_ajuste_estoque_por_posicao.sql",
    nome: "ajuste_estoque_por_posicao",
    // A versao vigente da funcao e' a da 20261204090000 (delta + estorno), que nao toca
    // estoque_posicao. Cobrar a mencao reprovaria para sempre a versao mais nova: o efeito
    // permanente que importa e' a funcao existir com search_path fixo e aplicar pelo delta.
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.aplicar_ajuste_estoque()')), '') " +
      "ilike '%NEW.diferenca%' " +
      "and coalesce(pg_get_functiondef(to_regprocedure('public.aplicar_ajuste_estoque()')), '') " +
      "ilike '%search_path%'",
    dependencias: [["public.ajustes_estoque", "to_regclass('public.ajustes_estoque') is not null"]],
  },
  {
    arquivo: "20261206090000_F343_dashboard_agregados.sql",
    nome: "dashboard_agregados",
    aplicado: "to_regprocedure('public.dashboard_agregados(integer,integer)') is not null",
    dependencias: [],
  },
  {
    arquivo: "20261206120000_F351_ondas_vinculo_e_fechamento.sql",
    nome: "rpcs_onda_vinculo_fechamento",
    aplicado:
      "(select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname in ('iniciar_onda_separacao'," +
      "'sincronizar_onda_separacao','concluir_tarefa_picking')) = 3",
    dependencias: [
      ["public.tarefas", "to_regclass('public.tarefas') is not null"],
      ["public.ondas_separacao", "to_regclass('public.ondas_separacao') is not null"],
    ],
  },
  {
    arquivo: "20261207120000_F467b_log_audit_event_security_definer.sql",
    nome: "log_audit_event_security_definer",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure(" +
      "'public.log_audit_event(text,text,text,text,jsonb,jsonb,jsonb)')), '') ilike '%security definer%'",
    dependencias: [["public.audit_log", "to_regclass('public.audit_log') is not null"]],
  },
  {
    arquivo: "20261207120000_V008_convite_editar_desativar_usuario.sql",
    nome: "convites_usuario_desativar",
    aplicado:
      "to_regclass('public.convites_usuario') is not null and exists (select 1 from " +
      "information_schema.columns where table_schema = 'public' and table_name = 'profiles' " +
      "and column_name = 'desativado_em')",
    dependencias: [["public.profiles", "to_regclass('public.profiles') is not null"]],
  },
  {
    arquivo: "20261207130000_F707_registrar_movimentacao_produto.sql",
    nome: "registrar_movimentacao_produto",
    aplicado:
      "to_regprocedure('public.registrar_movimentacao_produto(uuid,integer,text,text,uuid,uuid)') is not null",
    dependencias: [["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"]],
  },
  {
    arquivo: "20261207130000_V016_resetar_operacoes_wms.sql",
    nome: "resetar_operacoes_wms",
    aplicado: "to_regprocedure('public.resetar_operacoes_wms()') is not null",
    dependencias: [],
  },
  {
    arquivo: "20261207140000_F708_get_backend_health_sem_anon.sql",
    nome: "backend_health_sem_anon",
    aplicado:
      "not coalesce(has_function_privilege('anon', " +
      "to_regprocedure('public.get_backend_health()'), 'EXECUTE'), true)",
    dependencias: [],
  },
  {
    arquivo: "20261207150000_F709_aprovacao_movimentacao_aplica_estoque.sql",
    nome: "aprovacao_movimentacao_aplica_estoque",
    aplicado:
      "exists (select 1 from pg_trigger where tgname = 'trg_aplicar_aprovacao_movimentacao' " +
      "and tgrelid = to_regclass('public.aprovacoes_movimentacao'))",
    dependencias: [
      ["public.aprovacoes_movimentacao", "to_regclass('public.aprovacoes_movimentacao') is not null"],
    ],
  },
  {
    arquivo: "20261207160000_F711_isolamento_tenant_policies.sql",
    nome: "isolamento_tenant_policies",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and policyname = 'user_roles_tenant_isolation_select')",
    dependencias: [["public.user_roles", "to_regclass('public.user_roles') is not null"]],
  },
  {
    arquivo: "20261207170000_F712_cron_calculate_kpis.sql",
    nome: "cron_calculate_kpis_hourly",
    aplicado:
      "exists (select 1 from cron.job where jobname = 'calculate-kpis-hourly' and active)",
    dependencias: [],
  },
  {
    arquivo: "20261207180000_F713_cron_relatorios_x_cron_secret.sql",
    nome: "cron_relatorios_x_cron_secret",
    aplicado:
      "exists (select 1 from cron.job where jobname = 'relatorios-agendados-enviar-hourly' " +
      "and command like '%x-cron-secret%')",
    dependencias: [],
  },
  {
    arquivo: "20261207190000_F715_pedidos_compra.sql",
    nome: "pedidos_compra_colunas_e_suppliers",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'purchase_orders' and column_name = 'expected_delivery') " +
      "and exists (select 1 from pg_constraint where conname = 'purchase_orders_status_check' " +
      "and conrelid = to_regclass('public.purchase_orders'))",
    dependencias: [
      ["public.purchase_orders", "to_regclass('public.purchase_orders') is not null"],
      ["public.suppliers", "to_regclass('public.suppliers') is not null"],
    ],
  },
  {
    arquivo: "20261207200000_F716_saude_crons_resultado_http.sql",
    nome: "saude_crons_resultado_http",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.get_automacoes_saude()')), '') " +
      "ilike '%_http_response%'",
    dependencias: [],
  },
  {
    arquivo: "20261207210000_F717_versionamento_entity_versions_tenant.sql",
    nome: "entity_versions_tenant",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'entity_versions' and column_name = 'tenant_id')",
    dependencias: [
      ["public.entity_versions", "to_regclass('public.entity_versions') is not null"],
      ["public.tenants", "to_regclass('public.tenants') is not null"],
    ],
  },
  {
    arquivo: "20261207220000_F718_eventos_triagem_updated_at.sql",
    nome: "eventos_triagem_updated_at",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'eventos_triagem' and column_name = 'updated_at' and is_nullable = 'NO')",
    dependencias: [["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"]],
  },
  {
    arquivo: "20261207230000_F719_posicao_status_sincroniza_saldo.sql",
    nome: "posicao_status_sincroniza_saldo",
    aplicado:
      "exists (select 1 from pg_trigger where tgname = 'trg_sync_posicao_status_por_saldo' " +
      "and tgrelid = to_regclass('public.estoque_posicao'))",
    dependencias: [["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"]],
  },
  {
    arquivo: "20261207240000_F720_inspecao_rejeitada_marca_lote.sql",
    nome: "inspecao_rejeitada_marca_lote",
    aplicado:
      "exists (select 1 from pg_trigger where tgname = 'trg_inspecao_rejeitada_marca_lote' " +
      "and tgrelid = to_regclass('public.inspecoes_qualidade'))",
    dependencias: [
      ["public.inspecoes_qualidade", "to_regclass('public.inspecoes_qualidade') is not null"],
    ],
  },
  {
    arquivo: "20261207250000_F721_aceitar_contagem_ciclica.sql",
    nome: "aceitar_contagem_ciclica",
    aplicado: "to_regprocedure('public.aceitar_contagem_ciclica(uuid,text)') is not null",
    dependencias: [],
  },
  {
    arquivo: "20261207260000_F722_saved_filters_alinha_schema.sql",
    nome: "saved_filters_schema",
    aplicado:
      "exists (select 1 from pg_indexes where schemaname = 'public' " +
      "and indexname = 'uq_saved_filters_user_entity_name')",
    dependencias: [["public.saved_filters", "to_regclass('public.saved_filters') is not null"]],
  },
  {
    arquivo: "20261207270000_F723_realtime_publica_tabelas_operacionais.sql",
    nome: "realtime_tabelas_operacionais",
    aplicado:
      "(select count(*) from pg_publication_tables where pubname = 'supabase_realtime' " +
      "and schemaname = 'public' and tablename in ('lotes','eventos_triagem','tarefas'," +
      "'posicoes_estoque','estoque_posicao','alertas_historico','rastreamento_historico'," +
      "'eventos_picking','metricas_operacionais','romaneios','romaneio_itens')) = 11",
    dependencias: [],
  },
  {
    arquivo: "20261207280000_F724_eventos_triagem_quantidades_checklist.sql",
    nome: "eventos_triagem_quantidades_checklist",
    aplicado:
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'eventos_triagem' and column_name in ('quantidade_aprovada'," +
      "'quantidade_reprovada','quantidade_conserto','checklist','amostragem')) = 5 " +
      "and exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'lotes' and column_name = 'volumes_conferencia')",
    dependencias: [
      ["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"],
      ["public.lotes", "to_regclass('public.lotes') is not null"],
    ],
  },
  {
    // F725: codigos de recuperacao de MFA. As tres RPC SECURITY DEFINER sobre auth.mfa_factors.
    arquivo: "20261207290000_F725_mfa_codigos_backup.sql",
    nome: "f725_mfa_codigos_backup",
    aplicado:
      "(select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname in ('mfa_codigos_backup_contar'," +
      "'mfa_backup_codigos_gravar','mfa_backup_codigo_consumir')) = 3",
    dependencias: [],
  },
  {
    // SEC: authenticated perde TRUNCATE/REFERENCES/TRIGGER/MAINTAIN em public. TRUNCATE nao passa
    // por RLS, entao qualquer usuario logado podia zerar tabela. Prova: nenhuma tabela de public
    // concede esses quatro a authenticated (91 de 96 concediam antes desta migration).
    arquivo: "20261208090000_SEC_revoke_truncate_authenticated.sql",
    nome: "sec_revoke_truncate_authenticated",
    aplicado:
      "(select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace " +
      "where n.nspname = 'public' and c.relkind in ('r','p','f') and (" +
      "has_table_privilege('authenticated', c.oid, 'TRUNCATE') " +
      "or has_table_privilege('authenticated', c.oid, 'TRIGGER') " +
      "or has_table_privilege('authenticated', c.oid, 'REFERENCES') " +
      "or (current_setting('server_version_num')::int >= 170000 " +
      "and has_table_privilege('authenticated', c.oid, 'MAINTAIN')))) = 0",
    dependencias: [["public.produtos", "to_regclass('public.produtos') is not null"]],
  },
  {
    // Remove o cron mestres-sync-cadastros: a edge mestres-sync nao esta deployada (projeto no
    // teto de 100 funcoes do plano free), e o job gravava 404 em net._http_response a cada hora
    // desde que foi criado. Prova: o job nao existe mais. Reagendar e DEPLOY-01
    // (docs/pendencias/_ordem.md), depois do deploy da edge.
    arquivo: "20261209140000_CRON_desagenda_mestres_sync.sql",
    nome: "cron_desagenda_mestres_sync",
    // 20261221200000 reagenda o job com timeout de 120 s: esse estado tambem vale, senao esta
    // entrada desagendaria o cron de novo. So o job antigo, sem timeout, conta como pendente.
    aplicado:
      "not exists (select 1 from cron.job where jobname = 'mestres-sync-cadastros' " +
      "and command not like '%timeout_milliseconds := 120000%')",
    dependencias: [["pg_cron", "exists (select 1 from pg_extension where extname = 'pg_cron')"]],
  },
  {
    // RPCs de sessao (#815): listar e revogar sessoes reais de auth.sessions, SECURITY DEFINER,
    // so admin do tenant do chamador, anon sem EXECUTE. Prova: as duas funcoes existem com a
    // assinatura exata.
    arquivo: "20261209172800_SEC_sessoes_usuario_rpc.sql",
    nome: "sec_sessoes_usuario_rpc",
    aplicado:
      "to_regprocedure('public.sessoes_do_usuario(uuid,integer)') is not null and " +
      "to_regprocedure('public.revogar_sessoes_usuario(uuid,uuid)') is not null",
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    // PR #821: transferir_estoque ganha 6o parametro p_user_id (auth.uid() nao resolve sob
    // service_role). Prova: a assinatura de 6 argumentos existe.
    arquivo: "20261210001000_FIX_transferir_estoque_recebe_user_id.sql",
    nome: "transferir_estoque_recebe_user_id",
    aplicado:
      "to_regprocedure('public.transferir_estoque(uuid,uuid,uuid,integer,uuid,uuid)') is not null",
    dependencias: [
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
      ["public.stock_movements", "to_regclass('public.stock_movements') is not null"],
    ],
  },
  {
    // triagem_reprovacoes nasceu depois do endurecimento em bloco (20261127090000) e escapou dele:
    // tenant_id NOT NULL + predicado tenant_isolation sem "is null". Mesmas duas pernas de
    // PRODUCTS_ISOLADO_POR_TENANT (coluna sozinha nao isola, policy sozinha reprova a varredura
    // de TENANT_NOT_NULL se a coluna continuar nullable).
    arquivo: "20261210020000_SEC_triagem_reprovacoes_tenant_isolation_endurecer.sql",
    nome: "triagem_reprovacoes_tenant_isolation_endurecer",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'triagem_reprovacoes' and column_name = 'tenant_id' and is_nullable = 'NO') " +
      "and exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'triagem_reprovacoes' and policyname = 'tenant_isolation' " +
      "and qual not ilike '%is null%')",
    dependencias: [
      ["public.triagem_reprovacoes", "to_regclass('public.triagem_reprovacoes') is not null"],
    ],
  },
  {
    // aberto_por ganha DEFAULT auth.uid(); useTrocasDevolucoes.ts nunca envia esse campo, entao o
    // insert da tela passa a preenche-lo so com o DEFAULT do banco.
    arquivo: "20261210021000_FIX_trocas_devolucoes_aberto_por_default.sql",
    nome: "trocas_devolucoes_aberto_por_default",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'trocas_devolucoes' and column_name = 'aberto_por' " +
      "and column_default ilike '%auth.uid%')",
    dependencias: [
      ["public.trocas_devolucoes", "to_regclass('public.trocas_devolucoes') is not null"],
    ],
  },
  {
    // "Operators can insert and update own counts" (20260317222353) so cobria UPDATE, apesar do
    // nome -- useInventarioCiclico passou a fazer INSERT quando a posicao nao tinha contagem
    // previa (etapa 168) e um operador comum recebia erro de permissao. Prova: a policy de
    // INSERT existe com o predicado certo.
    arquivo: "20261210060000_SEC_inventario_contagens_insert_operador.sql",
    nome: "inventario_contagens_insert_operador",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'inventario_contagens' and policyname = 'Operators can insert own counts' " +
      "and cmd = 'INSERT' and with_check ilike '%contado_por%auth.uid%')",
    dependencias: [
      ["public.inventario_contagens", "to_regclass('public.inventario_contagens') is not null"],
    ],
  },
  {
    // E-028 do p190-f2: tabela de idempotencia/auditoria para webhooks. webhook-handler
    // (E-033) ja grava nela; carrier-webhooks/stripe-webhook ficam para outra sessao.
    arquivo: "20261210070000_SEC_webhook_events.sql",
    nome: "webhook_events",
    aplicado:
      "to_regclass('public.webhook_events') is not null " +
      "and exists (select 1 from pg_class c where c.oid = to_regclass('public.webhook_events') " +
      "and c.relrowsecurity) " +
      "and exists (select 1 from pg_indexes where schemaname = 'public' " +
      "and tablename = 'webhook_events' and indexname = 'webhook_events_source_external_id_key')",
    dependencias: [["public.has_role", EXISTE_HAS_ROLE]],
  },
  {
    // webhook_events (migration anterior) nasceu com o grant padrao do Supabase para
    // authenticated (TRUNCATE/TRIGGER/REFERENCES/MAINTAIN inclusos) -- a mesma falha que
    // 20261208090000 fechou para as 96 tabelas que existiam entao, reaberta por esta ser nova.
    // Fecha a tabela e o default de schema, para a PROXIMA tabela nao reabrir de novo.
    arquivo: "20261210080000_SEC_webhook_events_fecha_truncate.sql",
    nome: "webhook_events_fecha_truncate",
    aplicado:
      // A tabela em si: nenhum dos seis privilegios indevidos.
      "not exists (select 1 from pg_class c where c.oid = to_regclass('public.webhook_events') " +
      "and (has_table_privilege('authenticated', c.oid, 'TRUNCATE') " +
      "or has_table_privilege('authenticated', c.oid, 'TRIGGER') " +
      "or has_table_privilege('authenticated', c.oid, 'REFERENCES') " +
      "or has_table_privilege('authenticated', c.oid, 'INSERT') " +
      "or has_table_privilege('authenticated', c.oid, 'UPDATE') " +
      "or has_table_privilege('authenticated', c.oid, 'DELETE'))) " +
      // O default de `postgres` (quem toda migration usa para criar tabela -- so esse esta ao
      // alcance desta conexao; o de supabase_admin da' "permission denied" e fica fora, ver
      // comentario da migration).
      "and not exists (select 1 from pg_default_acl d " +
      "join pg_namespace n on n.oid = d.defaclnamespace " +
      "join pg_roles dono on dono.oid = d.defaclrole and dono.rolname = 'postgres' " +
      "where n.nspname = 'public' and d.defaclobjtype = 'r' " +
      "and exists (select 1 from aclexplode(d.defaclacl) a " +
      "join pg_roles r on r.oid = a.grantee and r.rolname = 'authenticated' " +
      "where a.privilege_type in ('TRUNCATE','TRIGGER','REFERENCES')))",
    dependencias: [["public.webhook_events", "to_regclass('public.webhook_events') is not null"]],
  },
  {
    // Etapa 156: reorder-check/stock-alert/alert-expiration rodam sob service_role (sem JWT) e
    // integration_logs.tenant_id era NOT NULL DEFAULT effective_tenant_id(), que sob service_role
    // sempre retorna NULL -- todo INSERT desses crons falhava com 23502 e era engolido por um
    // catch best-effort. Prova: a coluna aceita NULL.
    arquivo: "20261210090000_FIX_integration_logs_tenant_id_nullable.sql",
    nome: "integration_logs_tenant_id_nullable",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'integration_logs' and column_name = 'tenant_id' and is_nullable = 'YES')",
    dependencias: [
      ["public.integration_logs", "to_regclass('public.integration_logs') is not null"],
    ],
  },
  {
    // Etapa 171: `check_db_alert_thresholds` ganha o vigia dos 3 crons de alerta (26h sem
    // execucao bem-sucedida) e passa a informar tenant_id explicito nos INSERTs de
    // alertas_historico -- sem isso o cron `db-health-check` morria com 23502 exatamente
    // quando havia alerta a gravar. Prova: o corpo vigente tem o watchdog e o tenant resolvido.
    arquivo: "20261210190000_FIX_check_db_alert_thresholds_tenant_cron_e_watchdog_26h.sql",
    nome: "check_db_alert_thresholds_watchdog_26h",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure(" +
      "'public.check_db_alert_thresholds(integer,numeric)')), '') ilike '%cron_atrasado%' " +
      "and coalesce(pg_get_functiondef(to_regprocedure(" +
      "'public.check_db_alert_thresholds(integer,numeric)')), '') ilike '%v_tenant%'",
    dependencias: [
      ["public.alertas_historico", "to_regclass('public.alertas_historico') is not null"],
      [
        "public.default_tenant_id()",
        "to_regprocedure('public.default_tenant_id()') is not null",
      ],
    ],
  },
  {
    // DROP de 3 tabelas mortas (0 linhas, sem FK/view dependente, confirmado em produção antes
    // de escrever o arquivo). Prova negativa: nenhuma das 3 existe mais.
    arquivo: "20261210050000_CHORE_remove_tabelas_mortas.sql",
    nome: "remove_tabelas_mortas",
    aplicado:
      "to_regclass('public.pick_orders') is null and " +
      "to_regclass('public.putaway_orders') is null and " +
      "to_regclass('public.produtividade_operador') is null",
    dependencias: [],
  },
  {
    // QUAL: operador volta a LER a propria triagem (complemento da etapa 043). A
    // 20260315152726 removeu "Authenticated users can view triage events" e nenhuma policy de
    // SELECT para operador voltou no lugar; sem ela `concluir_triagem` responde "triagem nao
    // encontrada" para o proprio operador. Prova: a policy de SELECT existe.
    arquivo: "20261220130000_QUAL_operador_le_propria_triagem.sql",
    nome: "operador_le_propria_triagem",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'eventos_triagem' " +
      "and policyname = 'Operators can view own triage' and cmd = 'SELECT')",
    dependencias: [
      ["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"],
    ],
  },
  {
    // Barramento de eventos do kit promo-tarefas 0.15.4: 5 tabelas, a view de saude da fila e as
    // 7 funcoes `eventos_*`. Prova as tres coisas, porque o kit entrega as tres de uma vez.
    arquivo: "20261221090000_INTEG_promo_eventos.sql",
    nome: "promo_eventos",
    aplicado:
      "to_regclass('public.evento_destinos') is not null and " +
      "to_regclass('public.outbox') is not null and " +
      "to_regclass('public.outbox_entregas') is not null and " +
      "to_regclass('public.evento_inbox') is not null and " +
      "to_regclass('public.evento_publicacao_falha') is not null and " +
      "to_regclass('public.evento_fila_saude') is not null and " +
      "(select count(distinct p.proname) from pg_proc p " +
      "join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' " +
      "and p.proname in ('eventos_publicar','eventos_reservar_lote','eventos_finalizar'," +
      "'eventos_receber','eventos_reenfileirar','eventos_reprocessar_entrada'," +
      "'eventos_reenviar_janela')) = 7",
    dependencias: [],
  },
  {
    // `compra.emitida` do Supply vira lote previsto: 4 colunas de id em `lotes`, a tabela de erros
    // do receptor, o indice unico por item e o gatilho que processa `evento_inbox`.
    arquivo: "20261221100000_INTEG_lote_previsto_compra_emitida.sql",
    nome: "lote_previsto_compra_emitida",
    aplicado:
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'lotes' and column_name in ('supply_pedido_compra_id'," +
      "'champions_pedido_id','champions_item_id','singu_fornecedor_id')) = 4 and " +
      "to_regclass('public.evento_inbox_erros') is not null and " +
      "to_regclass('public.lotes_compra_item_produto_uidx') is not null and " +
      "exists (select 1 from pg_trigger " +
      "where tgname = 'trg_evento_inbox_processar' and not tgisinternal) and " +
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'lote_previsto_de_compra_emitida')",
    dependencias: [
      ["public.evento_inbox", "to_regclass('public.evento_inbox') is not null"],
      ["public.lotes", "to_regclass('public.lotes') is not null"],
      [
        "public.eventos_receber",
        "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
          "where n.nspname = 'public' and p.proname = 'eventos_receber')",
      ],
    ],
  },
  {
    // `concluir_triagem` passa a publicar `triagem.ok`. Prova que a funcao nova existe E que o
    // corpo vigente de `concluir_triagem` a chama: so a existencia das duas provaria nada, porque
    // `concluir_triagem` ja existia antes desta migration.
    arquivo: "20261221110000_INTEG_triagem_ok_publica.sql",
    nome: "triagem_ok_publica",
    aplicado:
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'publicar_triagem_ok') and " +
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'concluir_triagem' " +
      "and coalesce(pg_get_functiondef(p.oid), '') ilike '%publicar_triagem_ok%')",
    dependencias: [
      [
        "public.eventos_publicar",
        "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
          "where n.nspname = 'public' and p.proname = 'eventos_publicar')",
      ],
      [
        "public.concluir_triagem",
        "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
          "where n.nspname = 'public' and p.proname = 'concluir_triagem')",
      ],
    ],
  },

  // ---------------------------------------------------------------------------
  // Registro retroativo das 42 migrations de 12/12 a 20/12 que nunca entraram
  // neste array. Sem isso o modo `ler` acusa "migration sem entrada" e o
  // `aplicar` aborta antes de tocar em qualquer coisa -- foi o que travou as
  // migrations do barramento (2026122*) por dias. Cada prova olha o efeito
  // final no catalogo (objeto criado, policy criada, privilegio concedido,
  // restricao aplicada), nunca o ledger de migrations.
  // ---------------------------------------------------------------------------
  {
    // F028: import de NF-e passa a ser transacional e idempotente por chave de acesso.
    arquivo: "20261212091000_F028_import_nfe_transacional_207.sql",
    nome: "import_nfe_transacional",
    aplicado: "to_regprocedure('public.import_nfe(jsonb)') is not null",
    dependencias: [],
  },
  {
    // F226: instalou a funcao do Auth Hook e a policy que deixa o hook ler tenant_members.
    arquivo: "20261212092000_F226_auth_hook_tenant_claim_072.sql",
    nome: "auth_hook_tenant_claim",
    aplicado:
      "to_regprocedure('public.custom_access_token_hook(jsonb)') is not null and " +
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'tenant_members' and policyname = 'tenant_members_auth_hook_072')",
    dependencias: [
      ["public.tenant_members", "to_regclass('public.tenant_members') is not null"],
    ],
  },
  {
    // 077: remove a policy permissiva "Todos podem ver trocas" (leitura sem tenant).
    // Prova negativa: ela nao existe mais. As duas policies recriadas no arquivo
    // sao a versao correta e nao servem de prova.
    arquivo: "20261212170000_SEC_drop_policies_permissivas_trocas_077.sql",
    nome: "drop_policies_permissivas_trocas",
    aplicado:
      "not exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'trocas_devolucoes' and policyname = 'Todos podem ver trocas')",
    dependencias: [
      ["public.trocas_devolucoes", "to_regclass('public.trocas_devolucoes') is not null"],
    ],
  },
  {
    // 079: as 3 policies RESTRICTIVE de login_attempts (sem elas o "deny" nao nega nada).
    arquivo: "20261212171000_SEC_login_attempts_restrictive_079.sql",
    nome: "login_attempts_restrictive",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' " +
      "and tablename = 'login_attempts' and permissive = 'RESTRICTIVE' " +
      "and policyname in ('login_attempts_deny_insert', 'login_attempts_deny_update', " +
      "'login_attempts_deny_delete')) = 3",
    dependencias: [
      ["public.login_attempts", "to_regclass('public.login_attempts') is not null"],
    ],
  },
  {
    // 080: usuario autenticado volta a poder inserir o proprio registro de auditoria.
    arquivo: "20261212172000_SEC_audit_log_insert_authenticated_080.sql",
    nome: "audit_log_insert_authenticated",
    aplicado:
      // Producao chama a tabela de `audit_log`; `audit_logs` so existe no schema do repo, entao a
      // prova antiga nunca ficaria verdadeira e a entrada aparecia PENDENTE para sempre.
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'audit_log' " +
      "and policyname = 'Authenticated users can create own audit logs') " +
      `or ${AUDIT_LOG_INSERT_ANTIGO_SUPERADO}`,
    dependencias: [
      ["public.audit_log", "to_regclass('public.audit_log') is not null"],
    ],
  },
  {
    // Unico de alerta aberto por (produto, tipo): sem ele o cron duplica alerta em aberto.
    arquivo: "20261213230000_FIX_unique_alerta_aberto_produto_tipo.sql",
    nome: "unique_alerta_aberto_produto_tipo",
    aplicado:
      "to_regclass('public.uq_alertas_aberto_produto_tipo') is not null",
    dependencias: [
      ["public.stock_alerts", "to_regclass('public.stock_alerts') is not null"],
    ],
  },
  {
    // SEC090: leitura de integration_logs restrita a admin.
    arquivo: "20261214002000_SEC090_integration_logs_leitura_admin.sql",
    nome: "integration_logs_leitura_admin",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'integration_logs' and policyname = 'integration_logs_read_admin')",
    dependencias: [
      ["public.integration_logs", "to_regclass('public.integration_logs') is not null"],
    ],
  },
  {
    // INF216: CHECKs de quantidade (6 constraints) que impedem movimento negativo.
    arquivo: "20261214006000_INF216_integridade_qtd_movimento.sql",
    nome: "integridade_qtd_movimento",
    aplicado:
      "(select count(*) from pg_constraint where contype = 'c' and conname in (" +
      "'ck_order_items_quantidade_positiva', 'ck_order_items_atendida_ate_quantidade', " +
      "'ck_stock_movements_quantity_positiva', 'ck_receiving_items_quantidades_nao_negativas', " +
      "'ck_tarefas_quantidades_nao_negativas', " +
      "'ck_eventos_picking_quantidades_nao_negativas')) = 6",
    dependencias: [],
  },
  {
    // SEC267: as policies de gestao passam a checar papel por has_role (filtro de tenant).
    // A migration lista 4 tabelas, mas `audit_logs` so existe no schema do repo: em producao a
    // tabela e' `audit_log` e a policy equivalente (`View own or admin audit logs`) ja usa
    // has_role. Exigir a policy de `audit_logs` travaria a leitura para sempre, entao a prova
    // cobre as duas tabelas que a migration realmente reescreve aqui.
    arquivo: "20261214007000_SEC267_policies_papel_tenant_consciente.sql",
    nome: "policies_papel_tenant_consciente",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' " +
      "and qual ilike '%has_role%' and (" +
      "(tablename = 'colaboradores_espelho' and policyname = 'colaboradores_espelho_select_gestao') or " +
      "(tablename = 'orders' and policyname = 'Gestão para supervisores e admins'))) = 2",
    dependencias: [],
  },
  {
    // SEC262: anon perde INSERT/UPDATE/DELETE/TRUNCATE nas tabelas e nas futuras.
    // Prova negativa pelo estado de grant, nao pela existencia de objeto.
    arquivo: "20261214009000_SEC262_revoga_escrita_anon.sql",
    nome: "revoga_escrita_anon",
    aplicado:
      "not exists (select 1 from information_schema.role_table_grants " +
      "where table_schema = 'public' and grantee = 'anon' " +
      "and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'))",
    dependencias: [],
  },
  {
    // SEC: toda FK de produto_id para produtos em lotes/estoque_posicao/regras_ponto_pedido
    // vira ON DELETE RESTRICT (apagar produto nao pode orfanizar estoque).
    arquivo: "20261214018000_SEC_fk_produtos_restrict.sql",
    nome: "fk_produtos_restrict",
    aplicado:
      "(select count(distinct c.conrelid) from pg_constraint c " +
      "join pg_class cl on cl.oid = c.conrelid where c.contype = 'f' " +
      "and cl.relname in ('lotes', 'estoque_posicao', 'regras_ponto_pedido') " +
      "and c.confrelid = 'public.produtos'::regclass and c.confdeltype = 'r') = 3",
    dependencias: [
      ["public.produtos", "to_regclass('public.produtos') is not null"],
    ],
  },
  {
    // SEC270: as 3 policies de escrita de shipments por papel.
    arquivo: "20261214019000_SEC270_shipments_policies_por_papel.sql",
    nome: "shipments_policies_por_papel",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' " +
      "and tablename = 'shipments' and policyname in ('shipments_delete_admin', " +
      "'shipments_insert_tenant', 'shipments_update_tenant')) = 3",
    dependencias: [
      ["public.shipments", "to_regclass('public.shipments') is not null"],
    ],
  },
  {
    // SEC259: escrita de reorder_suggestions/stock_alerts restrita por papel.
    arquivo: "20261214020000_SEC259_papel_reorder_stock.sql",
    nome: "papel_reorder_stock",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' " +
      "and policyname in ('reorder_suggestions_escrita_por_papel', " +
      "'stock_alerts_escrita_por_papel')) = 2",
    dependencias: [],
  },
  {
    // SEC260: GRANT de escrita em suppliers/reorder_suggestions/stock_alerts para authenticated.
    arquivo: "20261214021000_SEC260_grant_reorder_stock.sql",
    nome: "grant_reorder_stock",
    aplicado:
      "has_table_privilege('authenticated', 'public.suppliers', 'INSERT') and " +
      "has_table_privilege('authenticated', 'public.reorder_suggestions', 'INSERT') and " +
      "has_table_privilege('authenticated', 'public.stock_alerts', 'INSERT')",
    dependencias: [],
  },
  {
    // WMS: coluna produtos.ativo (+ indice parcial e policy de delete para admin).
    arquivo: "20261214029000_WMS_produtos_ativo.sql",
    nome: "produtos_ativo",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'produtos' and column_name = 'ativo') and " +
      "to_regclass('public.idx_produtos_ativo') is not null and " +
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'produtos' and policyname = 'produtos_delete_admin')",
    dependencias: [
      ["public.produtos", "to_regclass('public.produtos') is not null"],
    ],
  },
  {
    // INTEG217: dominio de eventos_triagem.resultado passa a ter CHECK.
    arquivo: "20261214031000_INTEG217_eventos_triagem_resultado.sql",
    nome: "eventos_triagem_resultado_check",
    aplicado:
      "exists (select 1 from pg_constraint where contype = 'c' " +
      "and conname = 'ck_eventos_triagem_resultado')",
    dependencias: [
      ["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"],
    ],
  },
  {
    // INTEG234: um lote nao pode estar em dois romaneios ativos.
    arquivo: "20261214032000_INTEG234_romaneio_item_lote_exclusivo.sql",
    nome: "romaneio_item_lote_exclusivo",
    aplicado:
      "exists (select 1 from pg_trigger where tgname = 'trg_romaneio_item_lote_exclusivo')",
    dependencias: [
      ["public.romaneio_itens", "to_regclass('public.romaneio_itens') is not null"],
    ],
  },
  {
    // RLS263/264: UPDATE sem WITH CHECK virou erro silencioso; as 3 policies foram recriadas.
    // `recebimentos` e `triagens` nao existem em producao: a migration tem guarda de existencia e
    // PULA essas duas, logo exigir as policies delas deixaria esta entrada PENDENTE para sempre.
    // A prova exige a policy de trocas (a que sempre existe) e so cobra as outras se a tabela existir.
    arquivo: "20261214033000_RLS263_264_update_with_check.sql",
    nome: "update_with_check",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' " +
      "and policyname = 'Admins and supervisors can update trocas_devolucoes' " +
      "and with_check ilike '%has_role%') = 1 " +
      "and (to_regclass('public.recebimentos') is null or exists (" +
      "select 1 from pg_policies where schemaname = 'public' and tablename = 'recebimentos' " +
      "and policyname = 'Operadores podem atualizar recebimentos')) " +
      "and (to_regclass('public.triagens') is null or exists (" +
      "select 1 from pg_policies where schemaname = 'public' and tablename = 'triagens' " +
      "and policyname = 'Operadores podem atualizar triagens'))",
    dependencias: [],
  },
  {
    // SEC113: solicitante le o proprio pedido de ajuste.
    arquivo: "20261214040000_SEC113_solicitante_ve_ajuste.sql",
    nome: "solicitante_ve_ajuste",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and policyname = 'Solicitante ve o proprio ajuste')",
    dependencias: [],
  },
  {
    // AUDIT: indice por e-mail do autor para a tela de auditoria.
    arquivo: "20261214041000_AUDIT_log_colunas_identidade.sql",
    nome: "audit_log_colunas_identidade",
    aplicado: "to_regclass('public.idx_audit_log_user_email') is not null",
    dependencias: [
      ["public.audit_log", "to_regclass('public.audit_log') is not null"],
    ],
  },
  {
    // AUDIT: funcao de diff de linhas sensiveis.
    arquivo: "20261214042000_AUDIT_sensitive_row_change_colunas.sql",
    nome: "audit_sensitive_row_change",
    aplicado:
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'audit_sensitive_row_change')",
    dependencias: [],
  },
  {
    // AUDIT: usuario autenticado insere a propria auditoria.
    arquivo: "20261214043000_AUDIT_insert_autenticado.sql",
    nome: "audit_insert_autenticado",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and policyname = 'Usuario autenticado insere a propria auditoria') " +
      `or ${AUDIT_LOG_INSERT_ANTIGO_SUPERADO}`,
    dependencias: [],
  },
  {
    // ENUM: status_recebimento alinhado ao codigo (5 valores novos).
    arquivo: "20261214044000_ENUM_status_recebimento_alinhado.sql",
    nome: "status_recebimento_alinhado",
    aplicado:
      "(select count(*) from pg_enum e join pg_type t on t.oid = e.enumtypid " +
      "where t.typname = 'status_recebimento' and e.enumlabel in ('em_transito', " +
      "'recebido', 'em_conferencia', 'conferido', 'cancelado')) = 5",
    dependencias: [],
  },
  {
    // Colunas que o front/types ja usavam e nao existiam no banco.
    arquivo: "20261214045000_FIX_colunas_ausentes_types_vs_repo.sql",
    nome: "colunas_ausentes_types_vs_repo",
    aplicado:
      "(select count(*) from (values ('armazens', 'capacidade_total'), " +
      "('armazens', 'responsavel_id'), ('clientes', 'cpf_cnpj'), " +
      "('feature_flags', 'updated_by'), ('lotes', 'conferido_por'), " +
      "('lotes', 'data_conferencia'), ('lotes', 'observacoes_conferencia'), " +
      "('lotes', 'previsao_chegada'), ('lotes', 'quantidade_pedida'), " +
      "('lotes', 'status'), ('serial_numbers', 'numero_serial'), " +
      "('serial_numbers', 'posicao_id')) as v(t, c) " +
      "join information_schema.columns col on col.table_schema = 'public' " +
      "and col.table_name = v.t and col.column_name = v.c) = 12",
    dependencias: [],
  },
  {
    // WMS204/215: indices que sustentam o kanban e a produtividade do operador.
    arquivo: "20261214046000_WMS204_215_indices_kanban_produtividade.sql",
    nome: "indices_kanban_produtividade",
    aplicado:
      "to_regclass('public.idx_lotes_status_updated_at') is not null and " +
      "to_regclass('public.idx_lotes_updated_at') is not null and " +
      "to_regclass('public.idx_tarefas_operador_status_updated') is not null",
    dependencias: [],
  },
  {
    // FIX: documento sem codigo obrigatorio -- serial_numbers.codigo volta a aceitar NULL.
    // O defeito e' a coluna ser obrigatoria em tabela cujo app nunca envia esse campo. Em producao
    // `codigo` nem existe (a coluna real e' numero_serial), entao exigir a existencia dela deixaria
    // a entrada PENDENTE para sempre. A prova e' o estado correto: `codigo` nao e' NOT NULL.
    arquivo: "20261214047000_FIX_documento_sem_codigo_obrigatorio.sql",
    nome: "documento_sem_codigo_obrigatorio",
    aplicado:
      "not exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name in ('clientes', 'serial_numbers') and column_name = 'codigo' " +
      "and is_nullable = 'NO')",
    dependencias: [],
  },
  {
    // SEC266: cadastro dedup (clientes) e delete de serial por admin/supervisor.
    arquivo: "20261216120000_SEC266_policies_cadastro_dedup_has_role.sql",
    nome: "policies_cadastro_dedup_has_role",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' " +
      "and policyname in ('clientes_select_staff', 'serial_numbers_delete_admin_supervisor')) = 2",
    dependencias: [],
  },
  {
    // WMS242: reativar romaneio precisa revalidar os lotes ja gravados.
    arquivo: "20261216130000_WMS242_romaneio_ativacao_lote_unico.sql",
    nome: "romaneio_ativacao_lote_unico",
    aplicado:
      "exists (select 1 from pg_trigger where tgname = 'trg_valida_lotes_romaneio_ativacao')",
    dependencias: [
      ["public.romaneios", "to_regclass('public.romaneios') is not null"],
    ],
  },
  {
    // SEC174: transferir_estoque resolve o tenant pelas posicoes, nunca pelo chamador.
    // A funcao ja existia, entao a prova e o corpo vigente.
    arquivo: "20261216140000_SEC174_transferir_estoque_escopo_tenant.sql",
    nome: "transferir_estoque_escopo_tenant",
    aplicado:
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'transferir_estoque' " +
      "and p.prosrc ilike '%nunca do chamador%')",
    dependencias: [],
  },
  {
    // SEC174: move_stock aceita chamada service_role de edge (sem claim de tenant).
    arquivo: "20261216150000_SEC174_move_stock_service_role.sql",
    nome: "move_stock_service_role",
    aplicado:
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'move_stock' " +
      "and p.prosrc ilike '%Sem claim de tenant%')",
    dependencias: [],
  },
  {
    // SEC174: estoque_posicao e rastreamento passam a preencher tenant_id por trigger.
    arquivo: "20261216160000_SEC174_tenant_id_contexto_insercao.sql",
    nome: "tenant_id_contexto_insercao",
    aplicado:
      "exists (select 1 from pg_trigger where tgname = 'trg_estoque_posicao_fill_tenant') and " +
      "exists (select 1 from pg_trigger where tgname = 'trg_rastreamento_fill_tenant')",
    dependencias: [],
  },
  {
    // CONS: order_number deixa de ser unico global e passa a ser unico por tenant.
    arquivo: "20261216170000_CONS_purchase_order_number_por_tenant.sql",
    nome: "purchase_order_number_por_tenant",
    aplicado:
      "exists (select 1 from pg_constraint where conname = 'purchase_orders_tenant_order_number_key') and " +
      "not exists (select 1 from pg_constraint where conname = 'purchase_orders_order_number_key')",
    dependencias: [
      ["public.purchase_orders", "to_regclass('public.purchase_orders') is not null"],
    ],
  },
  {
    // FIX: reorder_suggestions.product_id ganha FK para produtos. Criada em CASCADE aqui e
    // endurecida para RESTRICT em 20261222130000 (apagar produto nao pode apagar sugestao em
    // silencio), entao a prova segue o estado final.
    arquivo: "20261216170100_FIX_reorder_suggestions_fk_produto.sql",
    nome: "reorder_suggestions_fk_produto",
    aplicado:
      "exists (select 1 from pg_constraint where contype = 'f' " +
      "and conname = 'reorder_suggestions_product_id_fkey' and confdeltype = 'r')",
    dependencias: [
      ["public.reorder_suggestions", "to_regclass('public.reorder_suggestions') is not null"],
    ],
  },
  {
    // FIX: FK de lote/item de recebimento para produtos vira ON DELETE SET NULL.
    arquivo: "20261216180000_FIX_fk_lotes_recebimento_produtos.sql",
    nome: "fk_lotes_recebimento_produtos",
    aplicado:
      "(select count(*) from pg_constraint where contype = 'f' and confdeltype = 'n' " +
      "and conname in ('inventory_lots_product_id_fkey', " +
      "'receiving_items_product_id_fkey')) = 2",
    dependencias: [],
  },
  {
    // FEAT: ids externos de marketplace/ERP em produtos (+ uniques).
    arquivo: "20261217090000_FEAT_produtos_ids_externos.sql",
    nome: "produtos_ids_externos",
    aplicado:
      "to_regclass('public.produtos_ml_item_id_uidx') is not null and " +
      "to_regclass('public.produtos_totvs_product_id_uidx') is not null and " +
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'produtos' and column_name in ('ml_item_id', 'totvs_product_id')) = 2",
    dependencias: [
      ["public.produtos", "to_regclass('public.produtos') is not null"],
    ],
  },
  {
    // FIX: get_reorder_point/get_min_stock_threshold passam a ler produtos com coalesce.
    // Ambas ja existiam: prova pelo corpo vigente.
    arquivo: "20261217100000_FIX_rpcs_estoque_e_arquivo_products.sql",
    nome: "rpcs_estoque",
    aplicado:
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'get_reorder_point' " +
      "and p.prosrc ilike '%coalesce(ponto_pedido%') and " +
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'get_min_stock_threshold' " +
      "and p.prosrc ilike '%coalesce(estoque_minimo%')",
    dependencias: [],
  },
  {
    // PERF: indice para o mapa de posicoes ordenado.
    arquivo: "20261217110000_PERF_posicoes_mapa_ordem.sql",
    nome: "posicoes_mapa_ordem",
    aplicado: "to_regclass('public.idx_posicoes_mapa_ordem') is not null",
    dependencias: [],
  },
  {
    // SEC262b: fecha o default ACL -- tabelas novas criadas por postgres nao podem nascer
    // gravaveis por anon.
    // O default ACL de `supabase_admin` fica de fora de proposito: a conexao das migrations e'
    // `postgres`, que nao e' membro de `supabase_admin`, entao `alter default privileges` da'
    // "permission denied" e esse dono so se corrige pelo painel (docs/qa/10-PENDENCIAS-BLOQUEADAS.md).
    // Exigir o ACL de supabase_admin limpo tornaria esta prova impossivel de satisfazer.
    arquivo: "20261218121000_SEC262b_anon_truncate_e_default_acl.sql",
    nome: "anon_truncate_e_default_acl",
    aplicado:
      "not exists (select 1 from information_schema.role_table_grants " +
      "where table_schema = 'public' and grantee = 'anon' " +
      "and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')) and " +
      "not exists (select 1 from pg_default_acl d join pg_namespace n on n.oid = d.defaclnamespace " +
      "join pg_roles dono on dono.oid = d.defaclrole and dono.rolname = 'postgres' " +
      "cross join lateral aclexplode(d.defaclacl) a join pg_roles r on r.oid = a.grantee " +
      "where n.nspname = 'public' and d.defaclobjtype = 'r' and r.rolname = 'anon' " +
      "and a.privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'))",
    dependencias: [],
  },
  {
    // SEC: isolamento por tenant nas tabelas de cadastros mestres.
    arquivo: "20261218133000_SEC_cadastros_mestres_tenant_isolation.sql",
    nome: "cadastros_mestres_tenant_isolation",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' " +
      "and policyname = 'tenant_isolation' " +
      "and tablename in ('cadastros_contatos', 'cadastros_parceiros')) = 2",
    dependencias: [],
  },
  {
    // INF baseline: webhook_events existia fora das migrations; entra no repo com
    // tabela, unico de source+external_id, indice e policy de leitura para admin.
    arquivo: "20261219091000_INF_baseline_webhook_events_mapa_ordem_e_ledger.sql",
    nome: "baseline_webhook_events",
    aplicado:
      "to_regclass('public.webhook_events') is not null and " +
      "to_regclass('public.idx_webhook_events_source_created') is not null and " +
      "exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'webhook_events' and policyname = 'webhook_events_leitura_admin')",
    dependencias: [],
  },
  {
    // PERF: repete o indice do mapa (idempotente) e garante a FK RESTRICT de produtos.
    arquivo: "20261219130000_PERF_idx_posicoes_mapa_ordem_e_fk_produtos_restrict.sql",
    nome: "idx_posicoes_mapa_ordem_e_fk_restrict",
    aplicado:
      "to_regclass('public.posicoes_estoque') is not null and exists (select 1 from pg_indexes " +
      "where schemaname = 'public' and tablename = 'posicoes_estoque' " +
      "and indexname = 'idx_posicoes_mapa_ordem') and " +
      "(select count(distinct c.conrelid) from pg_constraint c " +
      "join pg_class cl on cl.oid = c.conrelid where c.contype = 'f' " +
      "and cl.relname in ('lotes', 'estoque_posicao', 'regras_ponto_pedido') " +
      "and c.confrelid = 'public.produtos'::regclass and c.confdeltype = 'r') = 3",
    dependencias: [
      ["public.produtos", "to_regclass('public.produtos') is not null"],
    ],
  },
  {
    // INF: registra no ledger as 3 migrations de 16/12 que foram aplicadas fora dele.
    // Em replay (sem supabase_migrations) o proprio arquivo e no-op, e a prova
    // tambem e falsa -- o CASE evita erro de tabela ausente.
    arquivo: "20261220120000_INF_ledger_versoes_aplicadas_1617_1618.sql",
    nome: "ledger_versoes_1617_1618",
    aplicado:
      "case when to_regclass('supabase_migrations.schema_migrations') is null then false " +
      "else (select count(*) from supabase_migrations.schema_migrations " +
      "where version in ('20261216170000', '20261216170100', '20261216180000')) = 3 end",
    dependencias: [],
  },
  {
    arquivo: "20261221120000_SEC_shipments_select_por_tenant.sql",
    nome: "shipments_select_por_tenant",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'shipments' " +
      "and policyname = 'shipments_select_tenant') " +
      "and not exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'shipments' and policyname = 'shipments_select_authenticated')",
    dependencias: [
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },
  {
    arquivo: "20261221130000_SEC_fecha_anon_nas_tabelas_de_leitura.sql",
    nome: "anon_sem_select_leitura",
    // Prova negativa: anon nao pode ler nenhuma das 6 tabelas citadas. O grant de public
    // foi revogado; a ACL default de tabela nao da nada a PUBLIC, por isso relacl nulo
    // conta como fechado.
    aplicado:
      "not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace " +
      "cross join lateral aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) a " +
      "join pg_roles r on r.oid = a.grantee where n.nspname = 'public' " +
      "and c.relname in ('clientes','suppliers','reorder_suggestions','stock_alerts','shipments','trocas_devolucoes') " +
      "and r.rolname = 'anon' and a.privilege_type = 'SELECT')",
    dependencias: [],
  },
  {
    arquivo: "20261221140000_CONS_romaneio_itens_lote_unico.sql",
    nome: "romaneio_itens_lote_unico",
    aplicado: "to_regclass('public.romaneio_itens_romaneio_lote_uidx') is not null",
    dependencias: [
      ["public.romaneio_itens", "to_regclass('public.romaneio_itens') is not null"],
    ],
  },
  {
    arquivo: "20261221150000_DATA_order_items_atendida_clamp.sql",
    nome: "order_items_atendida_clamp",
    // A constraint existia desde o baseline; o que esta migration entrega e a validacao.
    aplicado:
      "exists (select 1 from pg_constraint where conname = 'ck_order_items_atendida_ate_quantidade' " +
      "and conrelid = to_regclass('public.order_items') and convalidated)",
    dependencias: [
      ["public.order_items", "to_regclass('public.order_items') is not null"],
    ],
  },
  {
    arquivo: "20261221170000_CRON_alert_monitor_diario.sql",
    nome: "cron_alert_monitor_diario",
    aplicado: "exists (select 1 from cron.job where jobname = 'alert-monitor-daily')",
    dependencias: [],
  },
  {
    arquivo: "20261221180000_CRON_db_alert_monitor_5min.sql",
    nome: "cron_db_alert_monitor_5min",
    aplicado: "exists (select 1 from cron.job where jobname = 'db-alert-monitor-5min')",
    dependencias: [],
  },
  {
    arquivo: "20261221190000_CRON_cleanup_old_data_diario.sql",
    nome: "cron_cleanup_old_data_diario",
    aplicado: "exists (select 1 from cron.job where jobname = 'cleanup-old-data-daily')",
    dependencias: [],
  },
  {
    // O job antigo existia sem timeout: a prova e o comando vigente, nao o nome do job.
    arquivo: "20261221200000_CRON_reagenda_mestres_sync.sql",
    nome: "cron_reagenda_mestres_sync",
    aplicado:
      "exists (select 1 from cron.job where jobname = 'mestres-sync-cadastros' " +
      "and command like '%timeout_milliseconds := 120000%')",
    dependencias: [
      ["vault.secrets.cron_secret", "exists (select 1 from vault.secrets where name = 'cron_secret')"],
      ["vault.secrets.service_role_key", "exists (select 1 from vault.secrets where name = 'service_role_key')"],
      ["public.mestres_sync_estado", "to_regclass('public.mestres_sync_estado') is not null"],
    ],
  },
  {
    arquivo: "20261222100000_CRON_push_subscriptions_e_canal_push.sql",
    nome: "push_subscriptions",
    aplicado:
      "to_regclass('public.push_subscriptions_user_ativo_idx') is not null and " +
      "(select count(*) from pg_policies where schemaname = 'public' and tablename = 'push_subscriptions' " +
      "and policyname in ('push_subscriptions_select_proprias','push_subscriptions_insert_proprias'," +
      "'push_subscriptions_update_proprias','push_subscriptions_delete_proprias')) = 4",
    dependencias: [
      ["public.current_tenant_id()", "to_regprocedure('public.current_tenant_id()') is not null"],
      ["public.is_tenant_admin(uuid,uuid)", "to_regprocedure('public.is_tenant_admin(uuid,uuid)') is not null"],
      ["public.update_updated_at_column()", "to_regprocedure('public.update_updated_at_column()') is not null"],
    ],
  },
  {
    arquivo: "20261222100000_SEC_webhook_events_retomada.sql",
    nome: "webhook_events_retomada",
    // A migration e aditiva: a tabela ja existia; o que ela acrescenta sao as colunas de estado.
    aplicado:
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'webhook_events' and column_name in ('status','tentativas','recebido_em','processado_em')) = 4",
    dependencias: [],
  },
  {
    arquivo: "20261222130000_FIX_fks_produtos_sem_cascade.sql",
    nome: "fks_produtos_restrict",
    aplicado:
      "(select count(*) from pg_constraint where conname in " +
      "('reorder_suggestions_product_id_fkey','serial_numbers_produto_id_fkey') " +
      "and confrelid = to_regclass('public.produtos') and confdeltype = 'r') = 2",
    dependencias: [
      ["public.produtos", "to_regclass('public.produtos') is not null"],
    ],
  },
  {
    arquivo: "20261222131000_SEC_trocas_insert_exige_papel.sql",
    nome: "trocas_insert_exige_papel",
    // A migration reescreve o WITH CHECK da policy que ja existia: a prova e o papel exigido,
    // nao a existencia da policy (que era verdadeira antes).
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'trocas_devolucoes' " +
      "and policyname = 'Operadores podem inserir trocas' and with_check like '%has_role%')",
    dependencias: [
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20261223090000_RLS_push_subscriptions_isolamento_tenant.sql",
    nome: "push_subscriptions_tenant",
    aplicado:
      "to_regclass('public.idx_push_subscriptions_tenant_id') is not null and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'push_subscriptions' " +
      "and policyname = 'tenant_isolation' and permissive = 'RESTRICTIVE')",
    dependencias: [
      ["public.push_subscriptions", "to_regclass('public.push_subscriptions') is not null"],
      ["public.tenants", "to_regclass('public.tenants') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },
  {
    arquivo: "20261223100000_F081_credenciais_integracao.sql",
    nome: "credenciais_integracao",
    aplicado:
      "to_regclass('public.integration_configuracoes') is not null and " +
      "to_regprocedure('public.integration_credencial_salvar(uuid,text)') is not null and " +
      "to_regprocedure('public.integration_credencial_ler(uuid)') is not null and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'integration_credenciais' " +
      "and policyname = 'integration_credenciais_sem_acesso_de_usuario' and permissive = 'RESTRICTIVE')",
    dependencias: [
      ["public.default_tenant_id()", "to_regprocedure('public.default_tenant_id()') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20261223120000_SEC_user_roles_escrita_admin_do_tenant.sql",
    nome: "user_roles_admin_do_tenant",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' and tablename = 'user_roles' " +
      "and policyname in ('user_roles_insert_admin_do_tenant','user_roles_update_admin_do_tenant'," +
      "'user_roles_delete_admin_do_tenant')) = 3",
    dependencias: [
      ["public.user_roles", "to_regclass('public.user_roles') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20261223121000_SEC_integration_logs_leitura_so_admin.sql",
    nome: "integration_logs_leitura_so_admin",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' and tablename = 'integration_logs' " +
      "and policyname in ('integration_logs_escrita_do_tenant','integration_logs_update_do_tenant'," +
      "'integration_logs_delete_do_tenant')) = 3 " +
      "and not exists (select 1 from pg_policies where schemaname = 'public' " +
      "and tablename = 'integration_logs' and policyname = 'tenant_isolation')",
    dependencias: [
      ["public.integration_logs", "to_regclass('public.integration_logs') is not null"],
    ],
  },
  {
    arquivo: "20261223190000_SEC_audit_log_tenant_e_insert.sql",
    nome: "audit_log_tenant_e_insert",
    // Prova pelo efeito, nao pelo nome da policy de INSERT: a PR #1398 remove essa policy e a
    // migration nao pode voltar a parecer pendente depois dela.
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'audit_log' " +
      "and policyname = 'audit_log_tenant_restritivo' and permissive = 'RESTRICTIVE') " +
      "and not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'audit_log' " +
      "and cmd in ('INSERT', 'ALL') and permissive = 'PERMISSIVE' and 'authenticated' = any(roles) " +
      "and coalesce(with_check, '') !~* 'ip_address is null')",
    dependencias: [
      ["public.audit_log", "to_regclass('public.audit_log') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },
  {
    arquivo: "20261223122000_SEC_um_unico_trigger_de_cadastro.sql",
    nome: "um_unico_trigger_cadastro",
    aplicado:
      "not exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid " +
      "join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'auth' " +
      "and c.relname = 'users' and t.tgname = 'trg_attach_user_default_tenant') " +
      "and to_regprocedure('public.attach_user_to_default_tenant()') is null " +
      "and exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid " +
      "join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'auth' " +
      "and c.relname = 'users' and t.tgname = 'on_auth_user_created')",
    dependencias: [
      ["auth.users", "to_regclass('auth.users') is not null"],
    ],
  },
  {
    arquivo: "20261224120000_FEAT_triagem_tempo_segundos.sql",
    nome: "triagem_tempo_segundos",
    aplicado: "to_regprocedure('public.registrar_tempo_triagem(uuid,integer)') is not null",
    dependencias: [
      ["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"],
    ],
  },
  {
    arquivo: "20261224130000_SEC_revoga_select_anon_public.sql",
    nome: "revoga_select_anon_public",
    // Estado final, nao o do arquivo: nenhuma tabela/visao de public legivel por anon.
    aplicado:
      "not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace " +
      "cross join lateral aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) a " +
      "join pg_roles r on r.oid = a.grantee where n.nspname = 'public' " +
      "and c.relkind in ('r','v','m','p','f') and r.rolname = 'anon' and a.privilege_type = 'SELECT')",
    dependencias: [],
  },
  {
    arquivo: "20261224140000_SEC_filial_isolation_locations.sql",
    nome: "filial_isolation_locations",
    // Criou a policy sem AS RESTRICTIVE; a 20261225180000 recria restritiva. Prova o estado final.
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'locations' " +
      "and policyname = 'filial_isolation' and permissive = 'RESTRICTIVE')",
    dependencias: [
      ["public.user_warehouse_id()", "to_regprocedure('public.user_warehouse_id()') is not null"],
    ],
  },
  {
    arquivo: "20261225180000_SEC_filial_isolation_restrictiva.sql",
    nome: "filial_isolation_restrictiva",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'locations' " +
      "and policyname = 'filial_isolation' and permissive = 'RESTRICTIVE')",
    dependencias: [
      ["public.locations", "to_regclass('public.locations') is not null"],
      ["public.user_warehouse_id()", "to_regprocedure('public.user_warehouse_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20261224150000_INTEG_ocorrencia_aberta_publica.sql",
    nome: "ocorrencia_aberta_do_lote",
    aplicado:
      "exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid " +
      "join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' " +
      "and c.relname = 'lotes' and t.tgname = 'a2_publica_ocorrencia_aberta') " +
      "and to_regprocedure('public.publicar_ocorrencia_aberta(uuid)') is not null " +
      "and exists (select 1 from public.evento_destinos where nome = 'supply' " +
      "and 'ocorrencia.aberta' = any (tipos))",
    dependencias: [
      ["public.evento_destinos", "to_regclass('public.evento_destinos') is not null"],
      ["public.eventos_publicar", "to_regprocedure('public.eventos_publicar(text,text,jsonb,jsonb,text,integer)') is not null"],
    ],
  },
  {
    arquivo: "20261224151000_INTEG_ocorrencia_aberta_da_ocorrencia.sql",
    nome: "ocorrencia_aberta_da_ocorrencia",
    aplicado:
      "exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid " +
      "join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' " +
      "and c.relname = 'ocorrencias_perda' and t.tgname = 'ocorrencia_aberta_da_ocorrencia') " +
      "and to_regprocedure('public.publicar_ocorrencia_aberta_da_ocorrencia(uuid)') is not null",
    dependencias: [
      ["public.ocorrencias_perda", "to_regclass('public.ocorrencias_perda') is not null"],
      ["public.lotes", "to_regclass('public.lotes') is not null"],
      ["public.eventos_publicar", "to_regprocedure('public.eventos_publicar(text,text,jsonb,jsonb,text,integer)') is not null"],
    ],
  },
  {
    arquivo: "20261224152000_CONS_ondas_separacao_codigo_por_tenant.sql",
    nome: "ondas_separacao_codigo_por_tenant",
    aplicado: "to_regclass('public.ondas_separacao_tenant_codigo_key') is not null",
    dependencias: [["public.ondas_separacao", "to_regclass('public.ondas_separacao') is not null"]],
  },
  {
    arquivo: "20261224153000_INTEG_rn34_perda_nao_derruba_ocorrencia.sql",
    nome: "rn34_perda_nao_derruba_ocorrencia",
    // A #1242 recria a mesma funcao; esta prova vale para o corpo que a deixa
    // chamando o publicador dentro do bloco protegido.
    aplicado:
      "to_regprocedure('public.tg_ocorrencia_aberta_da_ocorrencia()') is not null " +
      "and pg_get_functiondef(to_regprocedure('public.tg_ocorrencia_aberta_da_ocorrencia()')) ilike '%RN-34%'",
    dependencias: [
      ["public.ocorrencias_perda", "to_regclass('public.ocorrencias_perda') is not null"],
      ["public.publicar_ocorrencia_aberta_da_ocorrencia", "to_regprocedure('public.publicar_ocorrencia_aberta_da_ocorrencia(uuid)') is not null"],
    ],
  },
  {
    arquivo: "20261225190000_FIX_user_roles_auditoria_tenant_id.sql",
    nome: "user_roles_auditoria_tenant_id",
    aplicado:
      "to_regprocedure('public.tg_user_roles_auditoria()') is not null " +
      "and pg_get_functiondef(to_regprocedure('public.tg_user_roles_auditoria()')) like '%tenant_members%'",
    dependencias: [
      ["public.audit_log", "to_regclass('public.audit_log') is not null"],
      ["public.tenant_members", "to_regclass('public.tenant_members') is not null"],
      ["public.user_roles", "to_regclass('public.user_roles') is not null"],
      ["public.default_tenant_id()", "to_regprocedure('public.default_tenant_id()') is not null"],
    ],
  },
  {
    // ORDEM: este bloco vem antes de 20261230100000, que depende de publicar_recebimento_conferido
    // (20261226100000_INTEG) e reescreve o corpo dela.
    arquivo: "20261226090000_CRON_gera_desafios_diarios.sql",
    nome: "cron_gera_desafios_diarios",
    aplicado:
      "exists (select 1 from cron.job where jobname = 'gerar-desafios-diarios-daily')",
    dependencias: [
      ["vault.secrets.cron_secret", "exists (select 1 from vault.secrets where name = 'cron_secret')"],
      ["vault.secrets.service_role_key", "exists (select 1 from vault.secrets where name = 'service_role_key')"],
    ],
  },
  {
    arquivo: "20261226090000_F365_tenant_restrictivo_pagamentos_membros.sql",
    nome: "tenant_restritivo_pagamentos_membros",
    aplicado:
      "(select count(*) from pg_policies where schemaname = 'public' and policyname = 'tenant_isolation' " +
      "and permissive = 'RESTRICTIVE' and tablename in ('pagamentos','tenant_members')) = 2",
    dependencias: [
      ["public.pagamentos", "to_regclass('public.pagamentos') is not null"],
      ["public.tenant_members", "to_regclass('public.tenant_members') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },
  {
    arquivo: "20261226095000_F565_shipments_colunas_e_orders_envio.sql",
    nome: "shipments_colunas_orders_envio",
    aplicado:
      "(select count(*) from information_schema.columns where table_schema = 'public' and " +
      "((table_name = 'shipments' and column_name in ('order_id','carrier_id','service_type','status'," +
      "'label_data','total_weight','total_volume','shipped_at')) or " +
      "(table_name = 'orders' and column_name in ('shipment_id','tracking_number')))) = 10 and " +
      "(select count(*) from pg_constraint where conname in ('shipments_order_id_fkey'," +
      "'orders_shipment_id_fkey','shipments_current_status_check') and convalidated) = 3",
    dependencias: [
      ["public.shipments", "to_regclass('public.shipments') is not null"],
      ["public.orders", "to_regclass('public.orders') is not null"],
    ],
  },
  {
    // A funcao ja existia: a prova e a variavel nova no corpo.
    arquivo: "20261226100000_F365b_auditoria_trigger_tenant_id.sql",
    nome: "auditoria_trigger_tenant_id",
    aplicado:
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'audit_sensitive_row_change' " +
      "and p.prosrc like '%v_tenant_id%')",
    dependencias: [
      ["public.audit_log", "to_regclass('public.audit_log') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },
  {
    // Nao cobra o corpo de publicar_recebimento_conferido: 20261230100000 o reescreve. Reaplicar esta
    // depois da 0.20.7 devolve a chamada antiga, entao com a 0.20.7 no banco a assinatura do destino
    // (dado editavel em evento_destinos) deixa de contar.
    arquivo: "20261226100000_INTEG_recebimento_conferido_publica.sql",
    nome: "recebimento_conferido_publica",
    aplicado:
      "to_regprocedure('public.publicar_recebimento_conferido(uuid)') is not null and " +
      "exists (select 1 from pg_trigger where tgname = 'a3_publica_recebimento_conferido' " +
      "and tgrelid = to_regclass('public.lotes')) and " +
      `((${KIT_EVENTOS_0207_NO_BANCO}) or ` +
      "not exists (select 1 from public.evento_destinos where nome = 'finance' " +
      "and not ('recebimento.conferido' = any (tipos))))",
    dependencias: [
      ["public.lotes", "to_regclass('public.lotes') is not null"],
      ["public.evento_destinos", "to_regclass('public.evento_destinos') is not null"],
      ["public.evento_publicacao_falha", "to_regclass('public.evento_publicacao_falha') is not null"],
      ["public.eventos_publicar", "to_regprocedure('public.eventos_publicar(text,text,jsonb,jsonb,text,integer)') is not null"],
    ],
  },
  {
    arquivo: "20261226101000_F564_notificacoes_dono_e_broadcast_por_tenant.sql",
    nome: "notificacoes_dono_broadcast_tenant",
    aplicado: NOTIFICACOES_DONO_E_POR_TENANT,
    dependencias: [
      ["public.notificacoes", "to_regclass('public.notificacoes') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20261226110000_F313_move_stock_saldo_todos_eventos.sql",
    nome: "move_stock_saldo_todos_eventos",
    aplicado:
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'move_stock' " +
      "and p.prosrc like '%perda_confirmada%')",
    dependencias: [
      ["public.lotes", "to_regclass('public.lotes') is not null"],
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
    ],
  },
  {
    arquivo: "20261226120000_F264_alerta_limite_exato_fk_set_null.sql",
    nome: "alertas_historico_fk_set_null",
    aplicado:
      "exists (select 1 from pg_constraint where conname = 'alertas_historico_produto_id_fkey' " +
      "and confdeltype = 'n')",
    dependencias: [
      ["public.alertas_historico", "to_regclass('public.alertas_historico') is not null"],
      ["public.produtos", "to_regclass('public.produtos') is not null"],
    ],
  },
  {
    arquivo: "20261227100000_F136_conferencia_autor_peso_embalagem.sql",
    nome: "conferencia_peso_embalagem",
    aplicado:
      "(select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'lotes' " +
      "and column_name in ('peso_conferido_kg','tipo_embalagem','conferencia_contexto')) = 3 and " +
      "exists (select 1 from pg_constraint where conname = 'ck_lotes_peso_conferido_nao_negativo')",
    dependencias: [
      ["public.lotes", "to_regclass('public.lotes') is not null"],
    ],
  },
  {
    arquivo: "20261228090000_F268_historico_reposicao.sql",
    nome: "historico_reposicao",
    aplicado:
      "to_regclass('public.historico_reposicao') is not null and " +
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'reorder_suggestions' " +
      "and column_name in ('quantidade_ajustada','decidido_por','decidido_em','observacao')) = 4 and " +
      "exists (select 1 from pg_trigger where tgname = 'trg_reorder_registrar_decisao') and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'historico_reposicao' " +
      "and policyname = 'historico_reposicao_leitura_tenant')",
    dependencias: [
      ["public.reorder_suggestions", "to_regclass('public.reorder_suggestions') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    // Mesma versao de F268 (20261228090000): o ledger guarda uma so das duas.
    arquivo: "20261228090000_INTEG_promo_acessos.sql",
    nome: "promo_acessos",
    aplicado:
      "to_regclass('public.acesso_papeis') is not null and " +
      "to_regclass('public.acesso_delegacao') is not null and " +
      "to_regclass('public.acesso_auditoria') is not null and " +
      "to_regprocedure('public.acesso_meu_colaborador_id()') is not null and " +
      "to_regprocedure('public.acesso_auditar(text,text,text,uuid,jsonb,jsonb,text,uuid)') is not null",
    dependencias: [],
  },
  {
    // Arquivo grande e atomico: tabelas do comeco e a funcao do fim bastam. A chave do chefe nao
    // serve de prova: a 20270104120000 a derruba, e esta voltaria a pendente para sempre. Os crons
    // do kit ficam fora porque so nascem onde ha a extensao pg_cron.
    arquivo: "20261228100000_INTEG_promo_tarefas_kit.sql",
    nome: "promo_tarefas_kit",
    aplicado:
      "to_regclass('public.tarefas_kit') is not null and " +
      "to_regclass('public.tarefa_robo_versoes') is not null and " +
      "to_regprocedure('public.tarefas_processar_evento(uuid,text,text,jsonb)') is not null and " +
      "to_regprocedure('public.promo_tarefas_agenda_saude()') is not null and " +
      "to_regprocedure('public.tarefas_pode(text,uuid,uuid,text)') is not null",
    dependencias: [
      ["public.acesso_usuario", "to_regclass('public.acesso_usuario') is not null"],
      ["public.acesso_meu_colaborador_id()", "to_regprocedure('public.acesso_meu_colaborador_id()') is not null"],
    ],
  },
  {
    // Tira a chave que as duas acima criam. Enquanto elas nao entram, a tabela nao existe e esta
    // fica pendente de proposito: a ordem da lista a aplica depois delas.
    arquivo: "20270104120000_INTEG_acesso_sem_chave_do_chefe.sql",
    nome: "acesso_sem_chave_do_chefe",
    aplicado:
      "to_regclass('public.acesso_usuario') is not null and " +
      "not exists (select 1 from pg_constraint where conname = 'acesso_usuario_chefe_fk')",
    dependencias: [["public.acesso_usuario", "to_regclass('public.acesso_usuario') is not null"]],
  },
  {
    arquivo: "20261229100000_F124_concluir_tarefa_armazenagem.sql",
    nome: "concluir_tarefa_armazenagem",
    aplicado:
      "to_regprocedure('public.concluir_tarefa_armazenagem(uuid,numeric)') is not null",
    dependencias: [
      ["public.tarefas", "to_regclass('public.tarefas') is not null"],
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    // Corrige a de cima: mudar de posicao nao baixa o saldo do lote. A prova e o corpo sem o UPDATE em
    // lotes e com a recusa de origem vazia.
    arquivo: "20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql",
    nome: "armazenagem_nao_baixa_saldo_do_lote",
    aplicado:
      "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.proname = 'concluir_tarefa_armazenagem' and p.prosrc not like '%quantidade_atual%' " +
      "and p.prosrc like '%COALESCE(v_estoque_qtd, 0) < v_quantidade%')",
    dependencias: [
      [
        "public.concluir_tarefa_armazenagem(uuid,numeric)",
        "to_regprocedure('public.concluir_tarefa_armazenagem(uuid,numeric)') is not null",
      ],
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
    ],
  },
  {
    // Copia byte a byte de 20261226101000: mesma prova, entao uma aplicacao cobre as duas.
    arquivo: "20261229110000_F564_notificacoes_user_id_fk_e_policy.sql",
    nome: "notificacoes_fk_e_policy",
    aplicado: NOTIFICACOES_DONO_E_POR_TENANT,
    dependencias: [
      ["public.notificacoes", "to_regclass('public.notificacoes') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20261229130000_F178_cron_daily_agendada.sql",
    nome: "cron_daily_diario",
    aplicado:
      "exists (select 1 from cron.job where jobname = 'cron-daily-diario')",
    dependencias: [
      ["vault.secrets.cron_secret", "exists (select 1 from vault.secrets where name = 'cron_secret')"],
      ["vault.secrets.service_role_key", "exists (select 1 from vault.secrets where name = 'service_role_key')"],
    ],
  },
  {
    arquivo: "20261229140000_F563_triggers_updated_at_faltantes.sql",
    nome: "triggers_updated_at_faltantes",
    aplicado:
      "not exists (select 1 from unnest(array['cadastros_contatos','cadastros_parceiros'," +
      "'colaboradores_espelho','fornecedor_scores','inventario_config','locations','login_attempts'," +
      "'mestres_sync_estado','metricas_dashboard','password_reset_requests','produtos_sync_estado'," +
      "'purchase_orders','receivings','relatorios_agendados','shipments','suppliers']) as t(tabela) " +
      "where not exists (select 1 from pg_trigger g join pg_proc p on p.oid = g.tgfoid " +
      "where g.tgrelid = to_regclass('public.' || t.tabela) and not g.tgisinternal " +
      "and (p.proname = 'update_updated_at_column' or p.prosrc ilike '%updated_at%')))",
    dependencias: [
      ["public.update_updated_at_column()", "to_regprocedure('public.update_updated_at_column()') is not null"],
    ],
  },
  {
    arquivo: "20261229150000_F178_queue_process_agendada.sql",
    nome: "cron_queue_process",
    aplicado:
      "exists (select 1 from cron.job where jobname = 'queue-process-5min')",
    dependencias: [
      ["vault.secrets.cron_secret", "exists (select 1 from vault.secrets where name = 'cron_secret')"],
      ["vault.secrets.service_role_key", "exists (select 1 from vault.secrets where name = 'service_role_key')"],
    ],
  },
  {
    // Prova pelo efeito: nenhuma policy permissiva de escrita no audit_log para o navegador.
    arquivo: "20261229160000_F693_audit_log_insert_restrito.sql",
    nome: "audit_log_insert_restrito",
    aplicado: AUDIT_LOG_SEM_ESCRITA_DE_USUARIO,
    dependencias: [
      ["public.audit_log", "to_regclass('public.audit_log') is not null"],
    ],
  },
  {
    arquivo: "20261229170000_F562_unique_nullable_nulls_not_distinct.sql",
    nome: "unique_nulls_not_distinct",
    aplicado:
      "to_regclass('public.inventario_contagens_ciclo_pos_prod_lote_uidx') is not null and " +
      "to_regclass('public.uq_reorder_tenant_product_uidx') is not null and " +
      "not exists (select 1 from pg_constraint where conname in ('uq_reorder_tenant_product'," +
      "'inventario_contagens_ciclo_id_posicao_id_produto_id_lote_id_key'))",
    dependencias: [
      ["public.inventario_contagens", "to_regclass('public.inventario_contagens') is not null"],
      ["public.reorder_suggestions", "to_regclass('public.reorder_suggestions') is not null"],
    ],
  },
  {
    arquivo: "20261229180000_F561_fk_colunas_id_orfaos.sql",
    nome: "fk_colunas_id_orfaos",
    aplicado:
      "(select count(*) from pg_constraint where contype = 'f' and convalidated and conname in (" +
      "'fk_notificacoes_user_id','fk_locations_warehouse_id','fk_stock_movements_user_id'," +
      "'fk_reorder_suggestions_product_id','fk_reorder_suggestions_supplier_id','fk_stock_alerts_product_id'," +
      "'fk_tenant_members_user_id','fk_agv_missions_order_id','fk_aprovacoes_movimentacao_solicitante_id'," +
      "'fk_aprovacoes_movimentacao_aprovador_id','fk_checkpoints_zona_operador_id'," +
      "'fk_custodia_transferencias_operador_origem_id','fk_custodia_transferencias_operador_destino_id'," +
      "'fk_ocorrencias_perda_ultimo_operador_id','fk_saved_filters_user_id','fk_query_telemetry_user_id'," +
      "'fk_lotes_conferido_por')) = 17",
    dependencias: [
      ["public.tenant_members", "to_regclass('public.tenant_members') is not null"],
      ["public.agv_missions", "to_regclass('public.agv_missions') is not null"],
      ["public.stock_movements", "to_regclass('public.stock_movements') is not null"],
      ["public.query_telemetry", "to_regclass('public.query_telemetry') is not null"],
    ],
  },
  {
    // So pausa o job que existe: sem `exists` a prova seria verdadeira antes de 20261221190000
    // criar o job no mesmo lote, e ele ficaria ativo. Sem cron.alter_job (replay) a migration
    // nao faz nada, igual a guarda dela. Se o dono religar o job, esta entrada volta a PENDENTE.
    arquivo: "20261229210000_pausa_rotinas_de_expurgo.sql",
    nome: "pausa_rotinas_de_expurgo",
    aplicado:
      "exists (select 1 from cron.job where jobname = 'cleanup-old-data-daily') and (" +
      "not exists (select 1 from cron.job where jobname = 'cleanup-old-data-daily' and active) or " +
      "not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'cron' and p.proname = 'alter_job'))",
    dependencias: [],
  },
  {
    // Adocao do kit de eventos 0.20.7 em cima do barramento que esta no banco (0.15.4 +
    // tratador proprio). Precisa das 4 publicadoras e do transformador de `compra.emitida`: a
    // migration troca uma chamada em cada publicadora e aborta se alguma faltar.
    // As provas das migrations antigas do barramento continuam verdadeiras depois dela (as 7
    // funcoes `eventos_*`, o gatilho `trg_evento_inbox_processar`, `eventos_publicar` de 6
    // argumentos de entrada), entao nenhuma delas volta a ficar pendente.
    arquivo: "20261230100000_INTEG_promo_eventos_0207.sql",
    nome: "promo_eventos_0207",
    aplicado: KIT_EVENTOS_0207_NO_BANCO,
    dependencias: [
      ["public.evento_inbox", "to_regclass('public.evento_inbox') is not null"],
      ["public.evento_destinos", "to_regclass('public.evento_destinos') is not null"],
      ["public.evento_inbox_erros", "to_regclass('public.evento_inbox_erros') is not null"],
      [
        "public.lote_previsto_de_compra_emitida(jsonb,jsonb)",
        "to_regprocedure('public.lote_previsto_de_compra_emitida(jsonb,jsonb)') is not null",
      ],
      ["public.publicar_triagem_ok(uuid)", "to_regprocedure('public.publicar_triagem_ok(uuid)') is not null"],
      ["public.publicar_ocorrencia_aberta(uuid)", "to_regprocedure('public.publicar_ocorrencia_aberta(uuid)') is not null"],
      [
        "public.publicar_ocorrencia_aberta_da_ocorrencia",
        "to_regprocedure('public.publicar_ocorrencia_aberta_da_ocorrencia(uuid)') is not null",
      ],
      [
        "public.publicar_recebimento_conferido(uuid)",
        "to_regprocedure('public.publicar_recebimento_conferido(uuid)') is not null",
      ],
    ],
  },
  {
    // Modelo de eventos do kit na 0.23.0, por cima da 0.20.7. Nao toca no tratador do Estoki.
    arquivo: "20270104110000_INTEG_promo_eventos_0230.sql",
    nome: "promo_eventos_0230",
    aplicado: KIT_EVENTOS_0230_NO_BANCO,
    dependencias: [["kit de eventos 0.20.7 no banco (20261230100000)", KIT_EVENTOS_0207_NO_BANCO]],
  },
  {
    // Copias antigas do modelo de eventos do kit (0.19.30 e 0.19.31), mergeadas e nunca
    // aplicadas em producao. Sao copia pura, sem o tratador do Estoki: rodadas por cima da
    // 0.20.7 devolveriam `evento_inbox_processar` sem o desvio para o tratador do sistema
    // (`compra.emitida` deixaria de virar lote), trocariam as permissoes que a 0.20.7 define
    // e deixariam duas `eventos_receber`. A 0.20.7 entrega tudo o que elas
    // entregavam, entao a prova das duas e a propria 0.20.7 no banco; e a unica dependencia e
    // essa mesma prova: enquanto a 0.20.7 nao entrou elas sao recusadas (dependencia ausente),
    // depois dela constam como aplicadas. Em nenhum dos dois estados o SQL delas roda por aqui.
    // Os arquivos ficam no repo: o replay do CI os aplica em ordem, antes da 0.20.7.
    arquivo: "20261227090000_INTEG_promo_eventos_01930.sql",
    nome: "promo_eventos_01930_coberta_pela_0207",
    aplicado: KIT_EVENTOS_0207_NO_BANCO,
    dependencias: [
      ["kit de eventos 0.20.7 no banco (20261230100000 entra antes da 01930)", KIT_EVENTOS_0207_NO_BANCO],
    ],
  },
  {
    arquivo: "20261227095000_INTEG_promo_eventos_01931.sql",
    nome: "promo_eventos_01931_coberta_pela_0207",
    aplicado: KIT_EVENTOS_0207_NO_BANCO,
    dependencias: [
      ["kit de eventos 0.20.7 no banco (20261230100000 entra antes da 01931)", KIT_EVENTOS_0207_NO_BANCO],
    ],
  },
  {
    // Copia literal da 0.20.7 que ja esta no banco (20261230100000). Rodada depois da
    // 20270104110000, devolveria as funcoes a versao antiga. Mesma regra das duas acima.
    arquivo: "20270103130000_promo_eventos_outbox_inbox.sql",
    nome: "promo_eventos_outbox_inbox_coberta_pela_0207",
    aplicado: KIT_EVENTOS_0207_NO_BANCO,
    dependencias: [
      ["kit de eventos 0.20.7 no banco (20261230100000 entra antes desta)", KIT_EVENTOS_0207_NO_BANCO],
    ],
  },
  {
    arquivo: "20261229220000_conquistas_definicoes_leitura_autenticada.sql",
    nome: "conquistas_definicoes_leitura_autenticada",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'conquistas_definicoes' and policyname = 'conquistas_definicoes_leitura_autenticada')",
    dependencias: [["public.conquistas_definicoes", "to_regclass('public.conquistas_definicoes') is not null"]],
  },
  {
    arquivo: "20261230120000_SEC_movimentacao_produto_exige_papel.sql",
    nome: "movimentacao_produto_exige_papel",
    aplicado:
      "exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace " +
      "where n.nspname = 'public' and p.proname = 'registrar_movimentacao_produto' " +
      "and p.prosrc like '%pode movimentar estoque%')",
    dependencias: [
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20270103100000_F242_indices_colunas_quentes.sql",
    nome: "indices_colunas_quentes",
    aplicado:
      "to_regclass('public.idx_eventos_picking_tenant_data_inicio') is not null and " +
      "to_regclass('public.idx_eventos_triagem_tenant_data_inicio') is not null and " +
      "to_regclass('public.idx_metricas_operacionais_tenant_data') is not null",
    dependencias: [
      ["public.eventos_picking", "to_regclass('public.eventos_picking') is not null"],
      ["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"],
      ["public.metricas_operacionais", "to_regclass('public.metricas_operacionais') is not null"],
    ],
  },
  {
    // Junta F132 e F291, que nunca foram ao banco e se anulavam (originais em
    // _archived/2026-12-27-nunca-aplicadas). Aplicar com o campo `arquivo`.
    arquivo: "20270105100000_LOTE1_recebimento_e_conferencia.sql",
    nome: "lote1_recebimento_e_conferencia",
    aplicado:
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'lotes' and column_name in ('quantidade_conferida','quantidade_lancada')) = 2 and " +
      "to_regprocedure('public.concluir_conferencia_lote(uuid,integer,uuid)') is not null and " +
      "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.proname = 'concluir_conferencia_lote' and p.prosrc like '%quantidade_lancada%') and " +
      "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.proname = 'import_nfe' and p.prosrc like '%quantidade fracionada%') and " +
      "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.proname = 'publicar_ocorrencia_aberta' and p.prosrc like '%quantidade_conferida%')",
    dependencias: [
      ["public.lotes", "to_regclass('public.lotes') is not null"],
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    // Traz tambem a conferencia e a importacao de nota do lote 1 com tres recusas: por isso vem depois.
    arquivo: "20270105200000_E356_chegada_do_material.sql",
    nome: "e356_chegada_do_material",
    aplicado:
      "to_regprocedure('public.registrar_chegada_lote(uuid,integer,integer,text,boolean,text,boolean,boolean)') is not null and " +
      "to_regprocedure('public.informar_nota_lote(uuid,text,boolean)') is not null and " +
      "to_regprocedure('public.reabrir_nota_importada(uuid,text)') is not null and " +
      "to_regprocedure('public.lotes_da_nota(text,uuid)') is not null and " +
      "exists (select 1 from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'lotes' and column_name = 'lote_origem_id') and " +
      "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.proname = 'concluir_conferencia_lote' and p.prosrc like '%Registre a chegada%') and " +
      "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.proname = 'import_nfe' and p.prosrc like '%jsonb_each(v_lotes)%')",
    dependencias: [
      [
        "conferencia do lote 1 (20270105100000)",
        "to_regprocedure('public.concluir_conferencia_lote(uuid,integer,uuid)') is not null",
      ],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20270105210000_ARMAZENAGEM_cancelar_com_motivo.sql",
    nome: "armazenagem_cancelar_com_motivo",
    aplicado:
      "to_regprocedure('public.cancelar_tarefa_armazenagem(uuid,text)') is not null and " +
      "to_regprocedure('public.armazenagem_saldo_na_origem()') is not null",
    dependencias: [
      ["public.tarefas", "to_regclass('public.tarefas') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20270105215000_AJUSTES_aprovar_muda_o_saldo.sql",
    nome: "ajustes_aprovar_muda_o_saldo",
    aplicado:
      "exists (select 1 from pg_proc where proname = 'aplicar_ajuste_estoque' and prosrc like '%estoque_posicao%') and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'ajustes_estoque' " +
      "and cmd = 'INSERT' and with_check like '%pendente%')",
    dependencias: [
      ["public.ajustes_estoque", "to_regclass('public.ajustes_estoque') is not null"],
      ["public.estoque_posicao", "to_regclass('public.estoque_posicao') is not null"],
    ],
  },
  {
    arquivo: "20270105220000_INVENTARIO_ciclo_gera_contagens.sql",
    nome: "inventario_ciclo_gera_contagens",
    aplicado:
      "to_regprocedure('public.iniciar_ciclo_inventario(uuid)') is not null and " +
      "exists (select 1 from pg_proc where proname = 'aceitar_contagem_ciclica' and prosrc like '%v_diferenca%')",
    dependencias: [
      ["public.inventario_ciclos", "to_regclass('public.inventario_ciclos') is not null"],
      ["public.inventario_contagens", "to_regclass('public.inventario_contagens') is not null"],
      [
        "20270105215000 (aprovar ajuste muda o saldo)",
        "exists (select 1 from pg_proc where proname = 'aplicar_ajuste_estoque' and prosrc like '%estoque_posicao%')",
      ],
    ],
  },
  {
    arquivo: "20270105225000_INVENTARIO_hora_do_servidor.sql",
    nome: "inventario_hora_do_servidor",
    aplicado:
      "exists (select 1 from pg_trigger where tgname = 'hora_da_contagem' and not tgisinternal) and " +
      "exists (select 1 from pg_proc where proname = 'aceitar_contagem_ciclica' and prosrc like '%10 seconds%')",
    dependencias: [
      [
        "20270105220000 (ciclo gera contagens)",
        "to_regprocedure('public.iniciar_ciclo_inventario(uuid)') is not null",
      ],
    ],
  },
  {
    arquivo: "20270105230000_RECEBIMENTO_compras_sem_lote.sql",
    nome: "recebimento_compras_sem_lote",
    aplicado: "to_regprocedure('public.compras_sem_lote()') is not null",
    dependencias: [
      ["public.evento_inbox", "to_regclass('public.evento_inbox') is not null"],
      ["public.evento_inbox_erros", "to_regclass('public.evento_inbox_erros') is not null"],
    ],
  },
  {
    arquivo: "20270105240000_INTEG_ocorrencia_ao_finance_desligada.sql",
    nome: "integ_ocorrencia_ao_finance_desligada",
    aplicado: "exists (select 1 from public.evento_destinos where nome = 'finance_ocorrencias')",
    dependencias: [
      ["destino finance", "exists (select 1 from public.evento_destinos where nome = 'finance')"],
    ],
  },
  {
    arquivo: "20270105250000_INTEG_ocorrencia_resolvida.sql",
    nome: "integ_ocorrencia_resolvida",
    aplicado:
      "to_regprocedure('public.registrar_ocorrencia_resolvida(jsonb,jsonb)') is not null and " +
      "exists (select 1 from pg_proc where proname = 'eventos_tratador_do_sistema' and prosrc like '%ocorrencia.resolvida%')",
    dependencias: [
      ["public.ocorrencias_perda", "to_regclass('public.ocorrencias_perda') is not null"],
      [
        "tratador do kit 0.23",
        "to_regprocedure('public.eventos_tratador_do_sistema(uuid)') is not null",
      ],
    ],
  },
  {
    arquivo: "20270105260000_OCORRENCIA_quantidade_real_e_reprovacao.sql",
    nome: "ocorrencia_quantidade_real_e_reprovacao",
    aplicado:
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'ocorrencias_perda' and column_name in ('quantidade_devolvida','quantidade_desconhecida_motivo')) = 2 and " +
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'eventos_triagem' and column_name = 'aceite_de_compras') = 1",
    dependencias: [
      ["public.ocorrencias_perda", "to_regclass('public.ocorrencias_perda') is not null"],
      ["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"],
      [
        "integracao da ocorrencia resolvida",
        "to_regprocedure('public.registrar_ocorrencia_resolvida(jsonb,jsonb)') is not null",
      ],
    ],
  },
  {
    arquivo: "20270105270000_OCORRENCIA_com_o_lote_e_compras_sem_lote.sql",
    nome: "ocorrencia_com_o_lote_e_compras_sem_lote",
    aplicado:
      "exists (select 1 from pg_proc where oid = to_regprocedure('public.publicar_ocorrencia_aberta_da_ocorrencia(uuid)') and prosrc like '%estoki_lote_id%') and " +
      "exists (select 1 from pg_proc where oid = to_regprocedure('public.compras_sem_lote()') and prosrc like '%public.lotes%')",
    dependencias: [
      [
        "20270105260000 (quantidade real)",
        "to_regprocedure('public.publicar_ocorrencia_da_triagem(uuid)') is not null",
      ],
    ],
  },
  {
    arquivo: "20270105280000_SYNC_contato_falta_nome.sql",
    nome: "sync_contato_falta_nome",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'cadastros_contatos' and column_name = 'falta_nome')",
    dependencias: [
      ["public.cadastros_contatos", "to_regclass('public.cadastros_contatos') is not null"],
    ],
  },
  {
    arquivo: "20270105310000_INTEG_pedido_formalizado.sql",
    nome: "integ_pedido_formalizado",
    aplicado:
      "to_regclass('public.pedidos_esperados') is not null and to_regprocedure('public.registrar_pedido_formalizado(uuid,timestamptz,jsonb,jsonb)') is not null and exists (select 1 from pg_proc where proname = 'eventos_tratador_do_sistema' and prosrc like '%registrar_pedido_formalizado%')",
    dependencias: [
      ["public.tenants", "to_regclass('public.tenants') is not null"],
      ["public.default_tenant_id()", "to_regprocedure('public.default_tenant_id()') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      [
        "public.registrar_ocorrencia_resolvida(jsonb,jsonb)",
        "to_regprocedure('public.registrar_ocorrencia_resolvida(jsonb,jsonb)') is not null",
      ],
    ],
  },
  {
    arquivo: "20270105290000_SYNC_produto_situacao_no_catalogo.sql",
    nome: "sync_produto_situacao_no_catalogo",
    aplicado:
      "exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'produtos' and column_name = 'ativo_origem')",
    dependencias: [["public.produtos", "to_regclass('public.produtos') is not null"]],
  },
  {
    arquivo: "20270107000000_E265_compra_emitida_aceita_sondas.sql",
    nome: "e265_compra_emitida_aceita_sondas",
    aplicado:
      "exists (select 1 from pg_proc where oid = to_regprocedure('public.eventos_tratador_do_sistema(uuid)') and prosrc like '%supply-sonda%')",
    dependencias: [
      ["public.evento_inbox", "to_regclass('public.evento_inbox') is not null"],
      [
        "public.lote_previsto_de_compra_emitida",
        "to_regprocedure('public.lote_previsto_de_compra_emitida(jsonb,jsonb)') is not null",
      ],
    ],
  },
  {
    arquivo: "20270109000000_FIX_tratador_devolve_ramos.sql",
    nome: "fix_tratador_devolve_ramos",
    aplicado:
      "exists (select 1 from pg_proc where oid = to_regprocedure('public.eventos_tratador_do_sistema(uuid)') and prosrc like '%pedido.formalizado%' and prosrc like '%ocorrencia.resolvida%')",
    dependencias: [
      ["public.evento_inbox", "to_regclass('public.evento_inbox') is not null"],
      ["public.pedidos_esperados", "to_regclass('public.pedidos_esperados') is not null"],
      [
        "public.registrar_pedido_formalizado",
        "to_regprocedure('public.registrar_pedido_formalizado(uuid,timestamp with time zone,jsonb,jsonb)') is not null",
      ],
      [
        "public.registrar_ocorrencia_resolvida",
        "to_regprocedure('public.registrar_ocorrencia_resolvida(jsonb,jsonb)') is not null",
      ],
      [
        "public.lote_previsto_de_compra_emitida",
        "to_regprocedure('public.lote_previsto_de_compra_emitida(jsonb,jsonb)') is not null",
      ],
    ],
  },
  {
    arquivo: "20270108000000_E315_porta_indicadores_360_estoki.sql",
    nome: "e315_porta_indicadores_360",
    aplicado:
      "to_regclass('public.indicadores_360_chaves') is not null and to_regprocedure('public.indicadores_360_estoki(text)') is not null",
    dependencias: [
      ["public.tenants", "to_regclass('public.tenants') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },
  {
    arquivo: "20270126000000_FIX_aviso_de_lote_chega_ao_operador.sql",
    nome: "FIX_aviso_de_lote_chega_ao_operador",
    // Prova da aplicacao: a funcao nova notificar_destinatarios_do_lote so existe depois de a migration
    // rodar, e o corpo do gatilho notificacao_recebimento passa a referencia-la.
    aplicado:
      "to_regprocedure('public.notificar_destinatarios_do_lote(uuid,uuid,public.app_role[])') is not null and " +
      "coalesce(pg_get_functiondef('public.trigger_notificacao_recebimento()'::regprocedure), '') like '%notificar_destinatarios_do_lote%'",
    dependencias: [
      ["public.lotes", "to_regclass('public.lotes') is not null"],
      ["public.notificacoes", "to_regclass('public.notificacoes') is not null"],
      ["public.user_roles", "to_regclass('public.user_roles') is not null"],
    ],
  },
  {
    arquivo: "20270129000000_FIX_saida_alimenta_giro_mensal.sql",
    nome: "FIX_saida_alimenta_giro_mensal",
    // Prova da aplicacao: o gatilho novo e a funcao que grava a saida no giro so existem depois da migration.
    aplicado:
      "exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace " +
      "where n.nspname = 'public' and c.relname = 'rastreamento_historico' " +
      "and t.tgname = 'trg_rastreamento_registrar_movimento' and not t.tgisinternal) and " +
      "to_regprocedure('public.rastreamento_registrar_movimento()') is not null",
    dependencias: [
      ["public.rastreamento_historico", "to_regclass('public.rastreamento_historico') is not null"],
      ["public.stock_movements", "to_regclass('public.stock_movements') is not null"],
      ["public.calcular_giro_mensal", "to_regprocedure('public.calcular_giro_mensal(uuid)') is not null"],
    ],
  },
];

/**
 * Lotes de 27/12/2026, no lugar das migrations que nunca foram ao banco. O motivo de cada uma esta em
 * `_archived/2026-12-27-nunca-aplicadas/README.md`. Um lote por vez, com o campo `arquivo`.
 */
const LOTES_261227 = [
  {
    arquivo: "20270105110000_LOTE2_reposicao_com_historico.sql",
    nome: "lote2_reposicao_com_historico",
    aplicado:
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'reorder_suggestions' and column_name in ('quantidade_ajustada','preco_unitario','decidido_por','decidido_em','observacao')) = 5 and " +
      "to_regclass('public.historico_reposicao') is not null and " +
      "exists (select 1 from pg_trigger where tgname = 'trg_reorder_gravar_historico')",
    dependencias: [
      ["public.reorder_suggestions", "to_regclass('public.reorder_suggestions') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20270105120000_LOTE3_movimentacao_de_estoque.sql",
    nome: "lote3_movimentacao_de_estoque",
    aplicado:
      "to_regprocedure('public.pode_movimentar_estoque(uuid,uuid)') is not null and " +
      "(select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.prosrc like '%pode_movimentar_estoque(%' and p.proname in ('move_stock'," +
      "'registrar_movimentacao_produto','transferir_estoque','confirmar_armazenamento'," +
      "'ajustar_saldo_posicao','iniciar_tarefa_picking','concluir_tarefa_picking','pular_item_picking')) = 8",
    dependencias: [
      ["public.user_roles", "to_regclass('public.user_roles') is not null"],
      [
        "armazenagem sem baixa no lote (20270105105000)",
        "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
          "and p.proname = 'concluir_tarefa_armazenagem' and p.prosrc not like '%quantidade_atual%')",
      ],
    ],
  },
  {
    arquivo: "20270105130000_LOTE4_acesso_auditoria_conquistas.sql",
    nome: "lote4_acesso_auditoria_conquistas",
    aplicado:
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'pagamentos' " +
      "and policyname = 'tenant_isolation' and permissive = 'RESTRICTIVE') and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'tenant_members' " +
      "and policyname = 'tenant_isolation' and permissive = 'RESTRICTIVE') and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'conquistas_definicoes' " +
      "and policyname = 'conquistas_definicoes_leitura_autenticada') and " +
      "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.proname = 'audit_sensitive_row_change' and p.prosrc like '%v_tenant_id%')",
    dependencias: [
      ["public.pagamentos", "to_regclass('public.pagamentos') is not null"],
      ["public.conquistas_definicoes", "to_regclass('public.conquistas_definicoes') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
    ],
  },
  {
    arquivo: "20270105140000_LOTE5_credenciais_de_integracao.sql",
    nome: "lote5_credenciais_de_integracao",
    aplicado:
      "to_regclass('public.integration_configuracoes') is not null and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'integration_credenciais' " +
      "and policyname = 'integration_credenciais_sem_acesso_de_usuario' and permissive = 'RESTRICTIVE') and " +
      "to_regprocedure('public.integration_credencial_salvar(uuid,text)') is not null and " +
      "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.proname = 'integration_credencial_ler' and p.prosrc like '%vault.decrypted_secrets%') and " +
      "not has_function_privilege('authenticated', " +
      "to_regprocedure('public.integration_credencial_ler(uuid)'), 'EXECUTE') and " +
      "exists (select 1 from pg_trigger where tgname = 'trg_integration_configuracao_trocou_destino')",
    dependencias: [
      ["public.default_tenant_id()", "to_regprocedure('public.default_tenant_id()') is not null"],
      ["public.effective_tenant_id()", "to_regprocedure('public.effective_tenant_id()') is not null"],
      ["public.has_role", EXISTE_HAS_ROLE],
    ],
  },
  {
    arquivo: "20270105150000_LOTE6_aviso_no_navegador.sql",
    nome: "lote6_aviso_no_navegador",
    aplicado:
      "to_regclass('public.push_subscriptions') is not null and " +
      "exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'push_subscriptions' " +
      "and policyname = 'tenant_isolation' and permissive = 'RESTRICTIVE') and " +
      "exists (select 1 from pg_trigger where tgname = 'push_subscriptions_definir_unidade')",
    dependencias: [
      ["public.tenants", "to_regclass('public.tenants') is not null"],
      ["public.tenant_members", "to_regclass('public.tenant_members') is not null"],
      ["public.is_tenant_admin(uuid,uuid)", "to_regprocedure('public.is_tenant_admin(uuid,uuid)') is not null"],
    ],
  },
  {
    arquivo: "20270105160000_LOTE7_envio_ligado_ao_pedido.sql",
    nome: "lote7_envio_ligado_ao_pedido",
    aplicado:
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'shipments' and column_name in ('order_id','carrier_id','service_type','status','label_data','total_weight','total_volume','shipped_at')) = 8 and " +
      "(select count(*) from information_schema.columns where table_schema = 'public' " +
      "and table_name = 'orders' and column_name in ('shipment_id','tracking_number')) = 2",
    dependencias: [
      ["public.shipments", "to_regclass('public.shipments') is not null"],
      ["public.orders", "to_regclass('public.orders') is not null"],
    ],
  },
  {
    arquivo: "20270105170000_LOTE8_vinculos_e_indices.sql",
    nome: "lote8_vinculos_e_indices",
    aplicado:
      "(select count(*) from pg_constraint where contype = 'f' and connamespace = 'public'::regnamespace " +
      "and conname in ('notificacoes_user_id_fkey','stock_alerts_product_id_fkey','tenant_members_user_id_fkey'," +
      "'lotes_conferido_por_fkey','aprovacoes_movimentacao_aprovador_id_fkey')) = 5 and " +
      "to_regclass('public.idx_eventos_picking_tenant_data_inicio') is not null and " +
      "to_regclass('public.idx_eventos_triagem_tenant_data_inicio') is not null",
    dependencias: [
      ["public.tenant_members", "to_regclass('public.tenant_members') is not null"],
      ["public.eventos_picking", "to_regclass('public.eventos_picking') is not null"],
      ["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"],
    ],
  },
  {
    arquivo: "20270105180000_LOTE9_giro_mensal.sql",
    nome: "lote9_giro_mensal",
    aplicado:
      "to_regprocedure('public.recalcular_giro_mensal(uuid)') is not null and " +
      "exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace " +
      "and p.proname = 'recalcular_giro_mensal' and p.prosrc like '%audit_log%') and " +
      "not has_function_privilege('authenticated', to_regprocedure('public.recalcular_giro_mensal(uuid)'), 'EXECUTE') and " +
      "exists (select 1 from cron.job where jobname = 'recalcular-giro-mensal-diario')",
    dependencias: [
      ["public.stock_movements", "to_regclass('public.stock_movements') is not null"],
      ["public.produtos", "to_regclass('public.produtos') is not null"],
    ],
  },
  {
    // Pessoas e tarefas do kit 0.23.1. Substitui 20261228090000 e 20261228100000 (0.19.31), que
    // nunca foram ao banco (_archived/2026-12-27-nunca-aplicadas). Os crons do kit ficam fora da
    // prova: so nascem onde ha pg_cron.
    arquivo: "20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql",
    nome: "lote10_pessoas_e_tarefas_0231",
    aplicado:
      "to_regclass('public.tarefas_kit') is not null and " +
      "to_regclass('public.tarefa_ferias') is not null and " +
      "to_regprocedure('public.tarefas_processar_evento(uuid,text,text,jsonb)') is not null and " +
      "to_regprocedure('public.tarefas_trata_tipo(text)') is not null and " +
      "to_regprocedure('public.acesso_colegas_do_time()') is not null",
    dependencias: [
      ["kit de eventos 0.23.0 no banco (20270104110000)", KIT_EVENTOS_0230_NO_BANCO],
      ["public.outbox", "to_regclass('public.outbox') is not null"],
    ],
  },
  {
    // Devolucao so com papel: registrar exige operador/supervisor/admin, mover status exige
    // supervisor/admin, na empresa do registro. A prova e a trava existir com a checagem de papel
    // dentro -- so existir nao basta, porque a versao anterior tambem existia e aceitava qualquer
    // sessao. Aprovada pelo dono em 31/12/2026 (recado do coordenador, linha 9746 do mural).
    arquivo: "20270120000000_FIX_devolucao_exige_papel.sql",
    nome: "devolucao_exige_papel",
    aplicado:
      "to_regprocedure('public.devolucao_exige_papel(uuid,text)') is not null and " +
      // pg_get_functiondef com 'funcao(...)'::regprocedure da ERRO quando a funcao ainda nao existe
      // (42883) e derruba a consulta inteira de leitura, quebrando TODAS as pendencias. O caminho
      // seguro: to_regprocedure devolve NULL nesse caso e coalesce trata.
      "coalesce(pg_get_functiondef(to_regprocedure('public.devolucao_exige_papel(uuid,text)')), '') like '%user_roles%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.registrar_devolucao(public.tipo_registro_td,text,text,integer,public.motivo_td,text,text,text,text)')), '') like '%devolucao_exige_papel%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.mover_status_devolucao(uuid,public.status_registro_td,text,uuid,uuid,integer,uuid)')), '') like '%devolucao_exige_papel%'",
    dependencias: [
      ["public.user_roles", "to_regclass('public.user_roles') is not null"],
      ["public.trocas_devolucoes", "to_regclass('public.trocas_devolucoes') is not null"],
      ["public.ajustar_saldo_posicao", "to_regprocedure('public.ajustar_saldo_posicao(uuid,uuid,integer)') is not null"],
    ],
  },
  // --- Cobertura 31/12/2026: 10 migrations do repo que nao tinham entrada em PENDENCIAS.
  // Sem a entrada, migrationsSemEntrada() lanca erro e o lote inteiro nao e lido nem aplicado.
  {
    arquivo: "20270106000000_E400_volume_etiqueta_bipe_e_tempos.sql",
    nome: "E400_volume_etiqueta_bipe_e_tempos",
    aplicado:
      "to_regclass('public.volumes') is not null and " +
      "to_regclass('public.volume_movimentos') is not null and " +
      "to_regclass('public.setores_tempos') is not null and " +
      "exists(select 1 from information_schema.columns where table_schema='public' and table_name='ocorrencias_perda' and column_name='requer_diretor')",
    dependencias: [["public.lotes", "to_regclass('public.lotes') is not null"], ["public.tenants", "to_regclass('public.tenants') is not null"]],
  },
  {
    arquivo: "20270106090000_FIX_xp_tenant_sem_sessao.sql",
    nome: "FIX_xp_tenant_sem_sessao",
    aplicado:
      "to_regprocedure('public.tg_gamificacao_fill_tenant()') is not null and " +
      "exists(select 1 from pg_trigger where tgname='trg_xp_historico_fill_tenant') and " +
      "exists(select 1 from pg_trigger where tgname='trg_gamificacao_usuarios_fill_tenant')",
    dependencias: [["public.tenant_members", "to_regclass('public.tenant_members') is not null"]],
  },
  {
    arquivo: "20270110000000_FIX_tempo_triagem_policy_janela.sql",
    nome: "FIX_tempo_triagem_policy_janela",
    aplicado:
      "exists(select 1 from pg_policy where polname='Triador grava tempo da triagem recem concluida') and " +
      "to_regprocedure('public.registrar_tempo_triagem(uuid,integer)') is not null",
    dependencias: [["public.eventos_triagem", "to_regclass('public.eventos_triagem') is not null"]],
  },
  {
    arquivo: "20270111000000_FIX_sonda_nao_cria_lote.sql",
    nome: "FIX_sonda_nao_cria_lote",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.eventos_tratador_do_sistema(uuid)')), '') " +
      "like '%sonda recebida%'",
    dependencias: [["public.evento_inbox", "to_regclass('public.evento_inbox') is not null"]],
  },
  {
    arquivo: "20270112010000_E315_listar_chaves_indicadores_360.sql",
    nome: "E315_listar_chaves_indicadores_360",
    aplicado: "to_regprocedure('public.indicadores_360_chaves_listar(uuid)') is not null",
    dependencias: [["public.indicadores_360_chaves", "to_regclass('public.indicadores_360_chaves') is not null"]],
  },
  {
    arquivo: "20270114000000_E314_lote_de_prova_nao_entra_no_estoque.sql",
    nome: "E314_lote_de_prova_nao_entra_no_estoque",
    aplicado:
      "exists(select 1 from information_schema.columns where table_schema='public' and table_name='lotes' and column_name='eh_teste') and " +
      "to_regprocedure('public.lotes_marca_prova()') is not null and " +
      "exists(select 1 from pg_trigger where tgname='lotes_marca_prova')",
    dependencias: [["public.lotes", "to_regclass('public.lotes') is not null"]],
  },
  {
    arquivo: "20270117000000_E265_compra_sem_champions_e_triagem_por_lote.sql",
    nome: "E265_compra_sem_champions_e_triagem_por_lote",
    // A prova era "a funcao existe", que responde verdadeiro no banco em que qualquer outra migration
    // (a 20270130000000, por exemplo) escreveu a funcao. Prova o que a 170 acrescenta: o item do Supply
    // nao obriga mais o item do Champions e a triagem publica sem os ids do Champions.
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.lote_previsto_de_compra_emitida(jsonb,jsonb)')), '') like '%item % do Champions % sem champions_pedido_id%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.lote_previsto_de_compra_emitida(jsonb,jsonb)')), '') like '%CONTINUE WHEN EXISTS%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.publicar_triagem_ok(uuid)')), '') like '%sem_ids:%'",
    dependencias: [["public.lotes", "to_regclass('public.lotes') is not null"]],
  },
  {
    arquivo: "20270201000000_FIX_eventos_tratador_pedido_null.sql",
    nome: "FIX_eventos_tratador_pedido_null",
    // Prova da aplicacao: o ramo do pedido guarda o retorno em v_ret e chama
    // exigir_ramo_do_tratador quando ele vem nulo (o evento falha e reprocessa),
    // em vez de sair {"pedido": null} como processado.
    aplicado:
      "to_regprocedure('public.exigir_ramo_do_tratador(text)') is not null and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.eventos_tratador_do_sistema(uuid)')), '') like '%v_ret := public.registrar_pedido_formalizado%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.eventos_tratador_do_sistema(uuid)')), '') like '%perform public.exigir_ramo_do_tratador(''pedido formalizado'')%' and " +
      "(coalesce(pg_get_functiondef(to_regprocedure('public.eventos_tratador_do_sistema(uuid)')), '') like '%|| public.registrar_ocorrencia_resolvida(%' or " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.eventos_tratador_do_sistema(uuid)')), '') like '%jsonb_typeof(v_ret) <> ''object''%')",
    // A 20270125000000 cria exigir_ramo_do_tratador e deixa o ramo do pedido com a mesma
    // chamada, entao com so ela no banco a prova daria verdadeiro sem esta migration.
    // A diferenca esta no ramo da ocorrencia: a 125 o deixa em v_ret; a 20270201 o
    // mantem como esta no corpo de producao (|| public.registrar_ocorrencia_resolvida).
    dependencias: [
      ["public.evento_inbox", "to_regclass('public.evento_inbox') is not null"],
      ["public.exigir_ramo_do_tratador", "to_regprocedure('public.exigir_ramo_do_tratador(text)') is not null"],
    ],
  },
  {
    arquivo: "20270130000000_E711_compra_emitida_atualiza_previsao.sql",
    nome: "E711_compra_emitida_atualiza_previsao",
    aplicado:
      "to_regprocedure('public.atualizar_previsao_chegada(uuid,date,text)') is not null and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.lote_previsto_de_compra_emitida(jsonb,jsonb)')), '') like '%AND l.status IN%'",
    dependencias: [
      ["public.lotes", "to_regclass('public.lotes') is not null"],
      ["public.rastreamento_historico", "to_regclass('public.rastreamento_historico') is not null"],
    ],
  },
  {
    arquivo: "20270118000000_E293_fast_material_disponivel_na_triagem.sql",
    nome: "E293_fast_material_disponivel_na_triagem",
    aplicado: "exists(select 1 from public.evento_destinos where nome='fast')",
    dependencias: [["public.evento_destinos", "to_regclass('public.evento_destinos') is not null"]],
  },
  {
    arquivo: "20270122000000_E665_presente_do_comprador.sql",
    nome: "E665_presente_do_comprador",
    aplicado:
      "to_regclass('public.presentes_catalogo') is not null and " +
      "to_regclass('public.pedido_presentes') is not null and " +
      "to_regprocedure('public.escolher_presente_do_pedido(uuid,integer)') is not null",
    dependencias: [["public.produtos", "to_regclass('public.produtos') is not null"]],
  },
  {
    arquivo: "20270124000000_FIX_E265_reprocessar_entrada.sql",
    nome: "FIX_E265_reprocessar_entrada",
    aplicado:
      "coalesce((select pg_get_triggerdef(oid) from pg_trigger where tgname='trg_evento_inbox_processar' limit 1), '') like '%UPDATE OF processado_em%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.evento_inbox_ao_receber()')), '') <> ''",
    dependencias: [["public.evento_inbox", "to_regclass('public.evento_inbox') is not null"]],
  },
  {
    arquivo: "20270103120000_F367_armazens_codigo_por_tenant.sql",
    nome: "F367_armazens_codigo_por_tenant",
    aplicado:
      "exists(select 1 from pg_constraint where conname='armazens_tenant_codigo_key' and conrelid='public.armazens'::regclass) and " +
      "not exists(select 1 from pg_constraint where conname='armazens_codigo_key' and conrelid='public.armazens'::regclass) and " +
      "not exists(select 1 from pg_indexes where schemaname='public' and tablename='armazens' and indexname='armazens_pkey_codigo')",
    dependencias: [["public.armazens", "to_regclass('public.armazens') is not null"]],
  },
  {
    arquivo: "20270105245000_INTEG_ocorrencia_ao_finance_ligada.sql",
    nome: "integ_ocorrencia_ao_finance_ligada",
    aplicado: "exists(select 1 from public.evento_destinos where nome='finance_ocorrencias' and ativo)",
    dependencias: [["public.evento_destinos", "to_regclass('public.evento_destinos') is not null"]],
  },
  {
    arquivo: "20270125000000_FIX_tratador_nulo_nao_apaga_ramo.sql",
    nome: "FIX_tratador_nulo_nao_apaga_ramo",
    aplicado:
      "to_regprocedure('public.exigir_ramo_do_tratador(text)') is not null and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.eventos_tratador_do_sistema(uuid)')), '') like '%exigir_ramo_do_tratador%'",
    dependencias: [["public.eventos_tratador_do_sistema", "to_regprocedure('public.eventos_tratador_do_sistema(uuid)') is not null"]],
  },
  {
    arquivo: "20270131000000_E119_papel_onda_auditoria_e_desafio.sql",
    nome: "E119_papel_onda_auditoria_e_desafio",
    // Trechos que SO a 131 escreve (o nome da funcao nao serve: outra versao reescreve a mesma funcao,
    // e a 20270120000000_E119 assinava `sincronizar_onda_separacao` sem nenhuma dessas provas).
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.sincronizar_onda_separacao(uuid)')), '') like '%Onda nao encontrada%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.log_audit_event(text,text,text,text,jsonb,jsonb,jsonb)')), '') like '%v_tenant%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.collect_challenge_reward(uuid)')), '') like '%d.tenant_id IS NOT DISTINCT FROM v_tenant%'",
    dependencias: [["public.profiles", "to_regclass('public.profiles') is not null"]],
  },
  {
    arquivo: "20270202000000_reafirma_compra_emitida.sql",
    nome: "reafirma_compra_emitida",
    // Trechos que SO a 20270130000000 escreve (a 20270117000000 devolve CONTINUE WHEN EXISTS).
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.lote_previsto_de_compra_emitida(jsonb,jsonb)')), '') like '%n_al := n_al + 1%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.lote_previsto_de_compra_emitida(jsonb,jsonb)')), '') like '%AND l.status IN%'",
    dependencias: [["public.lotes", "to_regclass('public.lotes') is not null"]],
  },
  {
    arquivo: "20270203000000_E150_exclusao_vira_arquivamento.sql",
    nome: "E150_exclusao_vira_arquivamento",
    // Trechos que SO a E150 escreve: as marcas de arquivamento e o gatilho de auditoria.
    aplicado:
      "exists(select 1 from information_schema.columns where table_schema='public' and table_name='clientes' and column_name='arquivado_em') and " +
      "exists(select 1 from information_schema.columns where table_schema='public' and table_name='suppliers' and column_name='arquivado_em') and " +
      "to_regprocedure('public.e150_registrar_exclusao()') is not null and " +
      "exists(select 1 from pg_trigger where tgname='e150_audit_delete')",
    dependencias: [
      ["public.clientes", "to_regclass('public.clientes') is not null"],
      ["public.suppliers", "to_regclass('public.suppliers') is not null"],
      ["public.produtos", "to_regclass('public.produtos') is not null"],
      ["public.categorias", "to_regclass('public.categorias') is not null"],
    ],
  },
  {
    arquivo: "20270204000000_E314_indicadores_360_sem_lote_de_prova.sql",
    nome: "E314_indicadores_360_sem_lote_de_prova",
    // So a E314 filtra o lote de prova nos indicadores.
    aplicado:
      "exists(select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'indicadores_360_estoki' and p.prosrc like '%eh_teste%')",
    dependencias: [["lotes.eh_teste", LOTES_EH_TESTE]],
  },
  {
    arquivo: "20270204010000_E314_movimento_sem_lote_de_prova.sql",
    nome: "E314_movimento_sem_lote_de_prova",
    aplicado:
      "coalesce(pg_get_functiondef(to_regprocedure('public.rastreamento_registrar_movimento()')), '') like '%eh_teste%' and " +
      "coalesce(pg_get_functiondef(to_regprocedure('public.transferir_estoque(uuid,uuid,uuid,integer,uuid,uuid)')), '') like '%eh_teste%'",
    dependencias: [["lotes.eh_teste", LOTES_EH_TESTE]],
  },
];

/** Migration arquivada nao e lida nem aplicada, mesmo que alguem a peca pelo nome. */
const ARQUIVADAS = "supabase/migrations/_archived/2026-12-27-nunca-aplicadas";
const ATIVAS = [...PENDENCIAS, ...LOTES_261227].filter(
  (p) => !fs.existsSync(path.join(RAIZ, ARQUIVADAS, p.arquivo)),
);

// Postgres recusa json_build_object com mais de 100 argumentos (SQLSTATE 54023). Com 55 pendencias
// (110 argumentos) e 79 dependencias (158) a consulta estourava o limite e a leitura morria em
// HTTP 400. Monta em blocos de 50 pares e concatena em jsonb, que nao tem esse limite.
function objetoJson(pares) {
  if (pares.length === 0) return "'{}'::json";
  const blocos = [];
  for (let i = 0; i < pares.length; i += 50) {
    blocos.push(`jsonb_build_object(${pares.slice(i, i + 50).join(",")})`);
  }
  return `(${blocos.join(" || ")})::json`;
}

function sqlEstado() {
  const pares = Object.entries(COLUNAS)
    .flatMap(([tabela, cols]) => cols.map((col) => `('${tabela}','${col}')`))
    .join(",");
  const pendencias = ATIVAS.map((p) => `'${p.nome}', ${p.aplicado}`);
  const deps = ATIVAS.flatMap((p) => p.dependencias).map(
    ([rotulo, expr]) => `'${rotulo}', ${expr}`,
  );
  return `select json_build_object(
  'aplicado', ${objetoJson(pendencias)},
  'dependencias', ${objetoJson(deps)},
  'colunas_faltando', coalesce((
    select json_agg(t.tabela || '.' || t.coluna)
    from (values ${pares}) as t(tabela, coluna)
    where not exists (
      select 1 from information_schema.columns c
      where c.table_schema = 'public' and c.table_name = t.tabela and c.column_name = t.coluna
    )
  ), '[]'::json)
) as estado`;
}

async function chamarApi(caminho, init) {
  const res = await fetch(`${API}${caminho}`, {
    ...init,
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(180_000),
  });
  const texto = await res.text();
  if (!res.ok) {
    // O corpo do erro e o unico diagnostico util quando o SQL falha; credencial nunca aparece nele.
    const limpo = texto.replace(/Bearer\s+[A-Za-z0-9._-]{20,}|eyJ[A-Za-z0-9_-]{20,}\.[\w-]+\.|sb_secret_\w+/g, "<credencial>");
    throw new Error(`Management API ${caminho} respondeu HTTP ${res.status}: ${limpo.slice(0, 900)}`);
  }
  return texto ? JSON.parse(texto) : null;
}

function linhas(resposta) {
  if (Array.isArray(resposta)) return resposta;
  if (Array.isArray(resposta?.rows)) return resposta.rows;
  if (Array.isArray(resposta?.result)) return resposta.result;
  return [];
}

// O ledger e a unica prova de que o banco JA VIU aquela versao. `aplicado` responde pelo objeto,
// e objeto some quando outra migration reescreve a funcao: sem o ledger o script conclui "pendente"
// e reaplica uma versao antiga por cima da nova (29 e 30/12/2026).
async function lerRegistro() {
  const sql =
    "select coalesce(json_agg(version), '[]'::json) as versoes from supabase_migrations.schema_migrations";
  const resposta = await chamarApi("/database/query/read-only", { method: "POST", body: JSON.stringify({ query: sql }) });
  const versoes = linhas(resposta)[0]?.versoes ?? linhas(resposta)[0]?.json_agg ?? [];
  return new Set((Array.isArray(versoes) ? versoes : []).map(String));
}

async function lerEstado() {
  const resposta = await chamarApi("/database/query/read-only", { method: "POST", body: JSON.stringify({ query: sqlEstado() }) });
  const estado = linhas(resposta)[0]?.estado ?? linhas(resposta)[0];
  if (!estado?.aplicado || !estado?.dependencias) throw new Error("resposta sem o objeto esperado: nada foi aplicado");
  estado.registro = await lerRegistro();
  return estado;
}

/** Versao que o ledger ja carimba: reaplicar poria a versao antiga por cima da atual. */
function jaNoRegistro(p, registro) {
  return Boolean(registro?.has(p.arquivo.split("_")[0]));
}

/** Pendencias que o lote aplicaria DEPOIS desta, em ordem de nome (a mesma do loop). */
function filaPosterior(p, registro) {
  return ATIVAS.filter((x) => x.arquivo > p.arquivo && !jaNoRegistro(x, registro));
}

function imprimir(estado) {
  for (const p of ATIVAS) console.log(`${estado.aplicado[p.nome] ? "aplicado " : "PENDENTE "} ${p.arquivo}`);
  const depsFaltando = Object.entries(estado.dependencias).filter(([, ok]) => !ok).map(([d]) => d);
  if (depsFaltando.length) console.log(`dependencias faltando: ${depsFaltando.join(", ")}`);
  const colunas = estado.colunas_faltando ?? [];
  if (colunas.length) console.log(`colunas faltando (${colunas.length}): ${colunas.join(", ")}`);
}

/** Registra a versao no ledger para o Supabase CLI nao tentar reaplicar (best-effort). */
async function registrarLedger(versao, nome) {
  const tentativas = [
    `insert into supabase_migrations.schema_migrations (version, name) values ('${versao}', '${nome}') on conflict do nothing`,
    `insert into supabase_migrations.schema_migrations (version) values ('${versao}') on conflict do nothing`,
  ];
  for (const query of tentativas) {
    try {
      await chamarApi("/database/query", { method: "POST", body: JSON.stringify({ query }) });
      return true;
    } catch {
      // coluna inexistente em schema_migrations: tenta a proxima forma
    }
  }
  return false;
}

/** Migrations do repo que nenhuma entrada de PENDENCIAS cobre: seriam ignoradas em silencio. */
function migrationsSemEntrada() {
  return fs
    .readdirSync(path.join(RAIZ, "supabase/migrations"))
    .filter((f) => f.endsWith(".sql") && f.slice(0, 8) >= CORTE_COBERTURA)
    .filter((f) => !ATIVAS.some((p) => p.arquivo === f))
    .sort();
}

/**
 * Detalha as colunas `tenant_id` que ainda aceitam nulo: a migration
 * 20261127090000_SEC_tenant_isolation_endurecer.sql pula essas tabelas e depois aborta a
 * transacao inteira na prova. Sem isto o erro so diz o nome da tabela, nao quantas linhas
 * estao sem unidade nem de quando sao -- e decidir backfill no escuro apaga dado.
 */
async function diagnosticoTenantNulo() {
  const resposta = await chamarApi("/database/query/read-only", {
    method: "POST",
    body: JSON.stringify({ query: sqlTenantNulo() }),
  });
  const tabelas = linhas(resposta);
  if (!tabelas.length) {
    console.log("coluna tenant_id nullable: nenhuma linha sem unidade");
    return;
  }
  console.log(`tabela(s) com linha sem tenant (${tabelas.length}):`);
  for (const t of tabelas) {
    console.log(
      `  ${t.tabela}: ${t.nulos} sem unidade de ${t.total}` +
        (t.primeira ? ` | mais antiga ${t.primeira}` : ""),
    );
  }
  const tenants = await chamarApi("/database/query/read-only", {
    method: "POST",
    body: JSON.stringify({
      query: `select (select count(*) from public.tenants)::bigint as total,
                     (select min(created_at)::text from public.tenants) as mais_antigo`,
    }),
  });
  const [t] = linhas(tenants);
  if (t) {
    console.log(`tenants cadastrados: ${t.total} | o mais antigo desde ${t.mais_antigo}`);
    if (Number(t.total) === 1) {
      console.log("um unico tenant: backfill com default_tenant_id() e determinista");
    } else {
      console.log("mais de um tenant: backfill exige decisao por tabela, nao default cego");
    }
  }
}

function sqlTenantNulo() {
  return `select t.tabela, t.total, t.nulos, t.primeira
from (
  select 'alertas_historico' as tabela,
         count(*)::bigint as total,
         count(*) filter (where tenant_id is null)::bigint as nulos,
         min(created_at) filter (where tenant_id is null)::text as primeira
  from public.alertas_historico
  union all
  select 'posicao_status_log', count(*), count(*) filter (where tenant_id is null), min(created_at)::text
  from public.posicao_status_log
  union all
  select 'reorder_suggestions', count(*), count(*) filter (where tenant_id is null), min(created_at)::text
  from public.reorder_suggestions
  union all
  select 'audit_log', count(*), count(*) filter (where tenant_id is null), min(created_at)::text
  from public.audit_log
) t where t.nulos > 0 order by t.tabela`;
}

async function main() {
  if (MODO === "aplicar" && !NO_FLUXO_OFICIAL) {
    throw new Error(
      'este script so confere. Para aplicar, entre com a migration na main e use o workflow "Migrations pendentes em producao" (nada foi lido nem aplicado)',
    );
  }
  // Segunda camada da trava: mesmo dentro do workflow, aplicar so da main (o disparo por
  // `gh workflow run --ref <ramo>` mantem o nome do workflow e so o ref denuncia o ramo).
  if (MODO === "aplicar" && process.env.GITHUB_REF !== "refs/heads/main") {
    throw new Error(
      `modo aplicar so roda da main; este disparo veio de ${process.env.GITHUB_REF || "(sem ref)"} ` +
        "(nada foi lido nem aplicado)",
    );
  }
  if (!TOKEN) throw new Error("sem SUPABASE_ACCESS_TOKEN: nada foi lido nem aplicado");
  if (MODO === "diagnostico") {
    await diagnosticoTenantNulo();
    return;
  }

  // Falha ruidosa antes de tocar no banco: cobertura incompleta = DDL mergeada que nunca sobe.
  // Com ARQUIVO, so a migration pedida e lida e aplicada: as outras nao entram de carona.
  const alvo = ARQUIVO ? ATIVAS.filter((p) => p.arquivo === ARQUIVO) : ATIVAS;
  if (!alvo.length) throw new Error(`${ARQUIVO} nao tem entrada em PENDENCIAS (nada foi lido nem aplicado)`);
  const semEntrada = ARQUIVO ? [] : migrationsSemEntrada();
  if (semEntrada.length) {
    throw new Error(
      `migration sem entrada em PENDENCIAS (nunca seria lida nem aplicada): ${semEntrada.join(", ")}`,
    );
  }

  const antes = await lerEstado();
  imprimir(antes);
  // Uma migration so pode ir ao banco se nenhuma pendente vem DEPOIS dela: o lote roda em ordem de
  // nome e a seguinte pode reescrever objeto que ela acabou de criar (30/12/2026: a 20270109 pedia
  // sozinha, mas a 20270101 ficava na fila e reescreveria o tratador na proxima execucao).
  const posteriores = ARQUIVO ? filaPosterior(alvo[0], antes?.registro ?? new Set()) : [];
  if (posteriores.length) {
    // Avisa em vez de recusar: o lote roda uma por vez e as vezes a ordem nao importa. Quem le o log
    // precisa saber que a proxima execucao vai aplicar o que vem depois.
    console.error(
      `::warning::${ARQUIVO} nao e a ultima pendente da fila; o lote aplica depois, nesta ordem: ` +
        posteriores.map((p) => p.arquivo).join(", "),
    );
  }

  // Versao ja vista pelo banco nao roda de novo: entre 29 e 30/12/2026 as duas INTEG que a E265
  // tinha apagado apareciam pendentes pelo objeto e foram reaplicadas, reescrevendo o tratador com a
  // versao antiga. O que o banco ja viu fica como esta; o conserto entra por migration nova.
  const jaVista = alvo.filter((p) => jaNoRegistro(p, antes.registro));
  if (jaVista.length) {
    console.error(
      `ja estao no registro do banco e nao rodam de novo (se o objeto aparece pendente, e porque outra ` +
        `migration o sobrescreveu; o conserto entra por migration nova): ${jaVista.map((p) => p.arquivo).join(", ")}`,
    );
  }
  const aplicar = MODO === "aplicar";
  const faltando = alvo.filter((p) => !antes.aplicado[p.nome] && !jaNoRegistro(p, antes.registro));
  if (!faltando.length) {
    console.log("nada pendente: banco ja tem os objetos das migrations do repo");
    return;
  }
  if (!aplicar) {
    console.log(`${faltando.length} migration(oes) pendente(s); para aplicar, use o workflow "Migrations pendentes em producao" na main`);
    return;
  }

  // Aplicar tudo de uma vez levaria ao banco, na ordem da lista, migration que ainda espera outra ou
  // que foi superada (27/12/2026). Em producao entra uma por vez, com o nome dito por quem pediu.
  if (!ARQUIVO && faltando.length > 1) {
    throw new Error(
      `${faltando.length} pendentes: aplique uma por vez, com o campo arquivo (nada foi aplicado): ` +
        faltando.map((p) => p.arquivo).join(", "),
    );
  }

  // `colunas_faltando` e global (o app espera essas colunas em qualquer ordem de aplicacao).
  // As dependencias, nao: uma migration do proprio lote cria a tabela que a seguinte usa
  // (`20261221090000` cria `evento_inbox`/`eventos_receber`/`eventos_publicar`, que a
  // `20261221100000` referencia). Checar tudo antes de comecar recusava o lote inteiro por
  // dependencia que ele mesmo satisfazia, entao a checagem passou para dentro do loop.
  const colunasFaltando = antes.colunas_faltando ?? [];
  if (colunasFaltando.length) {
    throw new Error("colunas ausentes no banco: aplicar criaria objeto quebrado (nada foi aplicado)");
  }

  for (const p of faltando) {
    // Estado fresco por migration: uma migration anterior do lote pode ter criado a dependencia.
    const agora = await lerEstado();
    if (agora.aplicado[p.nome]) {
      console.log(`ja aplicado no lote ${p.arquivo}`);
      continue;
    }
    const deps = p.dependencias.filter(([rotulo]) => !agora.dependencias[rotulo]).map(([rotulo]) => rotulo);
    if (deps.length) {
      throw new Error(`dependencias ausentes para ${p.arquivo}: ${deps.join(", ")} (nada foi aplicado)`);
    }
    const sql = fs.readFileSync(path.join(RAIZ, "supabase/migrations", p.arquivo), "utf8");
    // BEGIN/COMMIT explicitos: a migration inteira entra ou nao entra, inclusive as policies.
    // O `;` em linha propria fecha o ultimo comando quando o arquivo acaba em `$function$` sem ponto
    // e virgula (a API junta COMMIT; na mesma linha anterior e o Postgres le `$function$COMMIT`).
    // Um `;` a mais depois de `;`, de comentario ou de `COMMIT;` proprio nao faz mal.
    await chamarApi("/database/query", {
      method: "POST",
      body: JSON.stringify({ query: `BEGIN;\n${sql}\n;\nCOMMIT;` }),
    });
    const [versao] = p.arquivo.split("_");
    const registrado = await registrarLedger(versao, p.nome);
    console.log(`aplicado ${p.arquivo}${registrado ? "" : " (ledger nao registrado)"}`);
  }

  const depois = await lerEstado();
  imprimir(depois);
  const restou = alvo.filter((p) => !depois.aplicado[p.nome]);
  if (restou.length) throw new Error(`continua pendente depois de aplicar: ${restou.map((p) => p.arquivo).join(", ")}`);
  console.log("banco de producao sincronizado com supabase/migrations");
}

main().catch((erro) => {
  console.error(`❌ ${erro.message}`);
  process.exit(1);
});
