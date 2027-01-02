# public.agv_missions

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 5 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `device_id` | `uuid` | sim |  |  |  |
| 3 | `order_id` | `uuid` | sim |  |  |  |
| 4 | `mission_type` | `text` | não |  |  |  |
| 5 | `origem` | `text` | sim |  |  |  |
| 6 | `destino` | `text` | não |  |  |  |
| 7 | `nodes` | `jsonb` | não | `'[]'::jsonb` |  |  |
| 8 | `actions` | `jsonb` | não | `'[]'::jsonb` |  |  |
| 9 | `prioridade` | `integer` | não | `5` |  |  |
| 10 | `status` | `text` | não | `'queued'::text` |  |  |
| 11 | `progresso_pct` | `integer` | não | `0` |  |  |
| 12 | `error_message` | `text` | sim |  |  |  |
| 13 | `requested_by` | `uuid` | sim |  |  |  |
| 14 | `dispatched_at` | `timestamp with time zone` | sim |  |  |  |
| 15 | `started_at` | `timestamp with time zone` | sim |  |  |  |
| 16 | `completed_at` | `timestamp with time zone` | sim |  |  |  |
| 17 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 18 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 19 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| agv_missions_device_id_fkey | FOREIGN KEY | `FOREIGN KEY (device_id) REFERENCES agv_devices(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| agv_missions_mission_type_check | CHECK | `CHECK (mission_type = ANY (ARRAY['pickup'::text, 'dropoff'::text, 'transfer'::text, 'charge'::text, 'custom'::text]))` |  |  | sim |
| agv_missions_order_id_fkey | FOREIGN KEY | `FOREIGN KEY (order_id) REFERENCES orders(id)` | NO ACTION | NO ACTION | sim |
| agv_missions_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| agv_missions_prioridade_check | CHECK | `CHECK (prioridade >= 1 AND prioridade <= 10)` |  |  | sim |
| agv_missions_progresso_pct_check | CHECK | `CHECK (progresso_pct >= 0 AND progresso_pct <= 100)` |  |  | sim |
| agv_missions_requested_by_fkey | FOREIGN KEY | `FOREIGN KEY (requested_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| agv_missions_status_check | CHECK | `CHECK (status = ANY (ARRAY['queued'::text, 'dispatched'::text, 'running'::text, 'paused'::text, 'completed'::text, 'failed'::text, 'cancelled'::text]))` |  |  | sim |
| agv_missions_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| agv_missions_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX agv_missions_pkey ON public.agv_missions USING btree (id)` |
| idx_agv_missions_device | btree | device_id | não | sim |  | `CREATE INDEX idx_agv_missions_device ON public.agv_missions USING btree (device_id)` |
| idx_agv_missions_order | btree | order_id | não | sim | `(order_id IS NOT NULL)` | `CREATE INDEX idx_agv_missions_order ON public.agv_missions USING btree (order_id) WHERE (order_id IS NOT NULL)` |
| idx_agv_missions_order_id | btree | order_id | não | sim |  | `CREATE INDEX idx_agv_missions_order_id ON public.agv_missions USING btree (order_id)` |
| idx_agv_missions_requested_by | btree | requested_by | não | sim |  | `CREATE INDEX idx_agv_missions_requested_by ON public.agv_missions USING btree (requested_by)` |
| idx_agv_missions_status | btree | status, prioridade, created_at | não | sim |  | `CREATE INDEX idx_agv_missions_status ON public.agv_missions USING btree (status, prioridade DESC, created_at)` |
| idx_agv_missions_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_agv_missions_tenant_id ON public.agv_missions USING btree (tenant_id)` |


## Policies (RLS)

### `Admins deletam`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins/supervisores atualizam`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| WITH CHECK |  |

### `Autenticados criam missões`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `((requested_by = auth.uid()) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role))` |

### `Autenticados leem missões`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | public |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| agv_missions_updated | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
