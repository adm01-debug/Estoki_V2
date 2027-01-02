# public.rastreamento_historico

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
| 2 | `produto_id` | `uuid` | sim |  |  |  |
| 3 | `lote_id` | `uuid` | sim |  |  |  |
| 4 | `posicao_id` | `uuid` | sim |  |  |  |
| 5 | `tipo_evento` | `tipo_evento_rastreamento` | não |  |  |  |
| 6 | `descricao` | `text` | não |  |  |  |
| 7 | `detalhes` | `jsonb` | sim |  |  |  |
| 8 | `quantidade` | `integer` | sim |  |  |  |
| 9 | `documento_referencia` | `text` | sim |  |  |  |
| 10 | `operador_id` | `uuid` | sim |  |  |  |
| 11 | `data_evento` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `localizacao` | `text` | sim |  |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `setor_atual` | `text` | sim |  |  |  |
| 15 | `status_timeline` | `text` | sim |  |  |  |
| 16 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| rastreamento_historico_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| rastreamento_historico_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| rastreamento_historico_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| rastreamento_historico_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id)` | NO ACTION | NO ACTION | sim |
| rastreamento_historico_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| rastreamento_historico_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_rastreamento_data | btree | data_evento | não | sim |  | `CREATE INDEX idx_rastreamento_data ON public.rastreamento_historico USING btree (data_evento DESC)` |
| idx_rastreamento_desfecho | btree |  | não | sim | `(detalhes ? 'desfecho'::text)` | `CREATE INDEX idx_rastreamento_desfecho ON public.rastreamento_historico USING btree (((detalhes ->> 'ocorrencia_id'::text))) WHERE (detalhes ? 'desfecho'::text)` |
| idx_rastreamento_historico_operador_id | btree | operador_id | não | sim |  | `CREATE INDEX idx_rastreamento_historico_operador_id ON public.rastreamento_historico USING btree (operador_id)` |
| idx_rastreamento_historico_posicao_id | btree | posicao_id | não | sim |  | `CREATE INDEX idx_rastreamento_historico_posicao_id ON public.rastreamento_historico USING btree (posicao_id)` |
| idx_rastreamento_historico_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_rastreamento_historico_tenant_id ON public.rastreamento_historico USING btree (tenant_id)` |
| idx_rastreamento_lote | btree | lote_id | não | sim |  | `CREATE INDEX idx_rastreamento_lote ON public.rastreamento_historico USING btree (lote_id)` |
| idx_rastreamento_produto | btree | produto_id | não | sim |  | `CREATE INDEX idx_rastreamento_produto ON public.rastreamento_historico USING btree (produto_id)` |
| idx_rastreamento_produto_data | btree | produto_id, created_at | não | sim |  | `CREATE INDEX idx_rastreamento_produto_data ON public.rastreamento_historico USING btree (produto_id, created_at DESC)` |
| rastreamento_historico_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX rastreamento_historico_pkey ON public.rastreamento_historico USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can manage tracking history`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Users can insert own tracking history`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(operador_id = ( SELECT auth.uid() AS uid))` |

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
| trg_rastreamento_fill_tenant | BEFORE | INSERT | ROW | enabled | public.tg_rastreamento_fill_tenant |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
