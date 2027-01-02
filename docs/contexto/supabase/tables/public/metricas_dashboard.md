# public.metricas_dashboard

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
| 2 | `data` | `date` | não | `CURRENT_DATE` |  |  |
| 3 | `tipo` | `text` | não |  |  |  |
| 4 | `valor` | `integer` | não | `0` |  |  |
| 5 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 6 | `updated_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 7 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| metricas_dashboard_data_tipo_key | UNIQUE | `UNIQUE (data, tipo)` |  |  | sim |
| metricas_dashboard_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| metricas_dashboard_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| metricas_dashboard_tipo_check | CHECK | `CHECK (tipo = ANY (ARRAY['entrada'::text, 'saida'::text, 'triagem'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_metricas_dashboard_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_metricas_dashboard_tenant_id ON public.metricas_dashboard USING btree (tenant_id)` |
| metricas_dashboard_data_tipo_key | btree | data, tipo | sim | sim |  | `CREATE UNIQUE INDEX metricas_dashboard_data_tipo_key ON public.metricas_dashboard USING btree (data, tipo)` |
| metricas_dashboard_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX metricas_dashboard_pkey ON public.metricas_dashboard USING btree (id)` |


## Policies (RLS)

### `Admins can manage metrics dashboard`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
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
| tr_metricas_dashboard_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
