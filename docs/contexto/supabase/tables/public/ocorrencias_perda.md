# public.ocorrencias_perda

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
| 2 | `codigo` | `text` | não |  |  |  |
| 3 | `tipo` | `text` | não | `'perda'::text` |  |  |
| 4 | `produto_id` | `uuid` | sim |  |  |  |
| 5 | `lote_id` | `uuid` | sim |  |  |  |
| 6 | `quantidade` | `integer` | não | `1` |  |  |
| 7 | `zona_detectada` | `text` | sim |  |  |  |
| 8 | `reportado_por` | `uuid` | não |  |  |  |
| 9 | `status` | `text` | não | `'aberto'::text` |  |  |
| 10 | `ultimo_operador_id` | `uuid` | sim |  |  |  |
| 11 | `ultimo_checkpoint_id` | `uuid` | sim |  |  |  |
| 12 | `ultima_custodia_id` | `uuid` | sim |  |  |  |
| 13 | `investigado_por` | `uuid` | sim |  |  |  |
| 14 | `data_investigacao` | `timestamp with time zone` | sim |  |  |  |
| 15 | `parecer` | `text` | sim |  |  |  |
| 16 | `acao_corretiva` | `text` | sim |  |  |  |
| 17 | `valor_prejuizo` | `numeric` | sim |  |  |  |
| 18 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 19 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 20 | `data_encerramento` | `timestamp with time zone` | sim |  |  |  |
| 21 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ocorrencias_perda_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| ocorrencias_perda_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| ocorrencias_perda_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| ocorrencias_perda_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| ocorrencias_perda_ultima_custodia_id_fkey | FOREIGN KEY | `FOREIGN KEY (ultima_custodia_id) REFERENCES custodia_transferencias(id)` | NO ACTION | NO ACTION | sim |
| ocorrencias_perda_ultimo_checkpoint_id_fkey | FOREIGN KEY | `FOREIGN KEY (ultimo_checkpoint_id) REFERENCES checkpoints_zona(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_ocorrencias_perda_lote_id | btree | lote_id | não | sim |  | `CREATE INDEX idx_ocorrencias_perda_lote_id ON public.ocorrencias_perda USING btree (lote_id)` |
| idx_ocorrencias_perda_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_ocorrencias_perda_produto_id ON public.ocorrencias_perda USING btree (produto_id)` |
| idx_ocorrencias_perda_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_ocorrencias_perda_tenant_id ON public.ocorrencias_perda USING btree (tenant_id)` |
| idx_ocorrencias_perda_ultima_custodia_id | btree | ultima_custodia_id | não | sim |  | `CREATE INDEX idx_ocorrencias_perda_ultima_custodia_id ON public.ocorrencias_perda USING btree (ultima_custodia_id)` |
| idx_ocorrencias_perda_ultimo_checkpoint_id | btree | ultimo_checkpoint_id | não | sim |  | `CREATE INDEX idx_ocorrencias_perda_ultimo_checkpoint_id ON public.ocorrencias_perda USING btree (ultimo_checkpoint_id)` |
| ocorrencias_perda_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX ocorrencias_perda_pkey ON public.ocorrencias_perda USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can manage incidents`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Authenticated users can report incidents`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(( SELECT auth.uid() AS uid) = reportado_por)` |

### `Users can view relevant incidents`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((reportado_por = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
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
| ocorrencia_aberta_da_ocorrencia | AFTER | INSERT | ROW | enabled | public.tg_ocorrencia_aberta_da_ocorrencia |
| update_ocorrencias_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
