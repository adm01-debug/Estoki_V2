# Views


## public.mv_alertas_severidade (materialized)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | n/a |
| opções |  |
| depende de | public.alertas_historico |
| populada | sim |
| comentário |  |


```sql
SELECT date_trunc('day'::text, created_at)::date AS dia,
    severidade,
    tipo,
    status,
    count(*) AS total
   FROM alertas_historico
  WHERE created_at >= (now() - '90 days'::interval)
  GROUP BY (date_trunc('day'::text, created_at)::date), severidade, tipo, status;
```

## public.mv_audit_daily (materialized)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | n/a |
| opções |  |
| depende de | public.audit_log |
| populada | sim |
| comentário |  |


```sql
SELECT date_trunc('day'::text, created_at)::date AS dia,
    entity_type,
    action,
    count(*) AS total,
    count(DISTINCT user_id) AS usuarios_distintos
   FROM audit_log
  WHERE created_at >= (now() - '90 days'::interval)
  GROUP BY (date_trunc('day'::text, created_at)::date), entity_type, action;
```

## public.mv_notificacoes_tipo (materialized)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | n/a |
| opções |  |
| depende de | public.notificacoes |
| populada | sim |
| comentário |  |


```sql
SELECT date_trunc('day'::text, created_at)::date AS dia,
    tipo,
    count(*) AS enviadas,
    count(*) FILTER (WHERE lida) AS lidas,
    round(100.0 * count(*) FILTER (WHERE lida)::numeric / NULLIF(count(*), 0)::numeric, 2) AS taxa_leitura_pct
   FROM notificacoes
  WHERE created_at >= (now() - '90 days'::interval)
  GROUP BY (date_trunc('day'::text, created_at)::date), tipo;
```
