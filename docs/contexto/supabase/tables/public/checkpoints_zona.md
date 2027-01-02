# public.checkpoints_zona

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
| 2 | `produto_id` | `uuid` | sim |  |  |  |
| 3 | `lote_id` | `uuid` | sim |  |  |  |
| 4 | `quantidade` | `integer` | não | `1` |  |  |
| 5 | `zona` | `text` | não |  |  |  |
| 6 | `tipo` | `text` | não | `'entrada'::text` |  |  |
| 7 | `operador_id` | `uuid` | não |  |  |  |
| 8 | `posicao_id` | `uuid` | sim |  |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `observacoes` | `text` | sim |  |  |  |
| 11 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| checkpoints_zona_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| checkpoints_zona_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| checkpoints_zona_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| checkpoints_zona_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id)` | NO ACTION | NO ACTION | sim |
| checkpoints_zona_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| checkpoints_zona_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.ocorrencias_perda | ocorrencias_perda_ultimo_checkpoint_id_fkey | ultimo_checkpoint_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| checkpoints_zona_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX checkpoints_zona_pkey ON public.checkpoints_zona USING btree (id)` |
| idx_checkpoints_zona_lote_id | btree | lote_id | não | sim |  | `CREATE INDEX idx_checkpoints_zona_lote_id ON public.checkpoints_zona USING btree (lote_id)` |
| idx_checkpoints_zona_operador_id | btree | operador_id | não | sim |  | `CREATE INDEX idx_checkpoints_zona_operador_id ON public.checkpoints_zona USING btree (operador_id)` |
| idx_checkpoints_zona_posicao_id | btree | posicao_id | não | sim |  | `CREATE INDEX idx_checkpoints_zona_posicao_id ON public.checkpoints_zona USING btree (posicao_id)` |
| idx_checkpoints_zona_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_checkpoints_zona_produto_id ON public.checkpoints_zona USING btree (produto_id)` |
| idx_checkpoints_zona_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_checkpoints_zona_tenant_id ON public.checkpoints_zona USING btree (tenant_id)` |


## Policies (RLS)

### `Authenticated users can insert own checkpoints`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(( SELECT auth.uid() AS uid) = operador_id)` |

### `Staff can view checkpoints`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'operador'::app_role))` |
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
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
