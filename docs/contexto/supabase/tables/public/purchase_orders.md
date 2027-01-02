# public.purchase_orders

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
| 2 | `order_number` | `text` | não |  |  |  |
| 3 | `supplier_id` | `uuid` | sim |  |  |  |
| 4 | `status` | `text` | sim | `'pending'::text` |  |  |
| 5 | `items` | `jsonb` | sim | `'[]'::jsonb` |  |  |
| 6 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 7 | `updated_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 8 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 9 | `total` | `numeric(14,2)` | não | `0` |  |  |
| 10 | `expected_delivery` | `date` | sim |  |  |  |
| 11 | `notes` | `text` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| purchase_orders_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| purchase_orders_status_check | CHECK | `CHECK (status = ANY (ARRAY['draft'::text, 'sent'::text, 'received'::text, 'cancelled'::text, 'pending'::text]))` |  |  | sim |
| purchase_orders_supplier_id_fkey | FOREIGN KEY | `FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| purchase_orders_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| purchase_orders_tenant_order_number_key | UNIQUE | `UNIQUE (tenant_id, order_number)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.receivings | receivings_purchase_order_id_fkey | purchase_order_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_purchase_orders_supplier_id | btree | supplier_id | não | sim |  | `CREATE INDEX idx_purchase_orders_supplier_id ON public.purchase_orders USING btree (supplier_id)` |
| idx_purchase_orders_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_purchase_orders_tenant_id ON public.purchase_orders USING btree (tenant_id)` |
| purchase_orders_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX purchase_orders_pkey ON public.purchase_orders USING btree (id)` |
| purchase_orders_tenant_order_number_key | btree | tenant_id, order_number | sim | sim |  | `CREATE UNIQUE INDEX purchase_orders_tenant_order_number_key ON public.purchase_orders USING btree (tenant_id, order_number)` |


## Policies (RLS)

### `Authenticated read purchase_orders`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `Staff delete purchase_orders`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK |  |

### `Staff insert purchase_orders`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Staff update purchase_orders`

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
| roles | public |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| tr_purchase_orders_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
