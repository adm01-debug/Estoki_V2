# public.reorder_suggestions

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
| 2 | `product_id` | `uuid` | sim |  |  |  |
| 3 | `product_name` | `text` | sim |  |  |  |
| 4 | `sku` | `text` | sim |  |  |  |
| 5 | `current_stock` | `integer` | não | `0` |  |  |
| 6 | `reorder_point` | `integer` | não | `0` |  |  |
| 7 | `suggested_quantity` | `integer` | não | `0` |  |  |
| 8 | `supplier_id` | `uuid` | sim |  |  |  |
| 9 | `supplier_name` | `text` | sim |  |  |  |
| 10 | `estimated_delivery` | `date` | sim |  |  |  |
| 11 | `status` | `text` | não | `'pending'::text` |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| reorder_suggestions_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| reorder_suggestions_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| uq_reorder_tenant_product | UNIQUE | `UNIQUE (tenant_id, product_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_reorder_suggestions_product_id | btree | product_id | não | sim |  | `CREATE INDEX idx_reorder_suggestions_product_id ON public.reorder_suggestions USING btree (product_id)` |
| idx_reorder_suggestions_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_reorder_suggestions_tenant_id ON public.reorder_suggestions USING btree (tenant_id)` |
| reorder_suggestions_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX reorder_suggestions_pkey ON public.reorder_suggestions USING btree (id)` |
| uq_reorder_tenant_product | btree | tenant_id, product_id | sim | sim |  | `CREATE UNIQUE INDEX uq_reorder_tenant_product ON public.reorder_suggestions USING btree (tenant_id, product_id)` |


## Policies (RLS)

### `Authenticated users can manage reorder suggestions`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK | `true` |

### `Authenticated users can view reorder suggestions`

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

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
