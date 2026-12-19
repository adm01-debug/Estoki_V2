# public.audit_log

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
| usada por views | public.mv_audit_daily |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `user_id` | `uuid` | sim |  |  |  |
| 3 | `user_email` | `text` | sim |  |  |  |
| 4 | `user_nome` | `text` | sim |  |  |  |
| 5 | `action` | `text` | não |  |  |  |
| 6 | `entity_type` | `text` | não |  |  |  |
| 7 | `entity_id` | `text` | sim |  |  |  |
| 8 | `entity_label` | `text` | sim |  |  |  |
| 9 | `old_values` | `jsonb` | sim |  |  |  |
| 10 | `new_values` | `jsonb` | sim |  |  |  |
| 11 | `ip_address` | `text` | sim |  |  |  |
| 12 | `user_agent` | `text` | sim |  |  |  |
| 13 | `metadata` | `jsonb` | sim | `'{}'::jsonb` |  |  |
| 14 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 15 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| audit_log_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| audit_log_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| audit_logs_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| audit_log_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX audit_log_pkey ON public.audit_log USING btree (id)` |
| brin_audit_log_created_at | brin | created_at | não | sim |  | `CREATE INDEX brin_audit_log_created_at ON public.audit_log USING brin (created_at) WITH (pages_per_range='32')` |
| idx_audit_log_created_at | btree | created_at | não | sim |  | `CREATE INDEX idx_audit_log_created_at ON public.audit_log USING btree (created_at DESC)` |
| idx_audit_log_entity | btree | entity_type, entity_id, created_at | não | sim |  | `CREATE INDEX idx_audit_log_entity ON public.audit_log USING btree (entity_type, entity_id, created_at DESC)` |
| idx_audit_log_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_audit_log_tenant_id ON public.audit_log USING btree (tenant_id)` |
| idx_audit_log_user_created | btree | user_id, created_at | não | sim |  | `CREATE INDEX idx_audit_log_user_created ON public.audit_log USING btree (user_id, created_at DESC)` |
| idx_audit_log_user_email | btree | user_email | não | sim |  | `CREATE INDEX idx_audit_log_user_email ON public.audit_log USING btree (user_email)` |
| idx_audit_logs_action | btree | action | não | sim |  | `CREATE INDEX idx_audit_logs_action ON public.audit_log USING btree (action)` |
| idx_audit_logs_entity_type | btree | entity_type | não | sim |  | `CREATE INDEX idx_audit_logs_entity_type ON public.audit_log USING btree (entity_type)` |
| idx_audit_logs_user_id | btree | user_id | não | sim |  | `CREATE INDEX idx_audit_logs_user_id ON public.audit_log USING btree (user_id)` |


## Policies (RLS)

### `Authenticated users can create own audit logs`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `((auth.uid() IS NOT NULL) AND (user_id = auth.uid()) AND (user_email IS NULL) AND (user_nome IS NULL) AND (ip_address IS NULL) AND (user_agent IS NULL))` |

### `Only service role can insert audit logs`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | service_role |
| USING |  |
| WITH CHECK | `true` |

### `Usuario autenticado insere a propria auditoria`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(auth.uid() = user_id)` |

### `View own or admin audit logs`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role))` |
| WITH CHECK |  |

### `audit_log_select_por_tenant`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | INSERT, SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
