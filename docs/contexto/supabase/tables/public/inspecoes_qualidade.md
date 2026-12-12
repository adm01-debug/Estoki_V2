# public.inspecoes_qualidade

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `lote_id` | `uuid` | sim |  |  |  |
| 3 | `inspecionado_por` | `uuid` | sim |  |  |  |
| 4 | `resultado` | `text` | não |  |  |  |
| 5 | `pontuacao` | `integer` | sim |  |  |  |
| 6 | `observacoes` | `text` | sim |  |  |  |
| 7 | `fotos` | `text[]` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 9 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| inspecoes_qualidade_inspecionado_por_fkey | FOREIGN KEY | `FOREIGN KEY (inspecionado_por) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| inspecoes_qualidade_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| inspecoes_qualidade_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| inspecoes_qualidade_pontuacao_check | CHECK | `CHECK (pontuacao >= 0 AND pontuacao <= 100)` |  |  | sim |
| inspecoes_qualidade_resultado_check | CHECK | `CHECK (resultado = ANY (ARRAY['aprovado'::text, 'rejeitado'::text, 'condicional'::text]))` |  |  | sim |
| inspecoes_qualidade_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_inspecoes_inspetor_data | btree | inspecionado_por, created_at | não | sim |  | `CREATE INDEX idx_inspecoes_inspetor_data ON public.inspecoes_qualidade USING btree (inspecionado_por, created_at DESC)` |
| idx_inspecoes_qualidade_inspecionado_por | btree | inspecionado_por | não | sim |  | `CREATE INDEX idx_inspecoes_qualidade_inspecionado_por ON public.inspecoes_qualidade USING btree (inspecionado_por)` |
| idx_inspecoes_qualidade_lote_id | btree | lote_id | não | sim |  | `CREATE INDEX idx_inspecoes_qualidade_lote_id ON public.inspecoes_qualidade USING btree (lote_id)` |
| idx_inspecoes_qualidade_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_inspecoes_qualidade_tenant_id ON public.inspecoes_qualidade USING btree (tenant_id)` |
| inspecoes_qualidade_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX inspecoes_qualidade_pkey ON public.inspecoes_qualidade USING btree (id)` |


## Policies (RLS)

### `Staff can view quality inspections`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'operador'::app_role))` |
| WITH CHECK |  |

### `Usuários inserem inspeções próprias`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(inspecionado_por = auth.uid())` |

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
| trg_inspecao_rejeitada_marca_lote | AFTER | INSERT | ROW | enabled | public.marcar_lote_inspecao_rejeitada |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
