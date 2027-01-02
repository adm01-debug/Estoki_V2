# public.posicoes_estoque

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
| 2 | `codigo` | `text` | não |  |  |  |
| 3 | `tipo` | `tipo_posicao` | não |  |  |  |
| 4 | `porta_palete` | `text` | sim |  |  |  |
| 5 | `secao` | `text` | sim |  |  |  |
| 6 | `nivel` | `text` | sim |  |  |  |
| 7 | `box` | `text` | sim |  |  |  |
| 8 | `status` | `status_posicao` | não | `'livre'::status_posicao` |  |  |
| 9 | `capacidade_kg` | `numeric(10,2)` | sim | `500` |  |  |
| 10 | `zona` | `text` | sim |  |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `bloqueado_por` | `uuid` | sim |  |  |  |
| 14 | `bloqueado_em` | `timestamp with time zone` | sim |  |  |  |
| 15 | `reservado_por` | `uuid` | sim |  |  |  |
| 16 | `reservado_em` | `timestamp with time zone` | sim |  |  |  |
| 17 | `warehouse_id` | `uuid` | sim |  |  |  |
| 18 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| posicoes_estoque_bloqueado_por_fkey | FOREIGN KEY | `FOREIGN KEY (bloqueado_por) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| posicoes_estoque_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| posicoes_estoque_reservado_por_fkey | FOREIGN KEY | `FOREIGN KEY (reservado_por) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| posicoes_estoque_tenant_codigo_key | UNIQUE | `UNIQUE NULLS NOT DISTINCT (tenant_id, codigo)` |  |  | sim |
| posicoes_estoque_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| posicoes_estoque_warehouse_id_fkey | FOREIGN KEY | `FOREIGN KEY (warehouse_id) REFERENCES armazens(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.ajustes_estoque | ajustes_estoque_posicao_id_fkey | posicao_id | NO ACTION |
| public.alertas_historico | alertas_historico_posicao_id_fkey | posicao_id | NO ACTION |
| public.aprovacoes_movimentacao | aprovacoes_movimentacao_posicao_id_fkey | posicao_id | NO ACTION |
| public.checkpoints_zona | checkpoints_zona_posicao_id_fkey | posicao_id | NO ACTION |
| public.estoque_posicao | estoque_posicao_posicao_id_fkey | posicao_id | CASCADE |
| public.eventos_picking | eventos_picking_posicao_id_fkey | posicao_id | NO ACTION |
| public.inventario_contagens | inventario_contagens_posicao_id_fkey | posicao_id | CASCADE |
| public.posicao_status_log | posicao_status_log_posicao_id_fkey | posicao_id | CASCADE |
| public.rastreamento_historico | rastreamento_historico_posicao_id_fkey | posicao_id | NO ACTION |
| public.serial_numbers | serial_numbers_posicao_id_fkey | posicao_id | SET NULL |
| public.tarefas | tarefas_posicao_destino_id_fkey | posicao_destino_id | NO ACTION |
| public.tarefas | tarefas_posicao_origem_id_fkey | posicao_origem_id | NO ACTION |
| public.trocas_devolucoes | trocas_devolucoes_posicao_retorno_id_fkey | posicao_retorno_id | SET NULL |
| public.trocas_devolucoes | trocas_devolucoes_posicao_substituto_id_fkey | posicao_substituto_id | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_posicoes_estoque_bloqueado_por | btree | bloqueado_por | não | sim |  | `CREATE INDEX idx_posicoes_estoque_bloqueado_por ON public.posicoes_estoque USING btree (bloqueado_por)` |
| idx_posicoes_estoque_codigo | btree | codigo | não | sim |  | `CREATE INDEX idx_posicoes_estoque_codigo ON public.posicoes_estoque USING btree (codigo)` |
| idx_posicoes_estoque_reservado_por | btree | reservado_por | não | sim |  | `CREATE INDEX idx_posicoes_estoque_reservado_por ON public.posicoes_estoque USING btree (reservado_por)` |
| idx_posicoes_estoque_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_posicoes_estoque_tenant_id ON public.posicoes_estoque USING btree (tenant_id)` |
| idx_posicoes_estoque_warehouse | btree | warehouse_id | não | sim |  | `CREATE INDEX idx_posicoes_estoque_warehouse ON public.posicoes_estoque USING btree (warehouse_id)` |
| idx_posicoes_livres | btree | zona, codigo | não | sim | `(status = 'livre'::status_posicao)` | `CREATE INDEX idx_posicoes_livres ON public.posicoes_estoque USING btree (zona, codigo) WHERE (status = 'livre'::status_posicao)` |
| idx_posicoes_mapa_ordem | btree | tenant_id, porta_palete, secao, nivel | não | sim |  | `CREATE INDEX idx_posicoes_mapa_ordem ON public.posicoes_estoque USING btree (tenant_id, porta_palete, secao, nivel)` |
| idx_posicoes_status | btree | status | não | sim |  | `CREATE INDEX idx_posicoes_status ON public.posicoes_estoque USING btree (status)` |
| idx_posicoes_tipo | btree | tipo | não | sim |  | `CREATE INDEX idx_posicoes_tipo ON public.posicoes_estoque USING btree (tipo)` |
| idx_posicoes_zona | btree | zona | não | sim |  | `CREATE INDEX idx_posicoes_zona ON public.posicoes_estoque USING btree (zona)` |
| posicoes_estoque_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX posicoes_estoque_pkey ON public.posicoes_estoque USING btree (id)` |
| posicoes_estoque_tenant_codigo_key | btree | tenant_id, codigo | sim | sim |  | `CREATE UNIQUE INDEX posicoes_estoque_tenant_codigo_key ON public.posicoes_estoque USING btree (tenant_id, codigo) NULLS NOT DISTINCT` |


## Policies (RLS)

### `Admins and supervisors can insert positions`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Admins and supervisors can manage positions`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Admins and supervisors can update positions`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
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
| tr_log_posicao_status | AFTER | UPDATE | ROW | enabled | public.log_posicao_status_change |
| tr_posicoes_estoque_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
