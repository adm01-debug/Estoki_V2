# public.quality_inspections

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


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `product_id` | `uuid` | sim |  |  |  |
| 3 | `inspector_id` | `uuid` | sim |  |  |  |
| 4 | `inspection_type` | `text` | não |  |  |  |
| 5 | `status` | `text` | não |  |  |  |
| 6 | `passed` | `boolean` | não | `false` |  |  |
| 7 | `results` | `jsonb` | sim | `'[]'::jsonb` |  |  |
| 8 | `metadata` | `jsonb` | sim | `'{}'::jsonb` |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `timezone('utc'::text, now())` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | não | `timezone('utc'::text, now())` |  |  |
| 11 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| quality_inspections_inspector_id_fkey | FOREIGN KEY | `FOREIGN KEY (inspector_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| quality_inspections_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| quality_inspections_product_id_fkey | FOREIGN KEY | `FOREIGN KEY (product_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| quality_inspections_status_check | CHECK | `CHECK (status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text]))` |  |  | sim |
| quality_inspections_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_quality_inspections_inspector_id | btree | inspector_id | não | sim |  | `CREATE INDEX idx_quality_inspections_inspector_id ON public.quality_inspections USING btree (inspector_id)` |
| idx_quality_inspections_product_id | btree | product_id | não | sim |  | `CREATE INDEX idx_quality_inspections_product_id ON public.quality_inspections USING btree (product_id)` |
| idx_quality_inspections_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_quality_inspections_tenant_id ON public.quality_inspections USING btree (tenant_id)` |
| quality_inspections_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX quality_inspections_pkey ON public.quality_inspections USING btree (id)` |


## Policies (RLS)

### `Admins can delete inspections`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK |  |

### `Authenticated users can read inspections`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `Inspectors and admins can update inspections`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((inspector_id = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `((inspector_id = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Inspectors create own inspections`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(inspector_id = auth.uid())` |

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
| update_quality_inspections_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
