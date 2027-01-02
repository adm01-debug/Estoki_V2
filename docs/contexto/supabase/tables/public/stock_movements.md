# public.stock_movements

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 6 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `product_id` | `uuid` | sim |  |  |  |
| 3 | `quantity` | `integer` | não |  |  |  |
| 4 | `type` | `text` | não |  |  |  |
| 5 | `from_location` | `uuid` | sim |  |  |  |
| 6 | `to_location` | `uuid` | sim |  |  |  |
| 7 | `user_id` | `uuid` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 9 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ck_stock_movements_quantity_positiva | CHECK | `CHECK (quantity > 0)` |  |  | sim |
| stock_movements_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| stock_movements_product_id_fkey | FOREIGN KEY | `FOREIGN KEY (product_id) REFERENCES produtos(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| stock_movements_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| stock_movements_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_stock_movements_created_at | btree | created_at | não | sim |  | `CREATE INDEX idx_stock_movements_created_at ON public.stock_movements USING btree (created_at DESC)` |
| idx_stock_movements_product_date | btree | product_id, created_at | não | sim |  | `CREATE INDEX idx_stock_movements_product_date ON public.stock_movements USING btree (product_id, created_at DESC)` |
| idx_stock_movements_product_id | btree | product_id | não | sim |  | `CREATE INDEX idx_stock_movements_product_id ON public.stock_movements USING btree (product_id)` |
| idx_stock_movements_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_stock_movements_tenant_id ON public.stock_movements USING btree (tenant_id)` |
| idx_stock_movements_user_id | btree | user_id | não | sim |  | `CREATE INDEX idx_stock_movements_user_id ON public.stock_movements USING btree (user_id)` |
| stock_movements_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX stock_movements_pkey ON public.stock_movements USING btree (id)` |


## Policies (RLS)

### `Authenticated read stock_movements`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `Staff delete stock_movements`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK |  |

### `Staff insert stock_movements`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Staff update stock_movements`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `stock_movements_sem_delete`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | RESTRICTIVE |
| roles | anon, authenticated |
| USING | `false` |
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
| authenticated | INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
