# public.gamificacao_transacoes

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
| 2 | `user_id` | `uuid` | sim |  |  |  |
| 3 | `item_id` | `uuid` | sim |  |  |  |
| 4 | `valor` | `integer` | não |  |  |  |
| 5 | `data_compra` | `timestamp with time zone` | sim | `now()` |  |  |
| 6 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| gamificacao_transacoes_item_id_fkey | FOREIGN KEY | `FOREIGN KEY (item_id) REFERENCES gamificacao_loja(id)` | NO ACTION | NO ACTION | sim |
| gamificacao_transacoes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| gamificacao_transacoes_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| gamificacao_transacoes_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| gamificacao_transacoes_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX gamificacao_transacoes_pkey ON public.gamificacao_transacoes USING btree (id)` |
| idx_gamificacao_transacoes_item_id | btree | item_id | não | sim |  | `CREATE INDEX idx_gamificacao_transacoes_item_id ON public.gamificacao_transacoes USING btree (item_id)` |
| idx_gamificacao_transacoes_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_gamificacao_transacoes_tenant_id ON public.gamificacao_transacoes USING btree (tenant_id)` |
| idx_gamificacao_transacoes_user_id | btree | user_id | não | sim |  | `CREATE INDEX idx_gamificacao_transacoes_user_id ON public.gamificacao_transacoes USING btree (user_id)` |


## Policies (RLS)

### `Usuários podem comprar itens`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(( SELECT auth.uid() AS uid) = user_id)` |

### `Usuários veem suas próprias transações`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(( SELECT auth.uid() AS uid) = user_id)` |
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
| trg_audit_gamificacao_transacoes | AFTER | INSERT OR DELETE OR UPDATE | ROW | enabled | public.audit_sensitive_row_change |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
