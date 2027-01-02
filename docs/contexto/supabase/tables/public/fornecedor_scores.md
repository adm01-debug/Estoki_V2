# public.fornecedor_scores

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
| 2 | `fornecedor` | `text` | não |  |  |  |
| 3 | `total_entregas` | `integer` | não | `0` |  |  |
| 4 | `entregas_conformes` | `integer` | não | `0` |  |  |
| 5 | `entregas_divergentes` | `integer` | não | `0` |  |  |
| 6 | `lead_time_medio_dias` | `numeric` | sim | `0` |  |  |
| 7 | `score` | `numeric` | sim | `100` |  |  |
| 8 | `ultima_entrega` | `timestamp with time zone` | sim |  |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| fornecedor_scores_fornecedor_key | UNIQUE | `UNIQUE (fornecedor)` |  |  | sim |
| fornecedor_scores_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| fornecedor_scores_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| fornecedor_scores_fornecedor_key | btree | fornecedor | sim | sim |  | `CREATE UNIQUE INDEX fornecedor_scores_fornecedor_key ON public.fornecedor_scores USING btree (fornecedor)` |
| fornecedor_scores_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX fornecedor_scores_pkey ON public.fornecedor_scores USING btree (id)` |
| idx_fornecedor_scores_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_fornecedor_scores_tenant_id ON public.fornecedor_scores USING btree (tenant_id)` |


## Policies (RLS)

### `Admins can manage supplier scores`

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
| tr_fornecedor_scores_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
