# public.reorder_suggestions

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
| 13 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 14 | `quantidade_ajustada` | `integer` | sim |  |  | Quantidade que o comprador pediu de fato (pode diferir do sugerido pelo sistema). |
| 15 | `preco_unitario` | `numeric(14,4)` | sim |  |  | Preco unitario que o comprador digitou para a sugestao. |
| 16 | `decidido_por` | `uuid` | sim |  |  | Usuario que aprovou ou ignorou a sugestao. Nulo = decisao anterior a este controle ou feita por rotina. |
| 17 | `decidido_em` | `timestamp with time zone` | sim |  |  | Momento da decisao. Nulo enquanto a sugestao estiver pendente. |
| 18 | `observacao` | `text` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| reorder_suggestions_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| reorder_suggestions_product_id_fkey | FOREIGN KEY | `FOREIGN KEY (product_id) REFERENCES produtos(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| reorder_suggestions_supplier_id_fkey | FOREIGN KEY | `FOREIGN KEY (supplier_id) REFERENCES suppliers(id)` | NO ACTION | NO ACTION | sim |
| reorder_suggestions_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.historico_reposicao | historico_reposicao_suggestion_id_fkey | suggestion_id | RESTRICT |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_reorder_suggestions_product_id | btree | product_id | não | sim |  | `CREATE INDEX idx_reorder_suggestions_product_id ON public.reorder_suggestions USING btree (product_id)` |
| idx_reorder_suggestions_supplier_id | btree | supplier_id | não | sim |  | `CREATE INDEX idx_reorder_suggestions_supplier_id ON public.reorder_suggestions USING btree (supplier_id)` |
| idx_reorder_suggestions_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_reorder_suggestions_tenant_id ON public.reorder_suggestions USING btree (tenant_id)` |
| reorder_suggestions_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX reorder_suggestions_pkey ON public.reorder_suggestions USING btree (id)` |
| uq_reorder_tenant_product_uidx | btree | tenant_id, product_id | sim | sim |  | `CREATE UNIQUE INDEX uq_reorder_tenant_product_uidx ON public.reorder_suggestions USING btree (tenant_id, product_id) NULLS NOT DISTINCT` |


## Policies (RLS)

### `reorder_suggestions_escrita_por_papel`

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

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_reorder_gravar_historico | AFTER | INSERT OR UPDATE | ROW | enabled | public.reorder_gravar_historico |
| trg_reorder_registrar_decisao | BEFORE | INSERT OR UPDATE | ROW | enabled | public.reorder_registrar_decisao |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
