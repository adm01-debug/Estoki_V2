# public.recuperacao_materiais

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `produto_id` | `uuid` | sim |  |  |  |
| 3 | `lote_id` | `uuid` | sim |  |  |  |
| 4 | `quantidade_original` | `integer` | não |  |  |  |
| 5 | `quantidade_recuperada` | `integer` | sim | `0` |  |  |
| 6 | `quantidade_perda` | `integer` | sim | `0` |  |  |
| 7 | `defeito_identificado` | `text` | sim |  |  |  |
| 8 | `status` | `text` | sim | `'em_recuperacao'::text` |  |  |
| 9 | `operador_responsavel` | `uuid` | sim |  |  |  |
| 10 | `data_entrada` | `timestamp with time zone` | sim | `now()` |  |  |
| 11 | `data_saida` | `timestamp with time zone` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 13 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| recuperacao_materiais_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| recuperacao_materiais_operador_responsavel_fkey | FOREIGN KEY | `FOREIGN KEY (operador_responsavel) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| recuperacao_materiais_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| recuperacao_materiais_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| recuperacao_materiais_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| recuperacao_nao_excede_original | CHECK | `CHECK ((COALESCE(quantidade_recuperada, 0) + COALESCE(quantidade_perda, 0)) <= quantidade_original)` |  |  | sim |
| recuperacao_qtd_nao_negativas | CHECK | `CHECK (COALESCE(quantidade_recuperada, 0) >= 0 AND COALESCE(quantidade_perda, 0) >= 0)` |  |  | sim |
| recuperacao_qtd_original_positiva | CHECK | `CHECK (quantidade_original > 0)` |  |  | sim |
| recuperacao_status_valido | CHECK | `CHECK (status IS NULL OR (status = ANY (ARRAY['em_recuperacao'::text, 'recuperado'::text, 'sucata'::text])))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_recuperacao_lote | btree | lote_id | não | sim |  | `CREATE INDEX idx_recuperacao_lote ON public.recuperacao_materiais USING btree (lote_id)` |
| idx_recuperacao_materiais_operador_responsavel | btree | operador_responsavel | não | sim |  | `CREATE INDEX idx_recuperacao_materiais_operador_responsavel ON public.recuperacao_materiais USING btree (operador_responsavel)` |
| idx_recuperacao_materiais_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_recuperacao_materiais_produto_id ON public.recuperacao_materiais USING btree (produto_id)` |
| idx_recuperacao_materiais_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_recuperacao_materiais_tenant_id ON public.recuperacao_materiais USING btree (tenant_id)` |
| idx_recuperacao_status_created | btree | status, created_at | não | sim |  | `CREATE INDEX idx_recuperacao_status_created ON public.recuperacao_materiais USING btree (status, created_at DESC)` |
| recuperacao_materiais_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX recuperacao_materiais_pkey ON public.recuperacao_materiais USING btree (id)` |


## Policies (RLS)

### `Admins can manage recuperacao`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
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

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
