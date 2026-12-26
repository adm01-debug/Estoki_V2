# Views


## public.evento_fila_saude (view)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | não |
| opções |  |
| depende de | public.evento_destinos, public.evento_publicacao_falha, public.outbox, public.outbox_entregas |
| populada | n/a |
| comentário |  |


```sql
SELECT d.nome AS destino,
    d.ativo,
    count(*) FILTER (WHERE e.status = 'pendente'::text) AS pendentes,
    count(*) FILTER (WHERE (e.status = ANY (ARRAY['erro'::text, 'enviando'::text])) AND e.ultimo_erro IS NOT NULL) AS com_erro,
    count(*) FILTER (WHERE e.status = 'morto'::text) AS mortos,
    ( SELECT count(*) AS count
           FROM evento_publicacao_falha f
          WHERE f.motivo = 'sem_destino'::text) AS sem_destino,
    COALESCE(round(EXTRACT(epoch FROM now() - min(o.ocorrido_em) FILTER (WHERE e.status = ANY (ARRAY['pendente'::text, 'erro'::text, 'enviando'::text]))) / 60.0, 2), 0::numeric) AS idade_minutos
   FROM evento_destinos d
     LEFT JOIN outbox_entregas e ON e.destino = d.nome
     LEFT JOIN outbox o ON o.evento_id = e.evento_id
  GROUP BY d.nome, d.ativo;
```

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
