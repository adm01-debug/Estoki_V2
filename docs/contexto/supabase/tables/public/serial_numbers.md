# public.serial_numbers

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 9 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `numero_serial` | `text` | não |  |  |  |
| 3 | `lote_id` | `uuid` | sim |  |  |  |
| 4 | `produto_id` | `uuid` | sim |  |  |  |
| 5 | `posicao_id` | `uuid` | sim |  |  |  |
| 6 | `status` | `text` | não | `'disponivel'::text` |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| serial_numbers_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| serial_numbers_numero_serial_key | UNIQUE | `UNIQUE (numero_serial)` |  |  | sim |
| serial_numbers_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| serial_numbers_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| serial_numbers_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| serial_numbers_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_serial_numbers_lote | btree | lote_id | não | sim |  | `CREATE INDEX idx_serial_numbers_lote ON public.serial_numbers USING btree (lote_id)` |
| idx_serial_numbers_posicao | btree | posicao_id | não | sim | `(posicao_id IS NOT NULL)` | `CREATE INDEX idx_serial_numbers_posicao ON public.serial_numbers USING btree (posicao_id) WHERE (posicao_id IS NOT NULL)` |
| idx_serial_numbers_posicao_id | btree | posicao_id | não | sim |  | `CREATE INDEX idx_serial_numbers_posicao_id ON public.serial_numbers USING btree (posicao_id)` |
| idx_serial_numbers_produto | btree | produto_id | não | sim |  | `CREATE INDEX idx_serial_numbers_produto ON public.serial_numbers USING btree (produto_id)` |
| idx_serial_numbers_status | btree | status | não | sim |  | `CREATE INDEX idx_serial_numbers_status ON public.serial_numbers USING btree (status)` |
| idx_serial_numbers_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_serial_numbers_tenant_id ON public.serial_numbers USING btree (tenant_id)` |
| serial_numbers_numero_serial_key | btree | numero_serial | sim | sim |  | `CREATE UNIQUE INDEX serial_numbers_numero_serial_key ON public.serial_numbers USING btree (numero_serial)` |
| serial_numbers_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX serial_numbers_pkey ON public.serial_numbers USING btree (id)` |


## Policies (RLS)

### `serial_numbers_delete`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `serial_numbers_delete_admin_supervisor`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = ANY (ARRAY['admin'::app_role, 'supervisor'::app_role])))))` |
| WITH CHECK |  |

### `serial_numbers_insert`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'operador'::app_role))` |

### `serial_numbers_insert_all`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = ANY (ARRAY['admin'::app_role, 'supervisor'::app_role, 'operador'::app_role])))))` |

### `serial_numbers_select`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `serial_numbers_select_all`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `serial_numbers_update`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| WITH CHECK |  |

### `serial_numbers_update_admin_supervisor`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = ANY (ARRAY['admin'::app_role, 'supervisor'::app_role])))))` |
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
| trg_serial_numbers_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |
| update_serial_numbers_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
