# public.inventario_ciclos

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
| 2 | `nome` | `text` | não |  |  |  |
| 3 | `descricao` | `text` | sim |  |  |  |
| 4 | `tipo` | `text` | não | `'zona'::text` |  |  |
| 5 | `zona_alvo` | `text` | sim |  |  |  |
| 6 | `porta_palete_alvo` | `text` | sim |  |  |  |
| 7 | `data_agendada` | `date` | não |  |  |  |
| 8 | `data_inicio` | `timestamp with time zone` | sim |  |  |  |
| 9 | `data_fim` | `timestamp with time zone` | sim |  |  |  |
| 10 | `status` | `status_ciclo_inventario` | não | `'agendado'::status_ciclo_inventario` |  |  |
| 11 | `total_posicoes` | `integer` | sim | `0` |  |  |
| 12 | `posicoes_contadas` | `integer` | sim | `0` |  |  |
| 13 | `divergencias_encontradas` | `integer` | sim | `0` |  |  |
| 14 | `acuracidade` | `numeric(5,2)` | sim |  |  |  |
| 15 | `responsavel_id` | `uuid` | sim |  |  |  |
| 16 | `observacoes` | `text` | sim |  |  |  |
| 17 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 18 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 19 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| inventario_ciclos_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| inventario_ciclos_responsavel_id_fkey | FOREIGN KEY | `FOREIGN KEY (responsavel_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| inventario_ciclos_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.inventario_contagens | inventario_contagens_ciclo_id_fkey | ciclo_id | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_inventario_ciclos_data | btree | data_agendada | não | sim |  | `CREATE INDEX idx_inventario_ciclos_data ON public.inventario_ciclos USING btree (data_agendada)` |
| idx_inventario_ciclos_responsavel_id | btree | responsavel_id | não | sim |  | `CREATE INDEX idx_inventario_ciclos_responsavel_id ON public.inventario_ciclos USING btree (responsavel_id)` |
| idx_inventario_ciclos_status | btree | status | não | sim |  | `CREATE INDEX idx_inventario_ciclos_status ON public.inventario_ciclos USING btree (status)` |
| idx_inventario_ciclos_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_inventario_ciclos_tenant_id ON public.inventario_ciclos USING btree (tenant_id)` |
| inventario_ciclos_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX inventario_ciclos_pkey ON public.inventario_ciclos USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can manage inventory cycles`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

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
| update_inventario_ciclos_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
