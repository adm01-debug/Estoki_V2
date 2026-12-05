# public.products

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
| 2 | `sku` | `text` | não |  |  |  |
| 3 | `name` | `text` | não |  |  |  |
| 4 | `stock_quantity` | `integer` | sim | `0` |  |  |
| 5 | `quality_status` | `text` | sim | `'pending'::text` |  |  |
| 6 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 7 | `updated_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 8 | `supplier_id` | `uuid` | sim |  |  |  |
| 9 | `current_stock` | `integer` | não | `0` |  |  |
| 10 | `reorder_point` | `integer` | não | `0` |  |  |
| 11 | `reorder_quantity` | `integer` | não | `0` |  |  |
| 12 | `min_stock` | `integer` | não | `0` |  |  |
| 13 | `safety_stock` | `integer` | não | `0` |  |  |
| 14 | `avg_daily_sales` | `integer` | não | `0` |  |  |
| 15 | `min_order_qty` | `integer` | não | `1` |  |  |
| 16 | `active` | `boolean` | não | `true` |  |  |
| 17 | `category` | `text` | sim |  |  |  |
| 18 | `totvs_product_id` | `text` | sim |  |  |  |
| 19 | `ml_item_id` | `text` | sim |  |  |  |
| 20 | `erp_product_id` | `text` | sim |  |  |  |
| 21 | `external_ref` | `text` | sim |  |  |  |
| 22 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  | Tenant dono da linha (etapa 071). NOT NULL com DEFAULT effective_tenant_id(), igual as 72 tabelas da Fase 2. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| fk_products_supplier | FOREIGN KEY | `FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| products_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| products_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| products_tenant_sku_key | UNIQUE | `UNIQUE NULLS NOT DISTINCT (tenant_id, sku)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.inventory_lots | inventory_lots_product_id_fkey | product_id | NO ACTION |
| public.receiving_items | receiving_items_product_id_fkey | product_id | NO ACTION |
| public.stock_movements | stock_movements_product_id_fkey | product_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_products_sku | btree | sku | não | sim |  | `CREATE INDEX idx_products_sku ON public.products USING btree (sku)` |
| idx_products_supplier_id | btree | supplier_id | não | sim |  | `CREATE INDEX idx_products_supplier_id ON public.products USING btree (supplier_id)` |
| idx_products_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_products_tenant_id ON public.products USING btree (tenant_id)` |
| products_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX products_pkey ON public.products USING btree (id)` |
| products_tenant_sku_key | btree | tenant_id, sku | sim | sim |  | `CREATE UNIQUE INDEX products_tenant_sku_key ON public.products USING btree (tenant_id, sku) NULLS NOT DISTINCT` |


## Policies (RLS)

### `Authenticated read products`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `Staff delete products`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK |  |

### `Staff insert products`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Staff update products`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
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
