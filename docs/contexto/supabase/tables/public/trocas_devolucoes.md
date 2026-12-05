# public.trocas_devolucoes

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
| 2 | `tipo` | `tipo_registro_td` | não |  |  |  |
| 3 | `pedido` | `text` | não |  |  |  |
| 4 | `cliente` | `text` | não |  |  |  |
| 5 | `fornecedor` | `text` | sim |  |  |  |
| 6 | `produto` | `text` | não |  |  |  |
| 7 | `sku` | `text` | sim |  |  |  |
| 8 | `quantidade` | `integer` | não | `1` |  |  |
| 9 | `valor_unitario` | `numeric` | sim |  |  |  |
| 10 | `valor_total` | `numeric` | sim |  |  |  |
| 11 | `motivo` | `motivo_td` | não |  |  |  |
| 12 | `descricao_problema` | `text` | sim |  |  |  |
| 13 | `fotos` | `text[]` | sim |  |  |  |
| 14 | `status` | `status_registro_td` | não | `'aberto'::status_registro_td` |  |  |
| 15 | `data_abertura` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `data_analise` | `timestamp with time zone` | sim |  |  |  |
| 17 | `data_resolucao` | `timestamp with time zone` | sim |  |  |  |
| 18 | `aberto_por` | `uuid` | sim |  |  |  |
| 19 | `analisado_por` | `uuid` | sim |  |  |  |
| 20 | `resolucao` | `text` | sim |  |  |  |
| 21 | `credito_gerado` | `boolean` | sim | `false` |  |  |
| 22 | `valor_credito` | `numeric` | sim |  |  |  |
| 23 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 24 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 25 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| trocas_devolucoes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| trocas_devolucoes_quantidade_positiva | CHECK | `CHECK (quantidade > 0)` |  |  | sim |
| trocas_devolucoes_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_trocas_devolucoes_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_trocas_devolucoes_tenant_id ON public.trocas_devolucoes USING btree (tenant_id)` |
| trocas_devolucoes_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX trocas_devolucoes_pkey ON public.trocas_devolucoes USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can insert trocas_devolucoes`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Admins and supervisors can update trocas_devolucoes`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK |  |

### `Users can view relevant trocas_devolucoes`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((aberto_por = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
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
| update_trocas_devolucoes_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
