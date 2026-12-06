# public.job_queue

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `queue_name` | `text` | não | `'default'::text` |  |  |
| 3 | `job_type` | `text` | não |  |  |  |
| 4 | `payload` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 5 | `status` | `text` | não | `'pending'::text` |  |  |
| 6 | `priority` | `integer` | não | `0` |  |  |
| 7 | `attempts` | `integer` | não | `0` |  |  |
| 8 | `max_attempts` | `integer` | não | `3` |  |  |
| 9 | `scheduled_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `started_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `completed_at` | `timestamp with time zone` | sim |  |  |  |
| 12 | `worker_id` | `text` | sim |  |  |  |
| 13 | `result` | `jsonb` | sim |  |  |  |
| 14 | `error` | `text` | sim |  |  |  |
| 15 | `created_by` | `uuid` | sim |  |  |  |
| 16 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 17 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| job_queue_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| job_queue_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| job_queue_status_check | CHECK | `CHECK (status = ANY (ARRAY['pending'::text, 'processing'::text, 'completed'::text, 'failed'::text, 'cancelled'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_job_queue_created_by | btree | created_by | não | sim |  | `CREATE INDEX idx_job_queue_created_by ON public.job_queue USING btree (created_by)` |
| idx_job_queue_pending | btree | queue_name, priority, scheduled_at | não | sim | `(status = 'pending'::text)` | `CREATE INDEX idx_job_queue_pending ON public.job_queue USING btree (queue_name, priority DESC, scheduled_at) WHERE (status = 'pending'::text)` |
| idx_job_queue_status | btree | status, created_at | não | sim |  | `CREATE INDEX idx_job_queue_status ON public.job_queue USING btree (status, created_at DESC)` |
| job_queue_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX job_queue_pkey ON public.job_queue USING btree (id)` |


## Policies (RLS)

### `Admins can view all jobs`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Service role manages job_queue`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | service_role |
| USING | `true` |
| WITH CHECK | `true` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_job_queue_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | REFERENCES, SELECT, TRIGGER |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
