# public.inventory_lots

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
| 2 | `batch_number` | `text` | não |  |  |  |
| 3 | `product_id` | `uuid` | sim |  |  |  |
| 4 | `quantity` | `integer` | sim | `0` |  |  |
| 5 | `location` | `uuid` | sim |  |  |  |
| 6 | `status` | `text` | sim | `'active'::text` |  |  |
| 7 | `received_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 8 | `metadata` | `jsonb` | sim | `'{}'::jsonb` |  |  |
| 9 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 10 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| inventory_lots_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| inventory_lots_product_id_fkey | FOREIGN KEY | `FOREIGN KEY (product_id) REFERENCES products(id)` | NO ACTION | NO ACTION | sim |
| inventory_lots_tenant_batch_key | UNIQUE | `UNIQUE NULLS NOT DISTINCT (tenant_id, batch_number)` |  |  | sim |
| inventory_lots_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_inventory_lots_batch_number | btree | batch_number | não | sim |  | `CREATE INDEX idx_inventory_lots_batch_number ON public.inventory_lots USING btree (batch_number)` |
| idx_inventory_lots_product_id | btree | product_id | não | sim |  | `CREATE INDEX idx_inventory_lots_product_id ON public.inventory_lots USING btree (product_id)` |
| idx_inventory_lots_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_inventory_lots_tenant_id ON public.inventory_lots USING btree (tenant_id)` |
| inventory_lots_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX inventory_lots_pkey ON public.inventory_lots USING btree (id)` |
| inventory_lots_tenant_batch_key | btree | tenant_id, batch_number | sim | sim |  | `CREATE UNIQUE INDEX inventory_lots_tenant_batch_key ON public.inventory_lots USING btree (tenant_id, batch_number) NULLS NOT DISTINCT` |


## Policies (RLS)

### `Authenticated read inventory_lots`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `Staff delete inventory_lots`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK |  |

### `Staff insert inventory_lots`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Staff update inventory_lots`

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

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
