# Evidencia de aplicacao em producao - #1242 (CT-087)

Medido em 16/12/2026 contra o projeto `ookjbflsnoefnsixrspc` (Estoki V2).

A migration `20261225190000_FIX_user_roles_auditoria_tenant_id.sql` foi mergeada na
`main` pelo commit `a2007a896` (PR #1242). Este arquivo registra o que foi conferido
depois do merge, para que o proximo agente nao repita a medicao.

## O que a #1242 corrige

`public.tg_user_roles_auditoria()` insere em `audit_log` sem informar `tenant_id`.
Dentro do trigger nao ha request autenticado (`auth.uid()` e NULL), entao
`effective_tenant_id()` resolve NULL e o INSERT aborta com `23502` - criar usuario
pelo Admin API devolvia HTTP 500. A correcao passa o tenant da propria linha de
`user_roles`, caindo para o tenant da pessoa (`tenant_members`) e depois para
`default_tenant_id()`.

## Conferido no repositorio (main em 18c1a797b)

- Funcao do trigger na `main` grava `tenant_id` nos dois caminhos (INSERT e DELETE),
  com os dois fallbacks: `supabase/migrations/20261225190000_FIX_user_roles_auditoria_tenant_id.sql:24-33`.
- Objetos dos fallbacks existem no baseline de producao
  (`00000000000000_baseline_public.sql`): `public.tenant_members` (26 referencias,
  colunas `tenant_id`/`user_id`), `public.default_tenant_id()` (5) e
  `public.effective_tenant_id()` (6). O replay nao quebra.
- Teste de regressao presente: `supabase/tests/ct/ct087_user_roles_auditoria_sem_uid.test.sql`.

## Nao verificado

- Aplicacao da migration no banco de producao apos o merge (exige credencial de
  escrita no projeto). A medicao citada no corpo da #1242 foi feita em transacao com
  `rollback` antes do merge; nao ha ainda leitura pos-aplicacao.

## Relacao com o ledger de migrations

O ledger oficial do Estoki e
`supabase/migrations/20261219091000_INF_baseline_webhook_events_mapa_ordem_e_ledger.sql`
(INSERT em `supabase_migrations.schema_migrations`), com a medicao de 19/12/2026. Ele
registra as migrations aplicadas que vivem fora da `main`; migrations que estao na
`main` nao precisam de linha no ledger - o `db push`/replay as aplica pelo arquivo.
A `20261225190000` esta na `main`, logo nao ha drift a registrar.
