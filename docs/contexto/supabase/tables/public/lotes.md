# public.lotes

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 5 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `produto_id` | `uuid` | não |  |  |  |
| 3 | `numero_lote` | `text` | não |  |  |  |
| 4 | `data_fabricacao` | `date` | sim |  |  |  |
| 5 | `data_validade` | `date` | sim |  |  |  |
| 6 | `data_recebimento` | `date` | não | `CURRENT_DATE` |  |  |
| 7 | `quantidade_inicial` | `integer` | não |  |  |  |
| 8 | `quantidade_atual` | `integer` | não |  |  |  |
| 9 | `nf_entrada` | `text` | sim |  |  |  |
| 10 | `fornecedor` | `text` | sim |  |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `status` | `status_recebimento` | não | `'aguardando'::status_recebimento` |  |  |
| 14 | `quantidade_pedida` | `integer` | sim |  |  |  |
| 15 | `previsao_chegada` | `date` | sim |  |  |  |
| 16 | `pedido_compra` | `text` | sim |  |  |  |
| 17 | `observacoes_conferencia` | `text` | sim |  |  |  |
| 18 | `conferido_por` | `uuid` | sim |  |  |  |
| 19 | `data_conferencia` | `timestamp with time zone` | sim |  |  |  |
| 20 | `version` | `integer` | não | `1` |  |  |
| 21 | `warehouse_id` | `uuid` | sim |  |  |  |
| 22 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 23 | `volumes_conferencia` | `jsonb` | sim |  |  | Volumes da conferencia: [{id, qtdContada, integridade, conferido, handoffConfirmado}] (F724). |
| 24 | `supply_pedido_compra_id` | `text` | sim |  |  | Id da ordem de compra no Supply (pedidos.id), vindo do evento compra.emitida. |
| 25 | `champions_pedido_id` | `text` | sim |  |  | Id do pedido de venda no Champions (orders.id) que originou o item comprado. |
| 26 | `champions_item_id` | `text` | sim |  |  | Id do item do pedido no Champions (order_items.id): a triagem libera por item (N2). |
| 27 | `singu_fornecedor_id` | `text` | sim |  |  | Id do fornecedor no Singu (fornecedores.singu_company_id do Supply). |
| 28 | `peso_conferido_kg` | `numeric(12,3)` | sim |  |  | F136: peso aferido na balanca durante a conferencia de recebimento, em kg. |
| 29 | `tipo_embalagem` | `text` | sim |  |  | F136: embalagem usada no recebimento (caixa, pallet, fardo, saco, outro...). |
| 30 | `conferencia_contexto` | `jsonb` | sim |  |  | F136: retrato da conferencia (peso, embalagem, quantidade esperada/conferida) no momento do salvamento. |
| 31 | `quantidade_conferida` | `integer` | sim |  |  | F132: unidades contadas pelo conferente no recebimento. Separado de quantidade_atual, que e o saldo remanescente do lote. |
| 32 | `quantidade_lancada` | `integer` | sim |  |  | F291: quanto da contagem ja foi lancado em estoque_posicao por concluir_conferencia_lote. NULL = ainda nao passou por ela. |
| 33 | `recebido_em` | `timestamp with time zone` | sim |  |  | E356: momento em que a chegada foi registrada. `data_recebimento` nasce preenchida ate em lote so previsto. |
| 34 | `recebido_por` | `uuid` | sim |  |  | E356: quem registrou a chegada na doca. |
| 35 | `lote_origem_id` | `uuid` | sim |  |  | E356: aponta para o primeiro lote da compra. Preenchido no resto de uma chegada parcial e no lote importado que fechou a compra. |
| 36 | `nota_abatida` | `integer` | sim |  |  | E356: no lote criado pela importacao da nota, quantas pecas sairam dele porque chegaram pela compra. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ck_lotes_peso_conferido_nao_negativo | CHECK | `CHECK (peso_conferido_kg IS NULL OR peso_conferido_kg >= 0::numeric)` |  |  | sim |
| ck_lotes_qtd_atual_nao_negativa | CHECK | `CHECK (quantidade_atual >= 0)` |  |  | sim |
| ck_lotes_qtd_conferida_nao_negativa | CHECK | `CHECK (quantidade_conferida IS NULL OR quantidade_conferida >= 0)` |  |  | sim |
| ck_lotes_qtd_inicial_nao_negativa | CHECK | `CHECK (quantidade_inicial >= 0)` |  |  | sim |
| ck_lotes_qtd_lancada_nao_negativa | CHECK | `CHECK (quantidade_lancada IS NULL OR quantidade_lancada >= 0)` |  |  | sim |
| lotes_conferido_por_fkey | FOREIGN KEY | `FOREIGN KEY (conferido_por) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| lotes_lote_origem_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_origem_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| lotes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| lotes_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| lotes_recebido_por_fkey | FOREIGN KEY | `FOREIGN KEY (recebido_por) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| lotes_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| lotes_tenant_produto_numero_key | UNIQUE | `UNIQUE NULLS NOT DISTINCT (tenant_id, produto_id, numero_lote)` |  |  | sim |
| lotes_warehouse_id_fkey | FOREIGN KEY | `FOREIGN KEY (warehouse_id) REFERENCES armazens(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.ajustes_estoque | ajustes_estoque_lote_id_fkey | lote_id | NO ACTION |
| public.alertas_historico | alertas_historico_lote_id_fkey | lote_id | NO ACTION |
| public.aprovacoes_movimentacao | aprovacoes_movimentacao_lote_id_fkey | lote_id | NO ACTION |
| public.checkpoints_zona | checkpoints_zona_lote_id_fkey | lote_id | NO ACTION |
| public.custodia_transferencias | custodia_transferencias_lote_id_fkey | lote_id | NO ACTION |
| public.estoque_posicao | estoque_posicao_lote_id_fkey | lote_id | SET NULL |
| public.eventos_triagem | eventos_triagem_lote_id_fkey | lote_id | NO ACTION |
| public.inspecoes_qualidade | inspecoes_qualidade_lote_id_fkey | lote_id | CASCADE |
| public.inventario_contagens | inventario_contagens_lote_id_fkey | lote_id | NO ACTION |
| public.lotes | lotes_lote_origem_id_fkey | lote_origem_id | NO ACTION |
| public.ocorrencias_perda | ocorrencias_perda_lote_id_fkey | lote_id | NO ACTION |
| public.rastreamento_historico | rastreamento_historico_lote_id_fkey | lote_id | NO ACTION |
| public.recuperacao_materiais | recuperacao_materiais_lote_id_fkey | lote_id | NO ACTION |
| public.romaneio_itens | romaneio_itens_lote_id_fkey | lote_id | NO ACTION |
| public.serial_numbers | serial_numbers_lote_id_fkey | lote_id | CASCADE |
| public.setores_checkpoint | setores_checkpoint_lote_id_fkey | lote_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_lotes_com_saldo | btree | produto_id, data_validade | não | sim | `(quantidade_atual > 0)` | `CREATE INDEX idx_lotes_com_saldo ON public.lotes USING btree (produto_id, data_validade) WHERE (quantidade_atual > 0)` |
| idx_lotes_conferido_por | btree | conferido_por | não | sim |  | `CREATE INDEX idx_lotes_conferido_por ON public.lotes USING btree (conferido_por)` |
| idx_lotes_created_at | btree | created_at | não | sim |  | `CREATE INDEX idx_lotes_created_at ON public.lotes USING btree (created_at)` |
| idx_lotes_lote_origem_id | btree | lote_origem_id | não | sim |  | `CREATE INDEX idx_lotes_lote_origem_id ON public.lotes USING btree (lote_origem_id)` |
| idx_lotes_numero | btree | numero_lote | não | sim |  | `CREATE INDEX idx_lotes_numero ON public.lotes USING btree (numero_lote)` |
| idx_lotes_produto | btree | produto_id | não | sim |  | `CREATE INDEX idx_lotes_produto ON public.lotes USING btree (produto_id)` |
| idx_lotes_produto_id_numero_lote | btree | produto_id, numero_lote | não | sim |  | `CREATE INDEX idx_lotes_produto_id_numero_lote ON public.lotes USING btree (produto_id, numero_lote)` |
| idx_lotes_quantidade_conferida_nula | btree | tenant_id | não | sim | `((quantidade_conferida IS NULL) AND (status = 'conferido'::status_recebimento))` | `CREATE INDEX idx_lotes_quantidade_conferida_nula ON public.lotes USING btree (tenant_id) WHERE ((quantidade_conferida IS NULL) AND (status = 'conferido'::status_recebimento))` |
| idx_lotes_recebido_por | btree | recebido_por | não | sim |  | `CREATE INDEX idx_lotes_recebido_por ON public.lotes USING btree (recebido_por)` |
| idx_lotes_status_updated_at | btree | status, updated_at | não | sim |  | `CREATE INDEX idx_lotes_status_updated_at ON public.lotes USING btree (status, updated_at DESC)` |
| idx_lotes_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_lotes_tenant_id ON public.lotes USING btree (tenant_id)` |
| idx_lotes_updated_at | btree | updated_at | não | sim |  | `CREATE INDEX idx_lotes_updated_at ON public.lotes USING btree (updated_at DESC)` |
| idx_lotes_validade | btree | data_validade | não | sim |  | `CREATE INDEX idx_lotes_validade ON public.lotes USING btree (data_validade)` |
| idx_lotes_warehouse | btree | warehouse_id | não | sim |  | `CREATE INDEX idx_lotes_warehouse ON public.lotes USING btree (warehouse_id)` |
| lotes_compra_item_produto_uidx | btree | supply_pedido_compra_id, champions_item_id, produto_id | sim | sim | `((supply_pedido_compra_id IS NOT NULL) AND (champions_item_id IS NOT NULL) AND (lote_origem_id IS NULL))` | `CREATE UNIQUE INDEX lotes_compra_item_produto_uidx ON public.lotes USING btree (supply_pedido_compra_id, champions_item_id, produto_id) WHERE ((supply_pedido_compra_id IS NOT NULL) AND (champions_item_id IS NOT NULL) AND (lote_origem_id IS NULL))` |
| lotes_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX lotes_pkey ON public.lotes USING btree (id)` |
| lotes_tenant_produto_numero_key | btree | tenant_id, produto_id, numero_lote | sim | sim |  | `CREATE UNIQUE INDEX lotes_tenant_produto_numero_key ON public.lotes USING btree (tenant_id, produto_id, numero_lote) NULLS NOT DISTINCT` |


## Policies (RLS)

### `Admins and supervisors can insert lots`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Admins and supervisors can update lots`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK |  |

### `Authenticated users can view lots`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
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
| a2_publica_ocorrencia_aberta | AFTER | UPDATE | ROW | enabled | public.a2_publica_ocorrencia_aberta |
| a3_publica_recebimento_conferido | AFTER | UPDATE | ROW | enabled | public.a3_publica_recebimento_conferido |
| guarda_reconferencia_do_lote | BEFORE | UPDATE | ROW | enabled | public.guarda_reconferencia_do_lote |
| tr_lotes_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |
| trg_lotes_nota_pela_funcao | BEFORE | UPDATE | ROW | enabled | public.lotes_nota_pela_funcao |
| trg_lotes_version | BEFORE | UPDATE | ROW | enabled | public.increment_version |
| trigger_notificacao_lote_status | AFTER | UPDATE | ROW | enabled | public.trigger_notificacao_recebimento |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
