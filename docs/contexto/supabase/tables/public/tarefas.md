# public.tarefas

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `onda_id` | `uuid` | sim |  |  |  |
| 3 | `tipo` | `tipo_tarefa` | não | `'separacao'::tipo_tarefa` |  |  |
| 4 | `status` | `status_tarefa` | não | `'pendente'::status_tarefa` |  |  |
| 5 | `prioridade` | `prioridade_tarefa` | não | `'media'::prioridade_tarefa` |  |  |
| 6 | `produto_id` | `uuid` | sim |  |  |  |
| 7 | `posicao_origem_id` | `uuid` | sim |  |  |  |
| 8 | `posicao_destino_id` | `uuid` | sim |  |  |  |
| 9 | `quantidade` | `integer` | não | `1` |  |  |
| 10 | `quantidade_executada` | `integer` | sim | `0` |  |  |
| 11 | `operador_id` | `uuid` | sim |  |  |  |
| 12 | `zona` | `text` | sim |  |  |  |
| 13 | `rota` | `text` | sim |  |  |  |
| 14 | `instrucoes` | `text` | sim |  |  |  |
| 15 | `observacoes` | `text` | sim |  |  |  |
| 16 | `data_atribuicao` | `timestamp with time zone` | sim |  |  |  |
| 17 | `data_inicio` | `timestamp with time zone` | sim |  |  |  |
| 18 | `data_conclusao` | `timestamp with time zone` | sim |  |  |  |
| 19 | `tempo_estimado_minutos` | `integer` | sim |  |  |  |
| 20 | `tempo_real_minutos` | `integer` | sim |  |  |  |
| 21 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 22 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 23 | `version` | `integer` | não | `1` |  |  |
| 24 | `warehouse_id` | `uuid` | sim |  |  |  |
| 25 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 26 | `cancelado_em` | `timestamp with time zone` | sim |  |  | Quando a tarefa foi cancelada por uma pessoa. |
| 27 | `cancelado_por` | `uuid` | sim |  |  | Quem cancelou a tarefa. |
| 28 | `motivo_cancelamento` | `text` | sim |  |  | Por que a tarefa foi cancelada. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ck_tarefas_quantidades_nao_negativas | CHECK | `CHECK (quantidade > 0 AND (quantidade_executada IS NULL OR quantidade_executada >= 0))` |  |  | sim |
| tarefas_cancelado_por_fkey | FOREIGN KEY | `FOREIGN KEY (cancelado_por) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| tarefas_onda_id_fkey | FOREIGN KEY | `FOREIGN KEY (onda_id) REFERENCES ondas_separacao(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| tarefas_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| tarefas_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| tarefas_posicao_destino_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_destino_id) REFERENCES posicoes_estoque(id)` | NO ACTION | NO ACTION | sim |
| tarefas_posicao_origem_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_origem_id) REFERENCES posicoes_estoque(id)` | NO ACTION | NO ACTION | sim |
| tarefas_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| tarefas_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| tarefas_warehouse_id_fkey | FOREIGN KEY | `FOREIGN KEY (warehouse_id) REFERENCES armazens(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.eventos_picking | eventos_picking_tarefa_id_fkey | tarefa_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_tarefas_cancelado_por | btree | cancelado_por | não | sim |  | `CREATE INDEX idx_tarefas_cancelado_por ON public.tarefas USING btree (cancelado_por)` |
| idx_tarefas_created_at | btree | created_at | não | sim |  | `CREATE INDEX idx_tarefas_created_at ON public.tarefas USING btree (created_at)` |
| idx_tarefas_onda_id | btree | onda_id | não | sim |  | `CREATE INDEX idx_tarefas_onda_id ON public.tarefas USING btree (onda_id)` |
| idx_tarefas_operador | btree | operador_id | não | sim | `(operador_id IS NOT NULL)` | `CREATE INDEX idx_tarefas_operador ON public.tarefas USING btree (operador_id) WHERE (operador_id IS NOT NULL)` |
| idx_tarefas_operador_id | btree | operador_id | não | sim |  | `CREATE INDEX idx_tarefas_operador_id ON public.tarefas USING btree (operador_id)` |
| idx_tarefas_operador_status_updated | btree | operador_id, status, updated_at | não | sim |  | `CREATE INDEX idx_tarefas_operador_status_updated ON public.tarefas USING btree (operador_id, status, updated_at DESC)` |
| idx_tarefas_pendentes | btree | operador_id, prioridade, created_at | não | sim | `(status = ANY (ARRAY['pendente'::status_tarefa, 'em_andamento'::status_tarefa]))` | `CREATE INDEX idx_tarefas_pendentes ON public.tarefas USING btree (operador_id, prioridade, created_at DESC) WHERE (status = ANY (ARRAY['pendente'::status_tarefa, 'em_andamento'::status_tarefa]))` |
| idx_tarefas_posicao_destino_id | btree | posicao_destino_id | não | sim |  | `CREATE INDEX idx_tarefas_posicao_destino_id ON public.tarefas USING btree (posicao_destino_id)` |
| idx_tarefas_posicao_origem_id | btree | posicao_origem_id | não | sim |  | `CREATE INDEX idx_tarefas_posicao_origem_id ON public.tarefas USING btree (posicao_origem_id)` |
| idx_tarefas_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_tarefas_produto_id ON public.tarefas USING btree (produto_id)` |
| idx_tarefas_status_created_at | btree | status, created_at | não | sim |  | `CREATE INDEX idx_tarefas_status_created_at ON public.tarefas USING btree (status, created_at)` |
| idx_tarefas_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_tarefas_tenant_id ON public.tarefas USING btree (tenant_id)` |
| idx_tarefas_warehouse | btree | warehouse_id | não | sim |  | `CREATE INDEX idx_tarefas_warehouse ON public.tarefas USING btree (warehouse_id)` |
| tarefas_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX tarefas_pkey ON public.tarefas USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can manage tasks`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Operators can update own tasks`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(operador_id = ( SELECT auth.uid() AS uid))` |
| WITH CHECK | `(operador_id = ( SELECT auth.uid() AS uid))` |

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
| trg_tarefas_version | BEFORE | UPDATE | ROW | enabled | public.increment_version |
| trigger_xp_on_tarefa_complete | AFTER | INSERT OR UPDATE | ROW | enabled | public.trigger_xp_tarefa_completa |
| update_tarefas_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
