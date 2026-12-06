# public.system_settings

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |
| 3 | `key` | `text` | não |  |  |  |
| 4 | `value` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 5 | `updated_by` | `uuid` | sim |  |  |  |
| 6 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 7 | `updated_at` | `timestamp with time zone` | sim | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| system_settings_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| system_settings_tenant_id_key_key | UNIQUE | `UNIQUE (tenant_id, key)` |  |  | sim |
| system_settings_updated_by_fkey | FOREIGN KEY | `FOREIGN KEY (updated_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_system_settings_updated_by | btree | updated_by | não | sim |  | `CREATE INDEX idx_system_settings_updated_by ON public.system_settings USING btree (updated_by)` |
| system_settings_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX system_settings_pkey ON public.system_settings USING btree (id)` |
| system_settings_tenant_id_key_key | btree | tenant_id, key | sim | sim |  | `CREATE UNIQUE INDEX system_settings_tenant_id_key_key ON public.system_settings USING btree (tenant_id, key)` |


## Policies (RLS)

### `system_settings_insert`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `((tenant_id = effective_tenant_id()) AND has_role(auth.uid(), 'admin'::app_role))` |

### `system_settings_select`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK |  |

### `system_settings_update`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `((tenant_id = effective_tenant_id()) AND has_role(auth.uid(), 'admin'::app_role))` |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_system_settings_updated_at | BEFORE | UPDATE | ROW | enabled | public.set_system_settings_updated_at |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
