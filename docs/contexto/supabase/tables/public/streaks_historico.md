# public.streaks_historico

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
| 3 | `data` | `date` | não |  |  |  |
| 4 | `xp_ganho` | `integer` | não | `0` |  |  |
| 5 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 6 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| streaks_historico_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| streaks_historico_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| streaks_historico_user_id_data_key | UNIQUE | `UNIQUE (user_id, data)` |  |  | sim |
| streaks_historico_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_streaks_historico_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_streaks_historico_tenant_id ON public.streaks_historico USING btree (tenant_id)` |
| streaks_historico_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX streaks_historico_pkey ON public.streaks_historico USING btree (id)` |
| streaks_historico_user_id_data_key | btree | user_id, data | sim | sim |  | `CREATE UNIQUE INDEX streaks_historico_user_id_data_key ON public.streaks_historico USING btree (user_id, data)` |


## Policies (RLS)

### `Users can view their own streak history`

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

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
