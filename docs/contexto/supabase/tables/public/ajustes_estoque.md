# public.ajustes_estoque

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
| 2 | `produto_id` | `uuid` | não |  |  |  |
| 3 | `lote_id` | `uuid` | sim |  |  |  |
| 4 | `posicao_id` | `uuid` | sim |  |  |  |
| 5 | `quantidade_anterior` | `integer` | não |  |  |  |
| 6 | `quantidade_nova` | `integer` | não |  |  |  |
| 7 | `diferenca` | `integer` | sim | `(quantidade_nova - quantidade_anterior)` | s |  |
| 8 | `motivo` | `text` | não |  |  |  |
| 9 | `observacoes` | `text` | sim |  |  |  |
| 10 | `status` | `text` | não | `'pendente'::text` |  |  |
| 11 | `operador_id` | `uuid` | não |  |  |  |
| 12 | `aprovado_por` | `uuid` | sim |  |  |  |
| 13 | `data_aprovacao` | `timestamp with time zone` | sim |  |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ajustes_estoque_aprovado_por_fkey | FOREIGN KEY | `FOREIGN KEY (aprovado_por) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| ajustes_estoque_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| ajustes_estoque_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| ajustes_estoque_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| ajustes_estoque_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id)` | NO ACTION | NO ACTION | sim |
| ajustes_estoque_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| ajustes_estoque_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| ck_ajustes_motivo | CHECK | `CHECK (motivo = ANY (ARRAY['perda'::text, 'quebra'::text, 'correcao'::text, 'inventario'::text, 'vencimento'::text]))` |  |  | sim |
| ck_ajustes_qtd | CHECK | `CHECK (quantidade_anterior >= 0 AND quantidade_nova >= 0)` |  |  | sim |
| ck_ajustes_status | CHECK | `CHECK (status = ANY (ARRAY['pendente'::text, 'aprovado'::text, 'rejeitado'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| ajustes_estoque_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX ajustes_estoque_pkey ON public.ajustes_estoque USING btree (id)` |
| idx_ajustes_estoque_aprovado_por | btree | aprovado_por | não | sim |  | `CREATE INDEX idx_ajustes_estoque_aprovado_por ON public.ajustes_estoque USING btree (aprovado_por)` |
| idx_ajustes_estoque_lote_id | btree | lote_id | não | sim |  | `CREATE INDEX idx_ajustes_estoque_lote_id ON public.ajustes_estoque USING btree (lote_id)` |
| idx_ajustes_estoque_operador_id | btree | operador_id | não | sim |  | `CREATE INDEX idx_ajustes_estoque_operador_id ON public.ajustes_estoque USING btree (operador_id)` |
| idx_ajustes_estoque_posicao_id | btree | posicao_id | não | sim |  | `CREATE INDEX idx_ajustes_estoque_posicao_id ON public.ajustes_estoque USING btree (posicao_id)` |
| idx_ajustes_estoque_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_ajustes_estoque_produto_id ON public.ajustes_estoque USING btree (produto_id)` |
| idx_ajustes_estoque_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_ajustes_estoque_tenant_id ON public.ajustes_estoque USING btree (tenant_id)` |
| idx_ajustes_pendentes | btree | created_at | não | sim | `(status = 'pendente'::text)` | `CREATE INDEX idx_ajustes_pendentes ON public.ajustes_estoque USING btree (created_at DESC) WHERE (status = 'pendente'::text)` |


## Policies (RLS)

### `Ajustes são visíveis para admins e supervisores`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| WITH CHECK |  |

### `Apenas admins e supervisores podem atualizar status de ajuste`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |

### `Qualquer operador autenticado pode criar pedido de ajuste`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `((( SELECT auth.uid() AS uid) = operador_id) AND (status = 'pendente'::text) AND (aprovado_por IS NULL))` |

### `Solicitante ve o proprio ajuste`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(auth.uid() = operador_id)` |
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
| trg_audit_ajustes_estoque | AFTER | INSERT OR DELETE OR UPDATE | ROW | enabled | public.audit_sensitive_row_change |
| trigger_aplicar_ajuste_estoque | AFTER | UPDATE | ROW | enabled | public.aplicar_ajuste_estoque |
| update_ajustes_estoque_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
