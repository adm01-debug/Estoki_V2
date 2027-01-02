# public.push_subscriptions

> Inscricao de aviso no navegador, uma por navegador. Escrita pela edge push-subscribe.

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
| 2 | `user_id` | `uuid` | não |  |  |  |
| 3 | `tenant_id` | `uuid` | não |  |  |  |
| 4 | `endpoint` | `text` | não |  |  |  |
| 5 | `p256dh` | `text` | não |  |  |  |
| 6 | `auth` | `text` | não |  |  |  |
| 7 | `user_agent` | `text` | sim |  |  |  |
| 8 | `ativo` | `boolean` | não | `true` |  |  |
| 9 | `ultimo_sucesso_em` | `timestamp with time zone` | sim |  |  |  |
| 10 | `ultima_falha_em` | `timestamp with time zone` | sim |  |  |  |
| 11 | `ultimo_erro` | `text` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| push_subscriptions_endpoint_key | UNIQUE | `UNIQUE (endpoint)` |  |  | sim |
| push_subscriptions_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| push_subscriptions_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| push_subscriptions_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_push_subscriptions_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_push_subscriptions_tenant_id ON public.push_subscriptions USING btree (tenant_id)` |
| idx_push_subscriptions_user_id | btree | user_id | não | sim |  | `CREATE INDEX idx_push_subscriptions_user_id ON public.push_subscriptions USING btree (user_id)` |
| push_subscriptions_endpoint_key | btree | endpoint | sim | sim |  | `CREATE UNIQUE INDEX push_subscriptions_endpoint_key ON public.push_subscriptions USING btree (endpoint)` |
| push_subscriptions_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX push_subscriptions_pkey ON public.push_subscriptions USING btree (id)` |
| push_subscriptions_user_ativo_idx | btree | user_id | não | sim | `ativo` | `CREATE INDEX push_subscriptions_user_ativo_idx ON public.push_subscriptions USING btree (user_id) WHERE ativo` |


## Policies (RLS)

### `push_subscriptions_insert_proprias`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(user_id = ( SELECT auth.uid() AS uid))` |

### `push_subscriptions_select_proprias`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((user_id = ( SELECT auth.uid() AS uid)) OR is_tenant_admin(tenant_id, ( SELECT auth.uid() AS uid)))` |
| WITH CHECK |  |

### `push_subscriptions_update_proprias`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(user_id = ( SELECT auth.uid() AS uid))` |
| WITH CHECK | `(user_id = ( SELECT auth.uid() AS uid))` |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| push_subscriptions_definir_unidade | BEFORE | INSERT OR UPDATE | ROW | enabled | public.push_subscriptions_definir_unidade |
| push_subscriptions_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
