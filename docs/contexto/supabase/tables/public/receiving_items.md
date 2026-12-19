# public.receiving_items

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
| 2 | `receiving_id` | `uuid` | sim |  |  |  |
| 3 | `product_id` | `uuid` | sim |  |  |  |
| 4 | `expected_quantity` | `integer` | não |  |  |  |
| 5 | `received_quantity` | `integer` | sim | `0` |  |  |
| 6 | `lot_number` | `text` | sim |  |  |  |
| 7 | `expiration_date` | `date` | sim |  |  |  |
| 8 | `quality_status` | `text` | sim |  |  |  |
| 9 | `status` | `text` | sim | `'pending'::text` |  |  |
| 10 | `notes` | `text` | sim |  |  |  |
| 11 | `received_at` | `timestamp with time zone` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 13 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ck_receiving_items_quantidades_nao_negativas | CHECK | `CHECK (expected_quantity >= 0 AND (received_quantity IS NULL OR received_quantity >= 0))` |  |  | sim |
| receiving_items_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| receiving_items_product_id_fkey | FOREIGN KEY | `FOREIGN KEY (product_id) REFERENCES produtos(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| receiving_items_receiving_id_fkey | FOREIGN KEY | `FOREIGN KEY (receiving_id) REFERENCES receivings(id)` | NO ACTION | NO ACTION | sim |
| receiving_items_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_receiving_items_product_id | btree | product_id | não | sim |  | `CREATE INDEX idx_receiving_items_product_id ON public.receiving_items USING btree (product_id)` |
| idx_receiving_items_receiving_id | btree | receiving_id | não | sim |  | `CREATE INDEX idx_receiving_items_receiving_id ON public.receiving_items USING btree (receiving_id)` |
| idx_receiving_items_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_receiving_items_tenant_id ON public.receiving_items USING btree (tenant_id)` |
| receiving_items_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX receiving_items_pkey ON public.receiving_items USING btree (id)` |


## Policies (RLS)

### `Authenticated read receiving_items`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `Staff delete receiving_items`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK |  |

### `Staff insert receiving_items`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Staff update receiving_items`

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
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
