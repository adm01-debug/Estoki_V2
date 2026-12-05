# public.armazens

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
| 2 | `codigo` | `text` | não |  |  |  |
| 3 | `nome` | `text` | não |  |  |  |
| 4 | `endereco` | `text` | sim |  |  |  |
| 5 | `cidade` | `text` | sim |  |  |  |
| 6 | `estado` | `text` | sim |  |  |  |
| 7 | `cep` | `text` | sim |  |  |  |
| 8 | `responsavel_id` | `uuid` | sim |  |  |  |
| 9 | `capacidade_total` | `integer` | sim |  |  |  |
| 10 | `ativo` | `boolean` | não | `true` |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| armazens_codigo_key | UNIQUE | `UNIQUE (codigo)` |  |  | sim |
| armazens_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| armazens_responsavel_id_fkey | FOREIGN KEY | `FOREIGN KEY (responsavel_id) REFERENCES profiles(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| armazens_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.lotes | lotes_warehouse_id_fkey | warehouse_id | SET NULL |
| public.orders | orders_warehouse_id_fkey | warehouse_id | SET NULL |
| public.posicoes_estoque | posicoes_estoque_warehouse_id_fkey | warehouse_id | SET NULL |
| public.profiles | profiles_warehouse_id_fkey | warehouse_id | NO ACTION |
| public.tarefas | tarefas_warehouse_id_fkey | warehouse_id | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| armazens_codigo_key | btree | codigo | sim | sim |  | `CREATE UNIQUE INDEX armazens_codigo_key ON public.armazens USING btree (codigo)` |
| armazens_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX armazens_pkey ON public.armazens USING btree (id)` |
| armazens_pkey_codigo | btree | codigo | sim | sim |  | `CREATE UNIQUE INDEX armazens_pkey_codigo ON public.armazens USING btree (codigo)` |
| idx_armazens_ativo | btree | ativo | não | sim | `(ativo = true)` | `CREATE INDEX idx_armazens_ativo ON public.armazens USING btree (ativo) WHERE (ativo = true)` |
| idx_armazens_responsavel_id | btree | responsavel_id | não | sim |  | `CREATE INDEX idx_armazens_responsavel_id ON public.armazens USING btree (responsavel_id)` |
| idx_armazens_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_armazens_tenant_id ON public.armazens USING btree (tenant_id)` |


## Policies (RLS)

### `armazens_delete`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `armazens_delete_admin`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |
| WITH CHECK |  |

### `armazens_insert`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `armazens_insert_admin`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |

### `armazens_select`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `armazens_select_all`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `armazens_update`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `armazens_update_admin`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |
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
| trg_armazens_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |
| update_armazens_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
