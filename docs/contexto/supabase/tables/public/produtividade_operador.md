# public.produtividade_operador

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
| 2 | `operador_id` | `uuid` | não |  |  |  |
| 3 | `data` | `date` | não | `CURRENT_DATE` |  |  |
| 4 | `tarefas_concluidas` | `integer` | sim | `0` |  |  |
| 5 | `tarefas_atribuidas` | `integer` | sim | `0` |  |  |
| 6 | `tempo_total_minutos` | `integer` | sim | `0` |  |  |
| 7 | `itens_movimentados` | `integer` | sim | `0` |  |  |
| 8 | `taxa_acerto` | `numeric` | sim | `100` |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| produtividade_operador_operador_id_data_key | UNIQUE | `UNIQUE (operador_id, data)` |  |  | sim |
| produtividade_operador_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| produtividade_operador_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| produtividade_operador_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_produtividade_operador_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_produtividade_operador_tenant_id ON public.produtividade_operador USING btree (tenant_id)` |
| produtividade_operador_operador_id_data_key | btree | operador_id, data | sim | sim |  | `CREATE UNIQUE INDEX produtividade_operador_operador_id_data_key ON public.produtividade_operador USING btree (operador_id, data)` |
| produtividade_operador_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX produtividade_operador_pkey ON public.produtividade_operador USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can manage productivity`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Users can view own productivity`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((operador_id = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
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
| update_produtividade_operador_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
