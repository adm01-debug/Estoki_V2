# public.mestres_sync_estado

> Cursor da sincronizacao dos cadastros-mestre para o WMS (edge mestres-sync).

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 1 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `tema` | `text` | não |  |  |  |
| 2 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 3 | `origem` | `text` | não |  |  |  |
| 4 | `origem_atualizada_ate` | `timestamp with time zone` | sim |  |  |  |
| 5 | `origem_id` | `text` | sim |  |  |  |
| 6 | `ultima_execucao` | `timestamp with time zone` | sim |  |  |  |
| 7 | `ultima_duracao_ms` | `integer` | sim |  |  |  |
| 8 | `ultimo_resultado` | `jsonb` | sim |  |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| mestres_sync_estado_pkey | PRIMARY KEY | `PRIMARY KEY (tema)` |  |  | sim |
| mestres_sync_estado_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| mestres_sync_estado_pkey | btree | tema | sim | sim |  | `CREATE UNIQUE INDEX mestres_sync_estado_pkey ON public.mestres_sync_estado USING btree (tema)` |


## Policies (RLS)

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
| tr_mestres_sync_estado_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
