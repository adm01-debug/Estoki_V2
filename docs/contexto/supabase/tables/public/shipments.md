# public.shipments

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
| 2 | `tracking_number` | `text` | não |  |  |  |
| 3 | `carrier` | `text` | sim |  |  |  |
| 4 | `current_status` | `text` | sim |  |  |  |
| 5 | `last_tracking_update` | `timestamp with time zone` | sim |  |  |  |
| 6 | `tracking_events` | `jsonb` | sim | `'[]'::jsonb` |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 10 | `order_id` | `uuid` | sim |  |  |  |
| 11 | `carrier_id` | `uuid` | sim |  |  |  |
| 12 | `service_type` | `text` | sim |  |  |  |
| 13 | `status` | `text` | sim |  |  |  |
| 14 | `label_data` | `jsonb` | sim |  |  |  |
| 15 | `total_weight` | `numeric(10,3)` | sim |  |  |  |
| 16 | `total_volume` | `numeric(10,4)` | sim |  |  |  |
| 17 | `shipped_at` | `timestamp with time zone` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| shipments_order_id_fkey | FOREIGN KEY | `FOREIGN KEY (order_id) REFERENCES orders(id)` | NO ACTION | NO ACTION | sim |
| shipments_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| shipments_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| shipments_tracking_number_key | UNIQUE | `UNIQUE (tracking_number)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.orders | orders_shipment_id_fkey | shipment_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_shipments_order_id | btree | order_id | não | sim |  | `CREATE INDEX idx_shipments_order_id ON public.shipments USING btree (order_id)` |
| idx_shipments_status | btree | status | não | sim |  | `CREATE INDEX idx_shipments_status ON public.shipments USING btree (status)` |
| idx_shipments_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_shipments_tenant_id ON public.shipments USING btree (tenant_id)` |
| shipments_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX shipments_pkey ON public.shipments USING btree (id)` |
| shipments_tracking_number_key | btree | tracking_number | sim | sim |  | `CREATE UNIQUE INDEX shipments_tracking_number_key ON public.shipments USING btree (tracking_number)` |


## Policies (RLS)

### `shipments_delete_admin`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `shipments_insert_tenant`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role)))` |

### `shipments_select_tenant`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role)))` |
| WITH CHECK |  |

### `shipments_update_tenant`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role)))` |
| WITH CHECK | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role)))` |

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
| tr_shipments_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
