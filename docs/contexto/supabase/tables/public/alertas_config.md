# public.alertas_config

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
| 2 | `tipo` | `tipo_alerta` | não |  |  |  |
| 3 | `ativo` | `boolean` | não | `true` |  |  |
| 4 | `threshold_valor` | `numeric` | sim |  |  |  |
| 5 | `threshold_dias` | `integer` | sim |  |  |  |
| 6 | `severidade` | `severidade_alerta` | não | `'aviso'::severidade_alerta` |  |  |
| 7 | `notificar_email` | `boolean` | sim | `false` |  |  |
| 8 | `notificar_push` | `boolean` | sim | `true` |  |  |
| 9 | `descricao` | `text` | sim |  |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| alertas_config_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| alertas_config_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| alertas_config_tipo_key | UNIQUE | `UNIQUE (tipo)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| alertas_config_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX alertas_config_pkey ON public.alertas_config USING btree (id)` |
| alertas_config_tipo_key | btree | tipo | sim | sim |  | `CREATE UNIQUE INDEX alertas_config_tipo_key ON public.alertas_config USING btree (tipo)` |
| idx_alertas_config_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_alertas_config_tenant_id ON public.alertas_config USING btree (tenant_id)` |


## Policies (RLS)

### `Admins can manage alertas_config`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |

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
| update_alertas_config_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
