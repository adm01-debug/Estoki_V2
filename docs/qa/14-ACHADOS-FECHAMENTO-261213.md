# 14 — Reconciliação dos 511 achados de `03-ACHADOS.md`

Rodada de 13/12/2026 sobre `main@cb36da772`. Objetivo: provar que **nenhum** achado da auditoria
original ficou sem destino — nem correção, nem etapa, nem decisão registrada — e que os poucos que não
aparecem nos documentos de fechamento estão fechados por medição em produção.

## Método

1. `03-ACHADOS.md` foi partido por seção `## F### —` → **512** seções (511 IDs distintos + 1 duplicata de
   numeração).
2. Cada ID foi procurado, por expressão regular, no texto integral dos documentos de fechamento:
   `07-PLANO-300-ETAPAS.md` (as 300 etapas), `08-PROGRESSO-300-ETAPAS.md` (o que foi executado),
   `11-VERIFICACAO-ALTAS-2026-12-13.md` (as 58 Altas relidas no código),
   `09-BACKLOG-ACHADOS-SEM-ETAPA.md` (a seção "Resolvidos depois da auditoria") e `docs/pendencias/**`.
3. O que sobrou foi medido diretamente no código e na produção (`pg_class`, `pg_policies`,
   `cron.job_run_details`, `information_schema`).

## Resultado

| Medida                             | Número                         |
| ---------------------------------- | ------------------------------ |
| Achados em `03-ACHADOS.md`         | 512 seções / 511 IDs           |
| Citados em documento de fechamento | **507**                        |
| Não citados                        | **4** (F730, F731, F732, F733) |

## Os 4 não citados — todos medidos nesta rodada

### F733 (Crítica) — TRUNCATE para `authenticated` em 91 de 96 tabelas

**Fechado.** Medido agora em produção, nas **99** tabelas de `public`:

```sql
SELECT r, count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
CROSS JOIN (VALUES ('authenticated'),('anon')) v(r)
WHERE n.nspname='public' AND c.relkind='r' AND has_table_privilege(v.r, c.oid, 'TRUNCATE')
GROUP BY r;
-- 0 rows
```

Nenhuma tabela concede TRUNCATE a `authenticated` nem a `anon`. Escrita de `anon`
(`INSERT`/`UPDATE`/`DELETE`) também é **0 tabelas**. A migration de correção está no repositório
(`supabase/migrations/20261208090000_SEC_revoke_truncate_authenticated.sql`); o que falta é só o
registro no ledger, coberto pela #1015/#1018.

### F732 (Baixa) — `saved_filters` com tipo gerado desatualizado

**Fechado.** Produção tem 15 colunas (`id,user_id,created_at,updated_at,tenant_id,entity_type,name,filters,is_default,is_shared,description,icon,color,usage_count,last_used_at`) e
`src/integrations/supabase/types.ts` declara **exatamente as mesmas 15**, com a mesma nulabilidade no
`Row`/`Insert`/`Update`. O arquivo foi regerado depois da auditoria (etapa 181).

### F731 (Média) — histórico de migrations à frente do repositório

**Endereçado, aguardando o dono.** É o mesmo drift que a #1015 (baseline + 39 versões no ledger),
#1018 (`public.products` sai, `arquivo.products` entra) e #1019 (índices/FKs que existem em produção sem
histórico) resolvem. As três são DDL — Regra 8.

### F730 (Alta) — crons internos

**Metade caiu por medição; a outra metade é decisão do dono.**

Medido em `cron.job` / `cron.job_run_details`:

| Job                                  | Agenda         | Execuções | Última      | Estado    |
| ------------------------------------ | -------------- | --------- | ----------- | --------- |
| `db-health-check`                    | `@hourly`      | —         | 13/12 03:00 | succeeded |
| `produtos-sync-catalogo`             | `*/30 * * * *` | —         | 13/12 03:00 | succeeded |
| **`reorder-check-daily`**            | `30 6 * * *`   | **17**    | 12/12 06:30 | succeeded |
| `stock-alert-daily`                  | `45 6 * * *`   | 17        | 12/12 06:45 | succeeded |
| `alert-expiration-daily`             | `0 7 * * *`    | 17        | 12/12 07:00 | succeeded |
| `dashboard-mv-refresh`               | `20 7 * * *`   | —         | —           | succeeded |
| `calculate-kpis-hourly`              | `5 * * * *`    | —         | 13/12 03:05 | succeeded |
| `relatorios-agendados-enviar-hourly` | `10 * * * *`   | **145**   | 13/12 02:10 | succeeded |

O `reorder-check` **roda e grava**: `reorder_suggestions` tem 10 linhas e a mais recente é
`2026-12-12 06:30:04` — quatro segundos depois da execução do cron. A afirmação "nunca rodou por causa do
`verify_jwt`" não corresponde ao estado atual. `stock-alert` também grava: `alertas_historico` tem 1.314
linhas de `estoque_minimo`, a última em 12/12 06:45:04.

O que dependia do dono era a **`RESEND_API_KEY`** — sem ela o envio de e-mail dos relatórios agendados
não acontecia, embora o job do cron terminasse com `succeeded` (o cron só dispara o HTTP).
**Fechado em 14/12/2026:** `RESEND_API_KEY`, `RESEND_FROM` e `ALERT_EMAIL_TO` foram criados nos secrets,
`send-email-alert` foi redeployada com o remetente do dominio verificado e a entrega está provada (HTTP 200,
`last_event: delivered`, `relatorios-agendados-enviar` com `enviados: [2], falhas: []`).

## Conclusão

**511 de 511 achados têm destino registrado.** 507 aparecem nos documentos de fechamento; os 4 restantes
foram medidos agora — dois fechados por medição (F733, F732), um endereçado pelas PRs de baseline abertas
(F731) e um resolvido na parte técnica, restando só a decisão de negócio da `RESEND_API_KEY` (F730).
Nenhum achado da auditoria original ficou sem resposta.
