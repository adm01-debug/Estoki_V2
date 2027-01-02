# public.custodia_transferencias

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
| 2 | `produto_id` | `uuid` | sim |  |  |  |
| 3 | `lote_id` | `uuid` | sim |  |  |  |
| 4 | `quantidade` | `integer` | não | `1` |  |  |
| 5 | `operador_origem_id` | `uuid` | não |  |  |  |
| 6 | `operador_destino_id` | `uuid` | não |  |  |  |
| 7 | `zona_origem` | `text` | não |  |  |  |
| 8 | `zona_destino` | `text` | não |  |  |  |
| 9 | `assinatura_origem` | `boolean` | não | `false` |  |  |
| 10 | `assinatura_destino` | `boolean` | não | `false` |  |  |
| 11 | `status` | `text` | não | `'pendente'::text` |  |  |
| 12 | `motivo` | `text` | sim |  |  |  |
| 13 | `observacoes` | `text` | sim |  |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `confirmado_em` | `timestamp with time zone` | sim |  |  |  |
| 16 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| custodia_transferencias_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| custodia_transferencias_operador_destino_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_destino_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| custodia_transferencias_operador_origem_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_origem_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| custodia_transferencias_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| custodia_transferencias_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| custodia_transferencias_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.ocorrencias_perda | ocorrencias_perda_ultima_custodia_id_fkey | ultima_custodia_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| custodia_transferencias_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX custodia_transferencias_pkey ON public.custodia_transferencias USING btree (id)` |
| idx_custodia_transferencias_lote_id | btree | lote_id | não | sim |  | `CREATE INDEX idx_custodia_transferencias_lote_id ON public.custodia_transferencias USING btree (lote_id)` |
| idx_custodia_transferencias_operador_destino_id | btree | operador_destino_id | não | sim |  | `CREATE INDEX idx_custodia_transferencias_operador_destino_id ON public.custodia_transferencias USING btree (operador_destino_id)` |
| idx_custodia_transferencias_operador_origem_id | btree | operador_origem_id | não | sim |  | `CREATE INDEX idx_custodia_transferencias_operador_origem_id ON public.custodia_transferencias USING btree (operador_origem_id)` |
| idx_custodia_transferencias_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_custodia_transferencias_produto_id ON public.custodia_transferencias USING btree (produto_id)` |
| idx_custodia_transferencias_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_custodia_transferencias_tenant_id ON public.custodia_transferencias USING btree (tenant_id)` |


## Policies (RLS)

### `Admins and supervisors can manage custody transfers`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Operators can insert own custody transfers`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(( SELECT auth.uid() AS uid) = operador_origem_id)` |

### `Staff or involved operators can view custody transfers`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR (operador_origem_id = auth.uid()) OR (operador_destino_id = auth.uid()))` |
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
