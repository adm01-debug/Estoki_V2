# public.posicao_status_log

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
| 2 | `posicao_id` | `uuid` | não |  |  |  |
| 3 | `status_anterior` | `text` | sim |  |  |  |
| 4 | `status_novo` | `text` | não |  |  |  |
| 5 | `motivo` | `text` | sim |  |  |  |
| 6 | `operador_id` | `uuid` | sim |  |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| posicao_status_log_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| posicao_status_log_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| posicao_status_log_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| posicao_status_log_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_posicao_status_log_operador_id | btree | operador_id | não | sim |  | `CREATE INDEX idx_posicao_status_log_operador_id ON public.posicao_status_log USING btree (operador_id)` |
| idx_posicao_status_log_posicao_id | btree | posicao_id | não | sim |  | `CREATE INDEX idx_posicao_status_log_posicao_id ON public.posicao_status_log USING btree (posicao_id)` |
| idx_posicao_status_log_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_posicao_status_log_tenant_id ON public.posicao_status_log USING btree (tenant_id)` |
| posicao_status_log_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX posicao_status_log_pkey ON public.posicao_status_log USING btree (id)` |


## Policies (RLS)

### `Authenticated can view status logs`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `Usuários inserem logs de posição próprios`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `((operador_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |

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
