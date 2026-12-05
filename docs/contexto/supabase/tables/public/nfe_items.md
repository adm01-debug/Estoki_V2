# public.nfe_items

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
| 2 | `nfe_id` | `uuid` | sim |  |  |  |
| 3 | `product_code` | `text` | sim |  |  |  |
| 4 | `description` | `text` | sim |  |  |  |
| 5 | `quantity` | `numeric(15,4)` | sim | `0` |  |  |
| 6 | `unit_price` | `numeric(15,4)` | sim | `0` |  |  |
| 7 | `total` | `numeric(15,2)` | sim | `0` |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| nfe_items_nfe_id_fkey | FOREIGN KEY | `FOREIGN KEY (nfe_id) REFERENCES nfe_documents(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| nfe_items_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| nfe_items_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_nfe_items_nfe_id | btree | nfe_id | não | sim |  | `CREATE INDEX idx_nfe_items_nfe_id ON public.nfe_items USING btree (nfe_id)` |
| idx_nfe_items_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_nfe_items_tenant_id ON public.nfe_items USING btree (tenant_id)` |
| nfe_items_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX nfe_items_pkey ON public.nfe_items USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can manage nfe_items`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Admins and supervisors can view nfe_items`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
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

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
