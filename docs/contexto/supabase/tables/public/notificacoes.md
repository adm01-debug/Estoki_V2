# public.notificacoes

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 5 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |
| usada por views | public.mv_notificacoes_tipo |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `user_id` | `uuid` | sim |  |  |  |
| 3 | `tipo` | `text` | não |  |  |  |
| 4 | `titulo` | `text` | não |  |  |  |
| 5 | `mensagem` | `text` | não |  |  |  |
| 6 | `referencia_tipo` | `text` | sim |  |  |  |
| 7 | `referencia_id` | `uuid` | sim |  |  |  |
| 8 | `lida` | `boolean` | não | `false` |  |  |
| 9 | `data_leitura` | `timestamp with time zone` | sim |  |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| notificacoes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| notificacoes_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| notificacoes_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| brin_notificacoes_created_at | brin | created_at | não | sim |  | `CREATE INDEX brin_notificacoes_created_at ON public.notificacoes USING brin (created_at) WITH (pages_per_range='32')` |
| idx_notificacoes_created_at | btree | created_at | não | sim |  | `CREATE INDEX idx_notificacoes_created_at ON public.notificacoes USING btree (created_at)` |
| idx_notificacoes_lida | btree | lida | não | sim |  | `CREATE INDEX idx_notificacoes_lida ON public.notificacoes USING btree (lida)` |
| idx_notificacoes_nao_lidas | btree | user_id, created_at | não | sim | `(lida = false)` | `CREATE INDEX idx_notificacoes_nao_lidas ON public.notificacoes USING btree (user_id, created_at DESC) WHERE (lida = false)` |
| idx_notificacoes_referencia | btree | referencia_tipo, referencia_id | não | sim |  | `CREATE INDEX idx_notificacoes_referencia ON public.notificacoes USING btree (referencia_tipo, referencia_id)` |
| idx_notificacoes_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_notificacoes_tenant_id ON public.notificacoes USING btree (tenant_id)` |
| idx_notificacoes_user_created | btree | user_id, created_at | não | sim |  | `CREATE INDEX idx_notificacoes_user_created ON public.notificacoes USING btree (user_id, created_at DESC)` |
| idx_notificacoes_user_id | btree | user_id | não | sim |  | `CREATE INDEX idx_notificacoes_user_id ON public.notificacoes USING btree (user_id)` |
| notificacoes_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX notificacoes_pkey ON public.notificacoes USING btree (id)` |


## Policies (RLS)

### `Users can insert own notifications`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(user_id = ( SELECT auth.uid() AS uid))` |

### `Users can read own notifications`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((user_id = ( SELECT auth.uid() AS uid)) OR ((user_id IS NULL) AND (has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))))` |
| WITH CHECK |  |

### `Users can update their own notifications`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(user_id = ( SELECT auth.uid() AS uid))` |
| WITH CHECK |  |

### `Users create own notifications or staff broadcast`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `((user_id = auth.uid()) OR ((user_id IS NULL) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))))` |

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
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
