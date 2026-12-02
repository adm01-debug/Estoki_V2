# BANCO-02 — Replay das migrations num Postgres descartável (medido 02/12/2026)

> Etapa **002** do `docs/qa/07-PLANO-300-ETAPAS.md` manda, antes de qualquer decisão de baseline,
> **medir** onde o replay aborta — "isso prova o problema e vira a evidência da etapa". Esta é a
> medição. Ela também entrega a etapa **115** (job de CI com Postgres descartável).

## Como foi medido

```bash
service postgresql start                      # Postgres 16.15 local (produção é 17.11)
createdb ensaio
PGDATABASE=ensaio node scripts/ci/migrations-replay.mjs --continuar
```

O runner aplica as 212 migrations em ordem de nome com `psql -v ON_ERROR_STOP=1`, uma transação por
arquivo, e registra a primeira linha de `ERROR:` de cada falha. Ele **recusa rodar** se a string de
conexão mencionar `supabase.co` ou `pooler.supabase.com` — o alvo é sempre banco descartável.

`scripts/ci/pg-bootstrap.sql` cria só a superfície que as migrations referenciam, medida por grep:
papéis (`anon`, `authenticated`, `service_role`, …), `auth.users`/`auth.uid()`/`auth.role()`/`auth.jwt()`,
dublês de `cron.schedule`/`net.http_post`, `vault.secrets`/`vault.decrypted_secrets`,
`storage.objects`/`storage.buckets`/`storage.foldername`, a publicação `supabase_realtime` e o ledger
`supabase_migrations.schema_migrations`.

**O que o ensaio NÃO prova:** `pg_cron` e `pg_net` não existem num Postgres comum, então `cron.schedule`
e `net.http_post` são dublês — o DDL é validado, mas **o disparo do job em produção não**.

## Resultado

|                                      |         |
| ------------------------------------ | ------- |
| Migrations em `supabase/migrations/` | **212** |
| Aplicam sem erro                     | **172** |
| Abortam                              | **40**  |

Confirma, com medição e não por presunção, o risco 🔴1 do `ESTADO_ATUAL.md`: **a pasta não reconstrói o
banco**. E dá o tamanho do problema, que faltava.

## As 40 falhas, por causa

### Ordenação (27) — a migration referencia objeto criado só depois

Causa raiz única: os arquivos foram escritos contra um banco que já tinha o objeto. Nenhuma dessas é corrigível editando a própria migration (é append-only); some com o baseline da etapa 002.

| Arquivo                                                   | Erro                                                                                        |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `20240115000002_audit_logs.sql`                           | relation "profiles" does not exist                                                          |
| `20240115000003_inventory_counts.sql`                     | relation "public.products" does not exist                                                   |
| `20240116_audit_logs.sql`                                 | relation "profiles" does not exist                                                          |
| `20240117_inventory_count.sql`                            | relation "products" does not exist                                                          |
| `20240118_stock_reservations.sql`                         | relation "products" does not exist                                                          |
| `20240119_import_logs.sql`                                | relation "profiles" does not exist                                                          |
| `20251230000001_create_audit_log_table.sql`               | relation "roles" does not exist                                                             |
| `20251230000002_create_feature_flags_table.sql`           | relation "roles" does not exist                                                             |
| `20251231000001_create_saved_filters_table.sql`           | column "is_shared" does not exist                                                           |
| `20260315220450_5a134b63-cca2-4ec7-a3e1-e1f66bbb6ff4.sql` | relation "public.ip_whitelist" does not exist                                               |
| `20260317222315_eba763e3-4ed6-47d3-a81e-978955f1bbee.sql` | relation "public.user_devices" does not exist                                               |
| `20260404160244_58dc4d10-0fa0-4f63-b599-58ed3026facf.sql` | relation "public.ip_whitelist" does not exist                                               |
| `20260404160950_95e75722-21d6-45e5-8c81-c795d0514125.sql` | relation "public.ip_whitelist" does not exist                                               |
| `20260404161033_eefc2a75-1b2a-446c-90a1-dee10e84c4e8.sql` | relation "public.user_devices" does not exist                                               |
| `20260515143030_945240eb-ed05-4e45-bd28-3b136fe97649.sql` | function public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) does not exist |
| `20260519173951_11901ebe-750d-49ab-acd9-a0f944dc31ac.sql` | function public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) does not exist |
| `20260519174225_c28d71d5-708f-42b1-9300-97ef1ecdd54c.sql` | function public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) does not exist |
| `20260519174247_f82a4d3a-42ce-4f4f-966b-034df2664e90.sql` | column "conferido_por" does not exist                                                       |
| `20260522151811_fa914833-cc0e-404b-988f-73094af06cf3.sql` | column "user_email" does not exist                                                          |
| `20260531125120_59015d9b-23c6-463b-a314-f807c5b7602c.sql` | relation "public.login_logs" does not exist                                                 |
| `20260619150507_cbb22a07-a6a7-43c3-8886-21b56a6ad915.sql` | function public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) does not exist |
| `20260619152232_4fd2a7f7-c390-4ec6-a225-19c25c2c4dc2.sql` | column "user_email" does not exist                                                          |
| `20260712221844_1c79c221-9294-4335-8f50-b4681a2570d2.sql` | relation "public.ip_whitelist" does not exist                                               |
| `20260713102242_1ebdfcbc-00e4-4985-9d07-2623fca0aa82.sql` | relation "public.login_logs" does not exist                                                 |
| `20261126150000_PERF_indices_fk.sql`                      | column "responsavel_id" does not exist                                                      |
| `20261127200000_WMS_entity_versions.sql`                  | column "tenant_id" does not exist                                                           |
| `20261130096000_PERF_feature_flags_indice_fk.sql`         | column "updated_by" does not exist                                                          |

