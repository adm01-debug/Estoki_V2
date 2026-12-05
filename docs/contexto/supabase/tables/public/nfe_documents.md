# public.nfe_documents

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
| 2 | `access_key` | `text` | não |  |  |  |
| 3 | `number` | `integer` | sim |  |  |  |
| 4 | `series` | `integer` | sim |  |  |  |
| 5 | `issue_date` | `timestamp with time zone` | sim |  |  |  |
| 6 | `operation_type` | `text` | sim | `'entrada'::text` |  |  |
| 7 | `emitter_cnpj` | `text` | sim |  |  |  |
| 8 | `emitter_name` | `text` | sim |  |  |  |
| 9 | `total_products` | `numeric(15,2)` | sim | `0` |  |  |
| 10 | `total_nfe` | `numeric(15,2)` | sim | `0` |  |  |
| 11 | `status` | `text` | sim | `'imported'::text` |  |  |
| 12 | `xml_content` | `text` | sim |  |  |  |
| 13 | `imported_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| nfe_documents_access_key_key | UNIQUE | `UNIQUE (access_key)` |  |  | sim |
| nfe_documents_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| nfe_documents_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.nfe_items | nfe_items_nfe_id_fkey | nfe_id | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_nfe_documents_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_nfe_documents_tenant_id ON public.nfe_documents USING btree (tenant_id)` |
| nfe_documents_access_key_key | btree | access_key | sim | sim |  | `CREATE UNIQUE INDEX nfe_documents_access_key_key ON public.nfe_documents USING btree (access_key)` |
| nfe_documents_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX nfe_documents_pkey ON public.nfe_documents USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can insert nfe_documents`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Admins and supervisors can manage nfe_documents`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Admins and supervisors can view nfe_documents`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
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
| update_nfe_documents_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
