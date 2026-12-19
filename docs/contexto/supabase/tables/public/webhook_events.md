# public.webhook_events

> Eventos de webhook de ENTRADA: idempotencia por (source, external_id), estado do processamento e auditoria do payload cru. Escrita so por service_role; leitura so por admin. Ver docs/adr/0002-webhooks.md.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `source` | `text` | não |  |  |  |
| 3 | `external_id` | `text` | sim |  |  |  |
| 4 | `event_type` | `text` | não |  |  |  |
| 5 | `payload` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 6 | `processed_at` | `timestamp with time zone` | sim |  |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `version` | `text` | não | `'v1'::text` |  |  |
| 9 | `signature_valid` | `boolean` | sim |  |  |  |
| 10 | `status` | `text` | não | `'recebido'::text` |  |  |
| 11 | `erro` | `text` | sim |  |  |  |
| 12 | `tentativas` | `integer` | não | `0` |  |  |
| 13 | `recebido_em` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `processado_em` | `timestamp with time zone` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| webhook_events_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| webhook_events_status_check | CHECK | `CHECK (status = ANY (ARRAY['recebido'::text, 'processado'::text, 'erro'::text, 'ignorado'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_webhook_events_source_created | btree | source, created_at | não | sim |  | `CREATE INDEX idx_webhook_events_source_created ON public.webhook_events USING btree (source, created_at DESC)` |
| webhook_events_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX webhook_events_pkey ON public.webhook_events USING btree (id)` |
| webhook_events_source_external_id_key | btree | source, external_id | sim | sim | `(external_id IS NOT NULL)` | `CREATE UNIQUE INDEX webhook_events_source_external_id_key ON public.webhook_events USING btree (source, external_id) WHERE (external_id IS NOT NULL)` |
| webhook_events_source_external_id_uidx | btree | source, external_id | sim | sim |  | `CREATE UNIQUE INDEX webhook_events_source_external_id_uidx ON public.webhook_events USING btree (source, external_id)` |
| webhook_events_source_recebido_em_idx | btree | source, recebido_em | não | sim |  | `CREATE INDEX webhook_events_source_recebido_em_idx ON public.webhook_events USING btree (source, recebido_em DESC)` |
| webhook_events_status_idx | btree | status | não | sim |  | `CREATE INDEX webhook_events_status_idx ON public.webhook_events USING btree (status)` |


## Policies (RLS)

### `webhook_events_leitura_admin`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `webhook_events_select_admin`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `webhook_events_sem_escrita_de_usuario`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | anon, authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `false` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
