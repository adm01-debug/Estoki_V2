# public.xp_historico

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
| 2 | `user_id` | `uuid` | não |  |  |  |
| 3 | `quantidade` | `integer` | não |  |  |  |
| 4 | `tipo` | `text` | não |  |  |  |
| 5 | `descricao` | `text` | não |  |  |  |
| 6 | `referencia_id` | `uuid` | sim |  |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| xp_historico_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| xp_historico_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| xp_historico_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_xp_historico_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_xp_historico_tenant_id ON public.xp_historico USING btree (tenant_id)` |
| idx_xp_historico_user_created | btree | user_id, created_at | não | sim |  | `CREATE INDEX idx_xp_historico_user_created ON public.xp_historico USING btree (user_id, created_at DESC)` |
| idx_xp_historico_user_id | btree | user_id | não | sim |  | `CREATE INDEX idx_xp_historico_user_id ON public.xp_historico USING btree (user_id)` |
| xp_historico_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX xp_historico_pkey ON public.xp_historico USING btree (id)` |


## Policies (RLS)

### `Users can view their own XP history`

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
| trigger_conquistas_on_xp | AFTER | INSERT | ROW | enabled | public.trigger_atualizar_conquistas |
| trigger_desafios_on_xp | AFTER | INSERT | ROW | enabled | public.trigger_atualizar_desafios |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
