# public.gamificacao_usuarios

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
| 3 | `xp_total` | `integer` | não | `0` |  |  |
| 4 | `nivel` | `integer` | não | `1` |  |  |
| 5 | `xp_proximo_nivel` | `integer` | não | `100` |  |  |
| 6 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 7 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `pontos` | `integer` | sim | `0` |  |  |
| 9 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| gamificacao_usuarios_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| gamificacao_usuarios_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| gamificacao_usuarios_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| gamificacao_usuarios_user_id_key | UNIQUE | `UNIQUE (user_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| gamificacao_usuarios_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX gamificacao_usuarios_pkey ON public.gamificacao_usuarios USING btree (id)` |
| gamificacao_usuarios_user_id_key | btree | user_id | sim | sim |  | `CREATE UNIQUE INDEX gamificacao_usuarios_user_id_key ON public.gamificacao_usuarios USING btree (user_id)` |
| idx_gamificacao_leaderboard | btree | xp_total, nivel | não | sim |  | `CREATE INDEX idx_gamificacao_leaderboard ON public.gamificacao_usuarios USING btree (xp_total DESC, nivel DESC)` |
| idx_gamificacao_usuarios_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_gamificacao_usuarios_tenant_id ON public.gamificacao_usuarios USING btree (tenant_id)` |


## Policies (RLS)

### `Users can view own gamification data`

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
| update_gamificacao_usuarios_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_gamificacao_updated_at |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
