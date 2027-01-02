# public.historico_reposicao

> F268: um registro por decisao tomada na tela de Reposicao (aprovada, ignorada, reaberta).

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
| 2 | `suggestion_id` | `uuid` | não |  |  |  |
| 3 | `product_id` | `uuid` | sim |  |  |  |
| 4 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 5 | `status_anterior` | `text` | sim |  |  |  |
| 6 | `status_novo` | `text` | não |  |  |  |
| 7 | `quantidade_sugerida` | `integer` | sim |  |  |  |
| 8 | `quantidade_ajustada` | `integer` | sim |  |  |  |
| 9 | `usuario_id` | `uuid` | sim |  |  |  |
| 10 | `criado_em` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| historico_reposicao_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| historico_reposicao_suggestion_id_fkey | FOREIGN KEY | `FOREIGN KEY (suggestion_id) REFERENCES reorder_suggestions(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| historico_reposicao_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| historico_reposicao_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX historico_reposicao_pkey ON public.historico_reposicao USING btree (id)` |
| idx_historico_reposicao_produto | btree | product_id, criado_em | não | sim |  | `CREATE INDEX idx_historico_reposicao_produto ON public.historico_reposicao USING btree (product_id, criado_em DESC)` |
| idx_historico_reposicao_suggestion | btree | suggestion_id, criado_em | não | sim |  | `CREATE INDEX idx_historico_reposicao_suggestion ON public.historico_reposicao USING btree (suggestion_id, criado_em DESC)` |
| idx_historico_reposicao_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_historico_reposicao_tenant_id ON public.historico_reposicao USING btree (tenant_id)` |


## Policies (RLS)

### `historico_reposicao_leitura_tenant`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((tenant_id = effective_tenant_id()) AND (has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role)))` |
| WITH CHECK |  |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
