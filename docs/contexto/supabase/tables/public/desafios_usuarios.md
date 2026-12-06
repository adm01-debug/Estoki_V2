# public.desafios_usuarios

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
| 3 | `desafio_id` | `uuid` | não |  |  |  |
| 4 | `progresso` | `integer` | não | `0` |  |  |
| 5 | `concluido` | `boolean` | não | `false` |  |  |
| 6 | `xp_coletado` | `boolean` | não | `false` |  |  |
| 7 | `data_conclusao` | `timestamp with time zone` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| desafios_usuarios_desafio_id_fkey | FOREIGN KEY | `FOREIGN KEY (desafio_id) REFERENCES desafios_diarios(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| desafios_usuarios_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| desafios_usuarios_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| desafios_usuarios_user_id_desafio_id_key | UNIQUE | `UNIQUE (user_id, desafio_id)` |  |  | sim |
| desafios_usuarios_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| desafios_usuarios_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX desafios_usuarios_pkey ON public.desafios_usuarios USING btree (id)` |
| desafios_usuarios_user_id_desafio_id_key | btree | user_id, desafio_id | sim | sim |  | `CREATE UNIQUE INDEX desafios_usuarios_user_id_desafio_id_key ON public.desafios_usuarios USING btree (user_id, desafio_id)` |
| idx_desafios_usuarios_desafio | btree | desafio_id | não | sim |  | `CREATE INDEX idx_desafios_usuarios_desafio ON public.desafios_usuarios USING btree (desafio_id)` |
| idx_desafios_usuarios_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_desafios_usuarios_tenant_id ON public.desafios_usuarios USING btree (tenant_id)` |
| idx_desafios_usuarios_user | btree | user_id, concluido | não | sim |  | `CREATE INDEX idx_desafios_usuarios_user ON public.desafios_usuarios USING btree (user_id, concluido)` |


## Policies (RLS)

### `Users can view their own challenge progress`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(( SELECT auth.uid() AS uid) = user_id)` |
| WITH CHECK |  |

### `Usuários podem atualizar seus próprios desafios`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(( SELECT auth.uid() AS uid) = user_id)` |
| WITH CHECK |  |

### `Usuários podem ver seus próprios desafios`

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
| update_desafios_usuarios_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_gamificacao_updated_at |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
