# public.eventos_triagem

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
| 2 | `produto_id` | `uuid` | sim |  |  |  |
| 3 | `lote_id` | `uuid` | sim |  |  |  |
| 4 | `operador_id` | `uuid` | sim |  |  |  |
| 5 | `data_inicio` | `timestamp with time zone` | não | `now()` |  |  |
| 6 | `data_fim` | `timestamp with time zone` | sim |  |  |  |
| 7 | `resultado` | `text` | sim |  |  |  |
| 8 | `observacoes` | `text` | sim |  |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `fotos` | `text[]` | sim | `'{}'::text[]` |  |  |
| 11 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| eventos_triagem_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| eventos_triagem_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| eventos_triagem_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| eventos_triagem_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| eventos_triagem_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| eventos_triagem_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX eventos_triagem_pkey ON public.eventos_triagem USING btree (id)` |
| idx_eventos_triagem_data_fim | btree | data_fim | não | sim |  | `CREATE INDEX idx_eventos_triagem_data_fim ON public.eventos_triagem USING btree (data_fim)` |
| idx_eventos_triagem_lote | btree | lote_id | não | sim |  | `CREATE INDEX idx_eventos_triagem_lote ON public.eventos_triagem USING btree (lote_id)` |
| idx_eventos_triagem_operador | btree | operador_id, data_fim | não | sim |  | `CREATE INDEX idx_eventos_triagem_operador ON public.eventos_triagem USING btree (operador_id, data_fim DESC)` |
| idx_eventos_triagem_operador_data | btree | operador_id, data_fim | não | sim | `(data_fim IS NOT NULL)` | `CREATE INDEX idx_eventos_triagem_operador_data ON public.eventos_triagem USING btree (operador_id, data_fim DESC) WHERE (data_fim IS NOT NULL)` |
| idx_eventos_triagem_operador_id | btree | operador_id | não | sim |  | `CREATE INDEX idx_eventos_triagem_operador_id ON public.eventos_triagem USING btree (operador_id)` |
| idx_eventos_triagem_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_eventos_triagem_produto_id ON public.eventos_triagem USING btree (produto_id)` |
| idx_eventos_triagem_status | btree | resultado | não | sim | `(data_fim IS NOT NULL)` | `CREATE INDEX idx_eventos_triagem_status ON public.eventos_triagem USING btree (resultado) WHERE (data_fim IS NOT NULL)` |
| idx_eventos_triagem_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_eventos_triagem_tenant_id ON public.eventos_triagem USING btree (tenant_id)` |


## Policies (RLS)

### `Admins and supervisors can delete triage`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK |  |

### `Admins and supervisors can manage triage events`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Operators can insert own triage events`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(( SELECT auth.uid() AS uid) = operador_id)` |

### `Operators can update own open triage`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((operador_id = auth.uid()) AND (data_fim IS NULL))` |
| WITH CHECK | `(operador_id = auth.uid())` |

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
| tr_eventos_triagem_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |
| trigger_xp_on_triagem_complete | AFTER | INSERT OR UPDATE | ROW | enabled | public.trigger_xp_triagem_completa |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
