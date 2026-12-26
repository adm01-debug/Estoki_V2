# public.entity_versions

> Historico imutavel de versoes por entidade. Populado pelo trigger registrar_versao_entidade apenas quando ha sessao humana.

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
| 3 | `entity_type` | `text` | não |  |  |  |
| 4 | `entity_id` | `uuid` | não |  |  |  |
| 5 | `version_number` | `integer` | não |  |  |  |
| 6 | `data` | `jsonb` | não |  |  |  |
| 7 | `diff` | `jsonb` | sim |  |  |  |
| 8 | `changed_by` | `uuid` | sim |  |  |  |
| 9 | `changed_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `change_summary` | `text` | sim |  |  |  |
| 11 | `change_type` | `text` | não | `'update'::text` |  |  |
| 12 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| entity_versions_change_type_check | CHECK | `CHECK (change_type = ANY (ARRAY['create'::text, 'update'::text, 'restore'::text]))` |  |  | sim |
| entity_versions_changed_by_fkey | FOREIGN KEY | `FOREIGN KEY (changed_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| entity_versions_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| entity_versions_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| entity_versions_unica | UNIQUE | `UNIQUE (entity_type, entity_id, version_number)` |  |  | sim |
| entity_versions_version_number_check | CHECK | `CHECK (version_number > 0)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| entity_versions_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX entity_versions_pkey ON public.entity_versions USING btree (id)` |
| entity_versions_unica | btree | entity_type, entity_id, version_number | sim | sim |  | `CREATE UNIQUE INDEX entity_versions_unica ON public.entity_versions USING btree (entity_type, entity_id, version_number)` |
| idx_entity_versions_changed_by | btree | changed_by | não | sim |  | `CREATE INDEX idx_entity_versions_changed_by ON public.entity_versions USING btree (changed_by)` |
| idx_entity_versions_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_entity_versions_tenant_id ON public.entity_versions USING btree (tenant_id)` |
| idx_versions_date | btree | changed_at | não | sim |  | `CREATE INDEX idx_versions_date ON public.entity_versions USING btree (changed_at DESC)` |
| idx_versions_entity | btree | entity_type, entity_id | não | sim |  | `CREATE INDEX idx_versions_entity ON public.entity_versions USING btree (entity_type, entity_id)` |
| idx_versions_user | btree | changed_by | não | sim |  | `CREATE INDEX idx_versions_user ON public.entity_versions USING btree (changed_by)` |


## Policies (RLS)

### `Staff read entity_versions`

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
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
