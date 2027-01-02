# public.eventos_triagem

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 6 |
| realtime (publication) | sim |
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
| 11 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 12 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `fila` | `text` | não | `'programada'::text` |  | RB-100: fila da triagem (programada, urgente, diaria, evento), herdada das etapas da SPA 2178. |
| 14 | `quantidade_recebida` | `integer` | sim |  |  |  |
| 15 | `quantidade_aprovada` | `integer` | sim |  |  | Peças aprovadas na conferência da triagem (F724). |
| 16 | `quantidade_reprovada` | `integer` | sim |  |  | Peças reprovadas na conferência da triagem (F724). |
| 17 | `quantidade_liberada` | `integer` | sim |  |  | RB-100: pecas liberadas para personalizacao. E a quantidade que o Design poe na O.S. e o gatilho do saldo do fabricado (DD-48). |
| 18 | `repescagem` | `smallint` | não | `0` |  | RB-100: 0 = triagem original; 1..4 = numero da repescagem das pecas reprovadas. |
| 19 | `triagem_origem_id` | `uuid` | sim |  |  |  |
| 20 | `teste_funcional_ok` | `boolean` | sim |  |  |  |
| 21 | `teste_funcional_obs` | `text` | sim |  |  |  |
| 22 | `quantidade_conserto` | `integer` | sim |  |  | Peças encaminhadas ao setor de conserto (F724). |
| 23 | `checklist` | `jsonb` | sim |  |  | Mapa {item_id: boolean} do checklist de triagem (F724). |
| 24 | `amostragem` | `jsonb` | sim |  |  | Criterios e selo da amostragem aplicada (F724). |
| 25 | `tempo_segundos` | `integer` | sim |  |  | Segundos entre o inicio do formulario e a conclusao da triagem (etapas 193/208). Nulo nas triagens anteriores. |
| 26 | `aceite_de_compras` | `text` | sim |  |  | Triagem aberta porque Compras aceitou as pecas reprovadas: aceita_com_desconto ou aceita_como_veio. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ck_eventos_triagem_resultado | CHECK | `CHECK (resultado IS NULL OR (resultado = ANY (ARRAY['aprovado'::text, 'aprovado_parcial'::text, 'conferido_ressalva'::text, 'conserto'::text, 'divergente'::text, 'parcial'::text, 'pendente'::text, 'reprovado'::text, 'ressalva'::text, 'triagem_conferencia'::text])))` |  |  | sim |
| eventos_triagem_aceite_de_compras_check | CHECK | `CHECK (aceite_de_compras IS NULL OR (aceite_de_compras = ANY (ARRAY['aceita_com_desconto'::text, 'aceita_como_veio'::text])))` |  |  | sim |
| eventos_triagem_fila_check | CHECK | `CHECK (fila = ANY (ARRAY['programada'::text, 'urgente'::text, 'diaria'::text, 'evento'::text]))` |  |  | sim |
| eventos_triagem_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| eventos_triagem_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| eventos_triagem_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| eventos_triagem_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| eventos_triagem_quantidades_check | CHECK | `CHECK (COALESCE(quantidade_recebida, 0) >= 0 AND COALESCE(quantidade_aprovada, 0) >= 0 AND COALESCE(quantidade_reprovada, 0) >= 0 AND COALESCE(quantidade_liberada, 0) >= 0 AND (quantidade_liberada IS NULL OR quantidade_liberada <= COALESCE(quantidade_aprovada, 0)) AND (quantidade_recebida IS NULL OR (COALESCE(quantidade_aprovada, 0) + COALESCE(quantidade_reprovada, 0)) <= quantidade_recebida))` |  |  | sim |
| eventos_triagem_repescagem_check | CHECK | `CHECK (repescagem >= 0 AND repescagem <= CASE     WHEN aceite_de_compras IS NULL THEN 4     ELSE 5 END)` |  |  | sim |
| eventos_triagem_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| eventos_triagem_triagem_origem_id_fkey | FOREIGN KEY | `FOREIGN KEY (triagem_origem_id) REFERENCES eventos_triagem(id)` | NO ACTION | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.eventos_triagem | eventos_triagem_triagem_origem_id_fkey | triagem_origem_id | NO ACTION |
| public.triagem_reprovacoes | triagem_reprovacoes_triagem_id_fkey | triagem_id | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| eventos_triagem_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX eventos_triagem_pkey ON public.eventos_triagem USING btree (id)` |
| idx_eventos_triagem_data_fim | btree | data_fim | não | sim |  | `CREATE INDEX idx_eventos_triagem_data_fim ON public.eventos_triagem USING btree (data_fim)` |
| idx_eventos_triagem_fila_aberta | btree | fila, created_at | não | sim | `(data_fim IS NULL)` | `CREATE INDEX idx_eventos_triagem_fila_aberta ON public.eventos_triagem USING btree (fila, created_at) WHERE (data_fim IS NULL)` |
| idx_eventos_triagem_lote | btree | lote_id | não | sim |  | `CREATE INDEX idx_eventos_triagem_lote ON public.eventos_triagem USING btree (lote_id)` |
| idx_eventos_triagem_operador | btree | operador_id, data_fim | não | sim |  | `CREATE INDEX idx_eventos_triagem_operador ON public.eventos_triagem USING btree (operador_id, data_fim DESC)` |
| idx_eventos_triagem_operador_data | btree | operador_id, data_fim | não | sim | `(data_fim IS NOT NULL)` | `CREATE INDEX idx_eventos_triagem_operador_data ON public.eventos_triagem USING btree (operador_id, data_fim DESC) WHERE (data_fim IS NOT NULL)` |
| idx_eventos_triagem_operador_id | btree | operador_id | não | sim |  | `CREATE INDEX idx_eventos_triagem_operador_id ON public.eventos_triagem USING btree (operador_id)` |
| idx_eventos_triagem_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_eventos_triagem_produto_id ON public.eventos_triagem USING btree (produto_id)` |
| idx_eventos_triagem_status | btree | resultado | não | sim | `(data_fim IS NOT NULL)` | `CREATE INDEX idx_eventos_triagem_status ON public.eventos_triagem USING btree (resultado) WHERE (data_fim IS NOT NULL)` |
| idx_eventos_triagem_tenant_data_inicio | btree | tenant_id, data_inicio | não | sim |  | `CREATE INDEX idx_eventos_triagem_tenant_data_inicio ON public.eventos_triagem USING btree (tenant_id, data_inicio DESC)` |
| idx_eventos_triagem_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_eventos_triagem_tenant_id ON public.eventos_triagem USING btree (tenant_id)` |
| uq_eventos_triagem_origem | btree | triagem_origem_id | sim | sim | `(triagem_origem_id IS NOT NULL)` | `CREATE UNIQUE INDEX uq_eventos_triagem_origem ON public.eventos_triagem USING btree (triagem_origem_id) WHERE (triagem_origem_id IS NOT NULL)` |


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

### `Operators can view own triage`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(operador_id = ( SELECT auth.uid() AS uid))` |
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
| tr_eventos_triagem_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |
| triagem_avisa_reprovacao | AFTER | UPDATE | ROW | enabled | public.tg_triagem_avisa_reprovacao |
| trigger_xp_on_triagem_complete | AFTER | INSERT OR UPDATE | ROW | enabled | public.trigger_xp_triagem_completa |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
