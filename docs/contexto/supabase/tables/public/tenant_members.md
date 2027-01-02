# public.tenant_members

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
| 2 | `tenant_id` | `uuid` | não |  |  |  |
| 3 | `user_id` | `uuid` | não |  |  |  |
| 4 | `papel` | `text` | não | `'member'::text` |  |  |
| 5 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| tenant_members_papel_check | CHECK | `CHECK (papel = ANY (ARRAY['owner'::text, 'admin'::text, 'member'::text]))` |  |  | sim |
| tenant_members_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| tenant_members_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| tenant_members_tenant_id_user_id_key | UNIQUE | `UNIQUE (tenant_id, user_id)` |  |  | sim |
| tenant_members_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) NOT VALID` | NO ACTION | NO ACTION | não |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_tenant_members_tenant | btree | tenant_id | não | sim |  | `CREATE INDEX idx_tenant_members_tenant ON public.tenant_members USING btree (tenant_id)` |
| idx_tenant_members_user | btree | user_id | não | sim |  | `CREATE INDEX idx_tenant_members_user ON public.tenant_members USING btree (user_id)` |
| tenant_members_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX tenant_members_pkey ON public.tenant_members USING btree (id)` |
| tenant_members_tenant_id_user_id_key | btree | tenant_id, user_id | sim | sim |  | `CREATE UNIQUE INDEX tenant_members_tenant_id_user_id_key ON public.tenant_members USING btree (tenant_id, user_id)` |
| tenant_members_tenant_user_uidx | btree | tenant_id, user_id | sim | sim |  | `CREATE UNIQUE INDEX tenant_members_tenant_user_uidx ON public.tenant_members USING btree (tenant_id, user_id)` |


## Policies (RLS)

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |

### `tenant_members_auth_hook_072`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | supabase_auth_admin |
| USING | `true` |
| WITH CHECK |  |

### `tenant_members_manage_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(is_tenant_admin(tenant_id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK | `(is_tenant_admin(tenant_id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |

### `tenant_members_select_self`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((user_id = auth.uid()) OR is_tenant_admin(tenant_id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_sync_member_role | AFTER | INSERT OR UPDATE | ROW | enabled | public.sync_member_role_to_user_roles |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
