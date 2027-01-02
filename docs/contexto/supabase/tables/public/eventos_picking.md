# public.eventos_picking

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `tarefa_id` | `uuid` | sim |  |  |  |
| 3 | `operador_id` | `uuid` | sim |  |  |  |
| 4 | `produto_id` | `uuid` | sim |  |  |  |
| 5 | `posicao_id` | `uuid` | sim |  |  |  |
| 6 | `quantidade_solicitada` | `integer` | não |  |  |  |
| 7 | `quantidade_separada` | `integer` | não |  |  |  |
| 8 | `correto` | `boolean` | sim | `true` |  |  |
| 9 | `data_inicio` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `data_fim` | `timestamp with time zone` | sim |  |  |  |
| 11 | `observacoes` | `text` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ck_eventos_picking_quantidades_nao_negativas | CHECK | `CHECK (quantidade_solicitada >= 0 AND quantidade_separada >= 0)` |  |  | sim |
| eventos_picking_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| eventos_picking_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| eventos_picking_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id)` | NO ACTION | NO ACTION | sim |
| eventos_picking_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| eventos_picking_tarefa_id_fkey | FOREIGN KEY | `FOREIGN KEY (tarefa_id) REFERENCES tarefas(id)` | NO ACTION | NO ACTION | sim |
| eventos_picking_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| eventos_picking_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX eventos_picking_pkey ON public.eventos_picking USING btree (id)` |
| idx_eventos_picking_operador_id | btree | operador_id | não | sim |  | `CREATE INDEX idx_eventos_picking_operador_id ON public.eventos_picking USING btree (operador_id)` |
| idx_eventos_picking_posicao_id | btree | posicao_id | não | sim |  | `CREATE INDEX idx_eventos_picking_posicao_id ON public.eventos_picking USING btree (posicao_id)` |
| idx_eventos_picking_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_eventos_picking_produto_id ON public.eventos_picking USING btree (produto_id)` |
| idx_eventos_picking_tarefa_id | btree | tarefa_id | não | sim |  | `CREATE INDEX idx_eventos_picking_tarefa_id ON public.eventos_picking USING btree (tarefa_id)` |
| idx_eventos_picking_tenant_data_inicio | btree | tenant_id, data_inicio | não | sim |  | `CREATE INDEX idx_eventos_picking_tenant_data_inicio ON public.eventos_picking USING btree (tenant_id, data_inicio DESC)` |
| idx_eventos_picking_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_eventos_picking_tenant_id ON public.eventos_picking USING btree (tenant_id)` |


## Policies (RLS)

### `Admins and supervisors can manage picking events`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Operators can insert own picking events`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(( SELECT auth.uid() AS uid) = operador_id)` |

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
