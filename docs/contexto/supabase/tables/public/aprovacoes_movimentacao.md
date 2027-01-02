# public.aprovacoes_movimentacao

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
| 2 | `tipo` | `text` | não | `'ajuste'::text` |  |  |
| 3 | `produto_id` | `uuid` | sim |  |  |  |
| 4 | `lote_id` | `uuid` | sim |  |  |  |
| 5 | `posicao_id` | `uuid` | sim |  |  |  |
| 6 | `quantidade` | `integer` | não | `0` |  |  |
| 7 | `motivo` | `text` | sim |  |  |  |
| 8 | `solicitante_id` | `uuid` | não |  |  |  |
| 9 | `aprovador_id` | `uuid` | sim |  |  |  |
| 10 | `status` | `text` | não | `'pendente'::text` |  |  |
| 11 | `data_solicitacao` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `data_decisao` | `timestamp with time zone` | sim |  |  |  |
| 13 | `observacao_aprovador` | `text` | sim |  |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| aprovacoes_movimentacao_aprovador_id_fkey | FOREIGN KEY | `FOREIGN KEY (aprovador_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| aprovacoes_movimentacao_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| aprovacoes_movimentacao_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| aprovacoes_movimentacao_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id)` | NO ACTION | NO ACTION | sim |
| aprovacoes_movimentacao_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| aprovacoes_movimentacao_solicitante_id_fkey | FOREIGN KEY | `FOREIGN KEY (solicitante_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| aprovacoes_movimentacao_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| aprovacoes_movimentacao_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX aprovacoes_movimentacao_pkey ON public.aprovacoes_movimentacao USING btree (id)` |
| idx_aprovacoes_movimentacao_aprovador_id | btree | aprovador_id | não | sim |  | `CREATE INDEX idx_aprovacoes_movimentacao_aprovador_id ON public.aprovacoes_movimentacao USING btree (aprovador_id)` |
| idx_aprovacoes_movimentacao_lote_id | btree | lote_id | não | sim |  | `CREATE INDEX idx_aprovacoes_movimentacao_lote_id ON public.aprovacoes_movimentacao USING btree (lote_id)` |
| idx_aprovacoes_movimentacao_posicao_id | btree | posicao_id | não | sim |  | `CREATE INDEX idx_aprovacoes_movimentacao_posicao_id ON public.aprovacoes_movimentacao USING btree (posicao_id)` |
| idx_aprovacoes_movimentacao_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_aprovacoes_movimentacao_produto_id ON public.aprovacoes_movimentacao USING btree (produto_id)` |
| idx_aprovacoes_movimentacao_solicitante_id | btree | solicitante_id | não | sim |  | `CREATE INDEX idx_aprovacoes_movimentacao_solicitante_id ON public.aprovacoes_movimentacao USING btree (solicitante_id)` |
| idx_aprovacoes_movimentacao_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_aprovacoes_movimentacao_tenant_id ON public.aprovacoes_movimentacao USING btree (tenant_id)` |


## Policies (RLS)

### `Admins and supervisors can update approvals`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK |  |

### `Authenticated users can insert own approvals`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(( SELECT auth.uid() AS uid) = solicitante_id)` |

### `Users can view relevant approvals`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((solicitante_id = ( SELECT auth.uid() AS uid)) OR (aprovador_id = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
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
| trg_aplicar_aprovacao_movimentacao | AFTER | UPDATE | ROW | enabled | public.aplicar_aprovacao_movimentacao |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
