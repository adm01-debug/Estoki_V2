# Historico de migrations (arquivado na etapa 202)

Os **344 arquivos** desta pasta sao as migrations que construiram o banco de
producao entre `20251220111527` e `20261216160000`. Eles estao aqui apenas como
registro historico: **nao sao mais executados**.

## Por que foram arquivados

A serie nao era replicavel. Aplicada em um Postgres vazio (imagem
`public.ecr.aws/supabase/postgres:17.11.0.018`, o mesmo Postgres 17.11 de
producao), ela parava em **34 arquivos** com erro, por quatro motivos:

| motivo                                                                                                | exemplos                                                                                                     |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| objetos que existem em producao e nao nascem de nenhuma migration (criados pelo dashboard/SQL editor) | `roles`, `ip_whitelist`, `user_devices`, `login_logs`, `produtos_sync_estado`, `conferencia.conferido_por`   |
| guards de estado global que so passam com o banco ja completo                                         | `SEC_policies_so_authenticated`, `PERF_entity_versions_indice_fk`, `SEC266_policies_cadastro_dedup_has_role` |
| guards de ambiente que exigem segredo no Vault                                                        | `vault.secrets.cron_secret`, `vault.secrets.service_role_key`                                                |
| objetos criados duas vezes na serie                                                                   | `type tipo_registro_td`, `relation saved_filters`                                                            |

## O que substitui

`supabase/migrations/00000000000000_baseline_public.sql` â€” dump `--schema-only`
do schema `public` de producao, gerado em 12/12/2026 com `pg_dump` 17.11.

Replay verificado: partindo do bootstrap de ambiente
(`scripts/db/bootstrap_local.sql`), o baseline reconstroi **100 tabelas, 329
policies, 124 funcoes, 458 indices, 71 triggers** e o inventario de objetos
fica **identico ao de producao** (1.490 objetos comparados: tabelas, policies,
indices, funcoes, triggers, constraints, views e sequences â€” 0 diferencas, nos
dois sentidos).

## Regra

1. Estes arquivos **nao devem ser editados**. Precisam de correcao? Nova
   migration.
2. Migration nova continua em `supabase/migrations/` direto, com carimbo
   `AAAAMMDDHHMMSS` maior que o baseline.
3. Antes do proximo `supabase db push` contra producao, o baseline precisa
   estar registrado no ledger:
   `supabase migration repair --status applied 00000000000000`.
4. Para ensaiar a serie completa num Postgres descartavel, use
   `scripts/db/bootstrap_local.sql` + baseline (ver `docs/agentes/banco.md`).

## Resgate anti-perda (14/12/2026)

**31 arquivos** entraram nesta pasta em 14/12/2026, recuperados de branches
fora da `main` no resgate anti-perda. Eles **nao estavam na arvore da main**
(nem na raiz, nem aqui), mas **ja estavam aplicados em producao**: o version de
cada um consta no ledger
`supabase/migrations/20261219091000_INF_baseline_webhook_events_mapa_ordem_e_ledger.sql`,
e os objetos correspondentes estao no baseline. Sao registro historico, nao
execucao.

Origem: varredura das 205 branches locais cruzada com o ledger de migrations.
Protocolo e evidence de cada branch em
`docs/estado/RESGATE-MIGRATIONS-FORA-DA-MAIN.md`.
