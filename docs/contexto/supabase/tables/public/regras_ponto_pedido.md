# public.regras_ponto_pedido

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
| 2 | `produto_id` | `uuid` | não |  |  |  |
| 3 | `estoque_minimo` | `integer` | não | `0` |  |  |
| 4 | `estoque_maximo` | `integer` | sim |  |  |  |
| 5 | `ponto_pedido` | `integer` | não | `0` |  |  |
| 6 | `lead_time_dias` | `integer` | sim | `7` |  |  |
| 7 | `quantidade_pedido_sugerida` | `integer` | sim |  |  |  |
| 8 | `fornecedor_preferencial` | `text` | sim |  |  |  |
| 9 | `ativo` | `boolean` | não | `true` |  |  |
| 10 | `ultimo_alerta_em` | `timestamp with time zone` | sim |  |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| regras_ponto_pedido_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| regras_ponto_pedido_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| regras_ponto_pedido_produto_id_key | UNIQUE | `UNIQUE (produto_id)` |  |  | sim |
| regras_ponto_pedido_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_regras_ponto_pedido_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_regras_ponto_pedido_tenant_id ON public.regras_ponto_pedido USING btree (tenant_id)` |
| regras_ponto_pedido_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX regras_ponto_pedido_pkey ON public.regras_ponto_pedido USING btree (id)` |
| regras_ponto_pedido_produto_id_key | btree | produto_id | sim | sim |  | `CREATE UNIQUE INDEX regras_ponto_pedido_produto_id_key ON public.regras_ponto_pedido USING btree (produto_id)` |


## Policies (RLS)

### `Admins and supervisors can manage reorder rules`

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
| update_regras_ponto_pedido_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
