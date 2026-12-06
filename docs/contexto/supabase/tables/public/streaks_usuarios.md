# public.streaks_usuarios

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
| 3 | `streak_atual` | `integer` | não | `0` |  |  |
| 4 | `streak_recorde` | `integer` | não | `0` |  |  |
| 5 | `ultimo_checkin` | `date` | sim |  |  |  |
| 6 | `xp_bonus_coletado` | `integer` | não | `0` |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| streaks_usuarios_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| streaks_usuarios_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| streaks_usuarios_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| streaks_usuarios_user_id_key | UNIQUE | `UNIQUE (user_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_streaks_ranking | btree | streak_atual | não | sim |  | `CREATE INDEX idx_streaks_ranking ON public.streaks_usuarios USING btree (streak_atual DESC)` |
| idx_streaks_usuarios_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_streaks_usuarios_tenant_id ON public.streaks_usuarios USING btree (tenant_id)` |
| streaks_usuarios_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX streaks_usuarios_pkey ON public.streaks_usuarios USING btree (id)` |
| streaks_usuarios_user_id_key | btree | user_id | sim | sim |  | `CREATE UNIQUE INDEX streaks_usuarios_user_id_key ON public.streaks_usuarios USING btree (user_id)` |


## Policies (RLS)

### `Users can view own streaks`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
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
| update_streaks_usuarios_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_gamificacao_updated_at |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
