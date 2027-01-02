# public.alertas_historico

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
| usada por views | public.mv_alertas_severidade |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `tipo` | `tipo_alerta` | não |  |  |  |
| 3 | `severidade` | `severidade_alerta` | não |  |  |  |
| 4 | `status` | `status_alerta` | não | `'ativo'::status_alerta` |  |  |
| 5 | `titulo` | `text` | não |  |  |  |
| 6 | `mensagem` | `text` | não |  |  |  |
| 7 | `dados_contexto` | `jsonb` | sim |  |  |  |
| 8 | `produto_id` | `uuid` | sim |  |  |  |
| 9 | `posicao_id` | `uuid` | sim |  |  |  |
| 10 | `lote_id` | `uuid` | sim |  |  |  |
| 11 | `reconhecido_por` | `uuid` | sim |  |  |  |
| 12 | `data_reconhecimento` | `timestamp with time zone` | sim |  |  |  |
| 13 | `resolvido_por` | `uuid` | sim |  |  |  |
| 14 | `data_resolucao` | `timestamp with time zone` | sim |  |  |  |
| 15 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 17 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| alertas_historico_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| alertas_historico_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| alertas_historico_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id)` | NO ACTION | NO ACTION | sim |
| alertas_historico_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| alertas_historico_reconhecido_por_fkey | FOREIGN KEY | `FOREIGN KEY (reconhecido_por) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| alertas_historico_resolvido_por_fkey | FOREIGN KEY | `FOREIGN KEY (resolvido_por) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| alertas_historico_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| alertas_historico_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX alertas_historico_pkey ON public.alertas_historico USING btree (id)` |
| brin_alertas_historico_created_at | brin | created_at | não | sim |  | `CREATE INDEX brin_alertas_historico_created_at ON public.alertas_historico USING brin (created_at) WITH (pages_per_range='32')` |
| idx_alertas_ativos | btree | severidade, created_at | não | sim | `(status = 'ativo'::status_alerta)` | `CREATE INDEX idx_alertas_ativos ON public.alertas_historico USING btree (severidade, created_at DESC) WHERE (status = 'ativo'::status_alerta)` |
| idx_alertas_historico_created_at | btree | created_at | não | sim |  | `CREATE INDEX idx_alertas_historico_created_at ON public.alertas_historico USING btree (created_at)` |
| idx_alertas_historico_lote_id | btree | lote_id | não | sim |  | `CREATE INDEX idx_alertas_historico_lote_id ON public.alertas_historico USING btree (lote_id)` |
| idx_alertas_historico_posicao_id | btree | posicao_id | não | sim |  | `CREATE INDEX idx_alertas_historico_posicao_id ON public.alertas_historico USING btree (posicao_id)` |
| idx_alertas_historico_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_alertas_historico_produto_id ON public.alertas_historico USING btree (produto_id)` |
| idx_alertas_historico_reconhecido_por | btree | reconhecido_por | não | sim |  | `CREATE INDEX idx_alertas_historico_reconhecido_por ON public.alertas_historico USING btree (reconhecido_por)` |
| idx_alertas_historico_resolvido_por | btree | resolvido_por | não | sim |  | `CREATE INDEX idx_alertas_historico_resolvido_por ON public.alertas_historico USING btree (resolvido_por)` |
| idx_alertas_historico_status_created_at | btree | status, created_at | não | sim |  | `CREATE INDEX idx_alertas_historico_status_created_at ON public.alertas_historico USING btree (status, created_at DESC)` |
| idx_alertas_historico_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_alertas_historico_tenant_id ON public.alertas_historico USING btree (tenant_id)` |
| uq_alertas_aberto_produto_tipo | btree | tenant_id, produto_id, tipo | sim | sim | `((produto_id IS NOT NULL) AND (status = ANY (ARRAY['ativo'::status_alerta, 'reconhecido'::status_alerta])))` | `CREATE UNIQUE INDEX uq_alertas_aberto_produto_tipo ON public.alertas_historico USING btree (tenant_id, produto_id, tipo) WHERE ((produto_id IS NOT NULL) AND (status = ANY (ARRAY['ativo'::status_alerta, 'reconhecido'::status_alerta])))` |


## Policies (RLS)

### `Admins and supervisors can insert alerts`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Admins and supervisors can manage alerts`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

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
| update_alertas_historico_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
