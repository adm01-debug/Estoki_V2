# public.receivings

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
| 2 | `receiving_number` | `text` | não |  |  |  |
| 3 | `purchase_order_id` | `uuid` | sim |  |  |  |
| 4 | `status` | `text` | sim | `'pending'::text` |  |  |
| 5 | `items` | `jsonb` | sim |  |  |  |
| 6 | `received_by` | `uuid` | sim |  |  |  |
| 7 | `confirmed_by` | `uuid` | sim |  |  |  |
| 8 | `confirmed_at` | `timestamp with time zone` | sim |  |  |  |
| 9 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 11 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| receivings_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| receivings_purchase_order_id_fkey | FOREIGN KEY | `FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id)` | NO ACTION | NO ACTION | sim |
| receivings_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| receivings_tenant_number_key | UNIQUE | `UNIQUE NULLS NOT DISTINCT (tenant_id, receiving_number)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.receiving_items | receiving_items_receiving_id_fkey | receiving_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_receivings_purchase_order_id | btree | purchase_order_id | não | sim |  | `CREATE INDEX idx_receivings_purchase_order_id ON public.receivings USING btree (purchase_order_id)` |
| idx_receivings_receiving_number | btree | receiving_number | não | sim |  | `CREATE INDEX idx_receivings_receiving_number ON public.receivings USING btree (receiving_number)` |
| idx_receivings_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_receivings_tenant_id ON public.receivings USING btree (tenant_id)` |
| receivings_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX receivings_pkey ON public.receivings USING btree (id)` |
| receivings_tenant_number_key | btree | tenant_id, receiving_number | sim | sim |  | `CREATE UNIQUE INDEX receivings_tenant_number_key ON public.receivings USING btree (tenant_id, receiving_number) NULLS NOT DISTINCT` |


## Policies (RLS)

### `Authenticated read receivings`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `Staff delete receivings`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK |  |

### `Staff insert receivings`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Staff update receivings`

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
| tr_receivings_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
