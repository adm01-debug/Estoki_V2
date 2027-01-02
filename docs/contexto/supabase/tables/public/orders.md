# public.orders

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `codigo` | `text` | não |  |  |  |
| 3 | `cliente_id` | `uuid` | sim |  |  |  |
| 4 | `cliente_nome` | `text` | não |  |  |  |
| 5 | `status` | `order_status` | sim | `'pendente'::order_status` |  |  |
| 6 | `prioridade` | `integer` | sim | `1` |  |  |
| 7 | `data_prometida` | `date` | sim |  |  |  |
| 8 | `observacoes` | `text` | sim |  |  |  |
| 9 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 11 | `warehouse_id` | `uuid` | sim |  |  |  |
| 12 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 13 | `shipment_id` | `uuid` | sim |  |  |  |
| 14 | `tracking_number` | `text` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| orders_cliente_id_fkey | FOREIGN KEY | `FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| orders_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| orders_shipment_id_fkey | FOREIGN KEY | `FOREIGN KEY (shipment_id) REFERENCES shipments(id)` | NO ACTION | NO ACTION | sim |
| orders_tenant_codigo_key | UNIQUE | `UNIQUE NULLS NOT DISTINCT (tenant_id, codigo)` |  |  | sim |
| orders_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| orders_warehouse_id_fkey | FOREIGN KEY | `FOREIGN KEY (warehouse_id) REFERENCES armazens(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.agv_missions | agv_missions_order_id_fkey | order_id | NO ACTION |
| public.order_items | order_items_order_id_fkey | order_id | CASCADE |
| public.shipments | shipments_order_id_fkey | order_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_orders_cliente_id | btree | cliente_id | não | sim |  | `CREATE INDEX idx_orders_cliente_id ON public.orders USING btree (cliente_id)` |
| idx_orders_codigo | btree | codigo | não | sim |  | `CREATE INDEX idx_orders_codigo ON public.orders USING btree (codigo)` |
| idx_orders_shipment_id | btree | shipment_id | não | sim |  | `CREATE INDEX idx_orders_shipment_id ON public.orders USING btree (shipment_id)` |
| idx_orders_status | btree | status | não | sim |  | `CREATE INDEX idx_orders_status ON public.orders USING btree (status)` |
| idx_orders_status_created_at | btree | status, created_at | não | sim |  | `CREATE INDEX idx_orders_status_created_at ON public.orders USING btree (status, created_at DESC)` |
| idx_orders_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_orders_tenant_id ON public.orders USING btree (tenant_id)` |
| idx_orders_warehouse | btree | warehouse_id | não | sim |  | `CREATE INDEX idx_orders_warehouse ON public.orders USING btree (warehouse_id)` |
| orders_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX orders_pkey ON public.orders USING btree (id)` |
| orders_tenant_codigo_key | btree | tenant_id, codigo | sim | sim |  | `CREATE UNIQUE INDEX orders_tenant_codigo_key ON public.orders USING btree (tenant_id, codigo) NULLS NOT DISTINCT` |


## Policies (RLS)

### `Gestão para supervisores e admins`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |

### `Staff can view orders`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'operador'::app_role))` |
| WITH CHECK |  |

### `filial_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` |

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
| trg_audit_orders | AFTER | INSERT OR DELETE OR UPDATE | ROW | enabled | public.audit_sensitive_row_change |
| update_orders_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
