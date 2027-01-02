# public.produtos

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
| 2 | `sku` | `text` | não |  |  |  |
| 3 | `nome` | `text` | não |  |  |  |
| 4 | `descricao` | `text` | sim |  |  |  |
| 5 | `unidade` | `text` | sim | `'UN'::text` |  |  |
| 6 | `peso_unitario` | `numeric(10,3)` | sim |  |  |  |
| 7 | `volume_unitario` | `numeric(10,6)` | sim |  |  |  |
| 8 | `curva_abc` | `text` | sim | `'C'::text` |  |  |
| 9 | `giro_mensal` | `integer` | sim | `0` |  |  |
| 10 | `estoque_minimo` | `integer` | sim | `0` |  |  |
| 11 | `estoque_maximo` | `integer` | sim |  |  |  |
| 12 | `ponto_pedido` | `integer` | sim | `0` |  |  |
| 13 | `fornecedor_principal` | `text` | sim |  |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `barcode` | `text` | sim |  |  |  |
| 17 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  | Tenant dono da linha (WMS-9 fase 2). NULL so em linha legada. |
| 18 | `ativo` | `boolean` | não | `true` |  |  |
| 19 | `totvs_product_id` | `text` | sim |  |  | Codigo do produto no Protheus; usado pela acao sync_inventory da integration-totvs. |
| 20 | `ml_item_id` | `text` | sim |  |  | MLB id do anuncio; usado pela acao sync_products da integration-mercado-livre. |
| 21 | `ativo_origem` | `boolean` | sim |  |  | Situacao no catalogo mestre (Promo Gifts), gravada pela produtos-sync. So informa: nao desativa o produto aqui. Vazio = nao veio do catalogo. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| produtos_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| produtos_tenant_barcode_key | UNIQUE | `UNIQUE (tenant_id, barcode)` |  |  | sim |
| produtos_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| produtos_tenant_sku_key | UNIQUE | `UNIQUE NULLS NOT DISTINCT (tenant_id, sku)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.ajustes_estoque | ajustes_estoque_produto_id_fkey | produto_id | NO ACTION |
| public.alertas_historico | alertas_historico_produto_id_fkey | produto_id | SET NULL |
| public.aprovacoes_movimentacao | aprovacoes_movimentacao_produto_id_fkey | produto_id | NO ACTION |
| public.checkpoints_zona | checkpoints_zona_produto_id_fkey | produto_id | NO ACTION |
| public.custodia_transferencias | custodia_transferencias_produto_id_fkey | produto_id | NO ACTION |
| public.estoque_posicao | estoque_posicao_produto_id_fkey | produto_id | RESTRICT |
| public.eventos_picking | eventos_picking_produto_id_fkey | produto_id | NO ACTION |
| public.eventos_triagem | eventos_triagem_produto_id_fkey | produto_id | NO ACTION |
| public.inventario_contagens | inventario_contagens_produto_id_fkey | produto_id | NO ACTION |
| public.inventory_lots | inventory_lots_product_id_fkey | product_id | SET NULL |
| public.lotes | lotes_produto_id_fkey | produto_id | RESTRICT |
| public.ocorrencias_perda | ocorrencias_perda_produto_id_fkey | produto_id | NO ACTION |
| public.order_items | order_items_produto_id_fkey | produto_id | NO ACTION |
| public.quality_inspections | quality_inspections_product_id_fkey | product_id | NO ACTION |
| public.rastreamento_historico | rastreamento_historico_produto_id_fkey | produto_id | NO ACTION |
| public.receiving_items | receiving_items_product_id_fkey | product_id | SET NULL |
| public.recuperacao_materiais | recuperacao_materiais_produto_id_fkey | produto_id | NO ACTION |
| public.regras_ponto_pedido | regras_ponto_pedido_produto_id_fkey | produto_id | RESTRICT |
| public.reorder_suggestions | reorder_suggestions_product_id_fkey | product_id | RESTRICT |
| public.romaneio_itens | romaneio_itens_produto_id_fkey | produto_id | NO ACTION |
| public.serial_numbers | serial_numbers_produto_id_fkey | produto_id | RESTRICT |
| public.setores_checkpoint | setores_checkpoint_produto_id_fkey | produto_id | NO ACTION |
| public.stock_alerts | stock_alerts_product_id_fkey | product_id | NO ACTION |
| public.stock_movements | stock_movements_product_id_fkey | product_id | RESTRICT |
| public.tarefas | tarefas_produto_id_fkey | produto_id | NO ACTION |
| public.trocas_devolucoes | trocas_devolucoes_produto_id_fkey | produto_id | SET NULL |
| public.trocas_devolucoes | trocas_devolucoes_substituir_produto_id_fkey | substituir_produto_id | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_produtos_ativo | btree | ativo | não | sim | `ativo` | `CREATE INDEX idx_produtos_ativo ON public.produtos USING btree (ativo) WHERE ativo` |
| idx_produtos_barcode | btree | barcode | não | sim |  | `CREATE INDEX idx_produtos_barcode ON public.produtos USING btree (barcode)` |
| idx_produtos_curva | btree | curva_abc | não | sim |  | `CREATE INDEX idx_produtos_curva ON public.produtos USING btree (curva_abc)` |
| idx_produtos_nome | btree | nome | não | sim |  | `CREATE INDEX idx_produtos_nome ON public.produtos USING btree (nome)` |
| idx_produtos_sku | btree | sku | não | sim |  | `CREATE INDEX idx_produtos_sku ON public.produtos USING btree (sku)` |
| idx_produtos_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_produtos_tenant_id ON public.produtos USING btree (tenant_id)` |
| produtos_ml_item_id_uidx | btree | tenant_id, ml_item_id | sim | sim | `(ml_item_id IS NOT NULL)` | `CREATE UNIQUE INDEX produtos_ml_item_id_uidx ON public.produtos USING btree (tenant_id, ml_item_id) WHERE (ml_item_id IS NOT NULL)` |
| produtos_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX produtos_pkey ON public.produtos USING btree (id)` |
| produtos_tenant_barcode_key | btree | tenant_id, barcode | sim | sim |  | `CREATE UNIQUE INDEX produtos_tenant_barcode_key ON public.produtos USING btree (tenant_id, barcode)` |
| produtos_tenant_sku_key | btree | tenant_id, sku | sim | sim |  | `CREATE UNIQUE INDEX produtos_tenant_sku_key ON public.produtos USING btree (tenant_id, sku) NULLS NOT DISTINCT` |
| produtos_totvs_product_id_uidx | btree | tenant_id, totvs_product_id | sim | sim | `(totvs_product_id IS NOT NULL)` | `CREATE UNIQUE INDEX produtos_totvs_product_id_uidx ON public.produtos USING btree (tenant_id, totvs_product_id) WHERE (totvs_product_id IS NOT NULL)` |


## Policies (RLS)

### `Admins and supervisors can insert products`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Admins and supervisors can update products`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK |  |

### `Produtos: Leitura autenticados`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `Users can view products`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `produtos_delete_admin`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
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

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| tr_produtos_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |
| trg_versao_produtos | AFTER | INSERT OR UPDATE | ROW | enabled | public.registrar_versao_entidade |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
