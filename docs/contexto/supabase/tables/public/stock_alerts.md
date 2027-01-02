# public.stock_alerts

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
| 2 | `product_id` | `uuid` | sim |  |  |  |
| 3 | `type` | `text` | não |  |  |  |
| 4 | `message` | `text` | sim |  |  |  |
| 5 | `severity` | `text` | não | `'warning'::text` |  |  |
| 6 | `status` | `text` | não | `'open'::text` |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| stock_alerts_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| stock_alerts_product_id_fkey | FOREIGN KEY | `FOREIGN KEY (product_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| stock_alerts_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_stock_alerts_product_id | btree | product_id | não | sim |  | `CREATE INDEX idx_stock_alerts_product_id ON public.stock_alerts USING btree (product_id)` |
| idx_stock_alerts_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_stock_alerts_tenant_id ON public.stock_alerts USING btree (tenant_id)` |
| stock_alerts_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX stock_alerts_pkey ON public.stock_alerts USING btree (id)` |


## Policies (RLS)

### `stock_alerts_escrita_por_papel`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)))` |
| WITH CHECK | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)))` |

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
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