### Duplicata sem guarda (6) — o objeto já existe quando o arquivo roda

`CREATE` sem `IF NOT EXISTS` de algo que outra migration já criou. Mesmo destino: baseline.

| Arquivo                                                   | Erro                                                                        |
| --------------------------------------------------------- | --------------------------------------------------------------------------- |
| `20240115_notifications.sql`                              | relation "idx_notifications_created" already exists                         |
| `20251220131534_db6fc727-11ce-4564-950a-f265c5c097e0.sql` | type "tipo_registro_td" already exists                                      |
| `20251220131737_519dad07-0fa6-4fae-a817-4733b51ee14b.sql` | type "status_recebimento" already exists                                    |
| `20251231000002_create_entity_versions_table.sql`         | policy "Users can view versions" for table "entity_versions" already exists |
| `20260317184851_fb3f390b-68b7-4dcf-a6e6-0dd0036bbe60.sql` | relation "saved_filters" already exists                                     |
| `20260513140135_415e8ffb-e33e-407b-a9ee-996af6aee255.sql` | relation "audit_log" already exists                                         |

### Asserção própria da migration (6) — NÃO é defeito

Migrations recentes verificam invariante de produção (segredo no Vault, nenhuma policy permissiva de `anon` sobrando, nenhum índice duplicado). Num banco vazio o invariante naturalmente não vale, então a guarda dispara. **Isso é a guarda funcionando**, e é por isso que o gate do CI compara com baseline em vez de exigir zero.

| Arquivo                                             | Erro                                                                                                                                                                               |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `20261126160000_PERF_dedup_indices.sql`             | ainda ha 7 tabelas com indices duplicados nao-unique                                                                                                                               |
| `20261126180000_SEC_revoke_anon_dml.sql`            | authenticated perdeu INSERT em produtos                                                                                                                                            |
| `20261127090000_SEC_tenant_isolation_endurecer.sql` | tabela(s) de public ficaram sem policy: inventory_counts import_logs                                                                                                               |
| `20261127210000_PERF_entity_versions_indice_fk.sql` | FALHA ainda existe FK de public sem indice de suporte                                                                                                                              |
| `20261127230000_SEC_policies_so_authenticated.sql`  | ainda ha 3 permissiva(s) de anon/public: notifications :: Service role can manage all ;; feature_flags :: Anyone can read feature_flags ;; audit_logs :: Sistema pode inserir logs |
| `20261130090000_FLAGS_feature_flags.sql`            | feature_flags: esperava 4 policies, encontrei 5                                                                                                                                    |

### Outros (1)

Sem padrão comum.

| Arquivo                                                   | Erro                                                        |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| `20260404160621_93df655e-2434-4cfb-9275-ed7a3d587d2a.sql` | relation "trocas_devolucoes" is not part of the publication |

## Gate de CI

O job `Replay das migrations (Postgres descartável)` do `qa.yml` roda
`node scripts/ci/migrations-replay.mjs --continuar --check` e compara com
`.migrations-replay-baseline.json` (as 40 de hoje). Ele falha em dois casos:

1. **migration nova que não replaya** — é o que impede piorar;
2. **arquivo do baseline que passou a replayar** — obriga a atualizar o baseline, para a lista não
   envelhecer calada (`--continuar --write-baseline`).

Provado nesta sessão: com uma migration de teste referenciando tabela inexistente o gate saiu `rc=1` e
nomeou o arquivo; sem ela, `rc=0` com `sem regressao (40 falhas conhecidas, iguais ao baseline)`.

## O que falta para a etapa 002 (baseline) — e está BLOQUEADO em credencial

O passo seguinte do plano é `supabase db dump --schema public` do projeto `ookjbflsnoefnsixrspc` para
gerar o baseline. **Não consigo fazer isso nesta sessão**, e o motivo é concreto:

| Tentativa                                                          | Resultado                                                                     |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `GET https://api.supabase.com/v1/projects`                         | **200** — lista 12 projetos, e `ookjbflsnoefnsixrspc` **não está entre eles** |
| `GET https://api.supabase.com/v1/projects/ookjbflsnoefnsixrspc`    | **403** `Your account does not have the necessary privileges`                 |
| `GET .../rest/v1/produtos?select=id&limit=1` com a publishable key | **200** `[]` (a RLS barra `anon`, como deve)                                  |
| `GET .../auth/v1/health`                                           | **200** GoTrue v2.199.0                                                       |
| `GET .../functions/v1/health`                                      | **200** `{"status":"healthy"}`                                                |

Ou seja: **produção está viva e respondendo**, e dá para sondá-la por HTTP com a chave publicável — mas
o token de Management disponível aqui pertence a uma conta sem privilégio nesse projeto, e não há
`service_role` nem `SUPABASE_DB_URL`. Sem uma das duas, não há dump nem leitura de `pg_policies`.

**Para o dono:** para fechar a etapa 002 e as 4 etapas que só são verificáveis no banco (027, 032, 174,
228), o que falta é **um** destes:

1. um PAT de Management (`sbp_…`) de uma conta com acesso ao projeto `ookjbflsnoefnsixrspc`; ou
2. a `SUPABASE_DB_URL` de leitura do projeto (a mesma pendência que o `ESTADO_ATUAL.md` já registra
   para regenerar a branch `contexto`).

Com qualquer um dos dois, o dump e a conferência de `pg_policies` saem na mesma sessão.
