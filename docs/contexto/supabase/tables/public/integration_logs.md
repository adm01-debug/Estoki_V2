# public.integration_logs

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
| 2 | `integration` | `text` | não |  |  |  |
| 3 | `action` | `text` | não |  |  |  |
| 4 | `request` | `jsonb` | sim |  |  |  |
| 5 | `response` | `jsonb` | sim |  |  |  |
| 6 | `status` | `text` | sim |  |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| integration_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| integration_logs_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_integration_logs_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_integration_logs_tenant_id ON public.integration_logs USING btree (tenant_id)` |
| integration_logs_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX integration_logs_pkey ON public.integration_logs USING btree (id)` |


## Policies (RLS)

### `integration_logs_delete_do_tenant`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK |  |

### `integration_logs_escrita_do_tenant`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |

### `integration_logs_read_admin`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `integration_logs_update_do_tenant`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
