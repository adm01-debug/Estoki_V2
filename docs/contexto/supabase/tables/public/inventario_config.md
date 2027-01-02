# public.inventario_config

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
| 2 | `threshold_divergencia` | `numeric(5,2)` | não | `5.0` |  |  |
| 3 | `meta_acuracidade` | `numeric(5,2)` | não | `99.0` |  |  |
| 4 | `frequencia_zona_a` | `integer` | sim | `7` |  |  |
| 5 | `frequencia_zona_b` | `integer` | sim | `14` |  |  |
| 6 | `frequencia_zona_c` | `integer` | sim | `30` |  |  |
| 7 | `alerta_posicao_ociosa_dias` | `integer` | sim | `30` |  |  |
| 8 | `alerta_vencimento_dias` | `integer` | sim | `30` |  |  |
| 9 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `updated_by` | `uuid` | sim |  |  |  |
| 11 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| inventario_config_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| inventario_config_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| inventario_config_updated_by_fkey | FOREIGN KEY | `FOREIGN KEY (updated_by) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_inventario_config_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_inventario_config_tenant_id ON public.inventario_config USING btree (tenant_id)` |
| idx_inventario_config_updated_by | btree | updated_by | não | sim |  | `CREATE INDEX idx_inventario_config_updated_by ON public.inventario_config USING btree (updated_by)` |
| inventario_config_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX inventario_config_pkey ON public.inventario_config USING btree (id)` |


## Policies (RLS)

### `Admins can insert config`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update config`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK |  |

### `Authenticated users can view config`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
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
| tr_inventario_config_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
