# public.romaneios

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `codigo` | `text` | não |  |  |  |
| 3 | `data_criacao` | `timestamp with time zone` | não | `now()` |  |  |
| 4 | `data_prevista_entrega` | `date` | sim |  |  |  |
| 5 | `data_saida` | `timestamp with time zone` | sim |  |  |  |
| 6 | `data_retorno` | `timestamp with time zone` | sim |  |  |  |
| 7 | `status` | `status_romaneio` | não | `'rascunho'::status_romaneio` |  |  |
| 8 | `motorista` | `text` | sim |  |  |  |
| 9 | `placa_veiculo` | `text` | sim |  |  |  |
| 10 | `tipo_veiculo` | `text` | sim |  |  |  |
| 11 | `rota` | `text` | sim |  |  |  |
| 12 | `observacoes` | `text` | sim |  |  |  |
| 13 | `total_volumes` | `integer` | sim | `0` |  |  |
| 14 | `total_peso_kg` | `numeric` | sim | `0` |  |  |
| 15 | `total_entregas` | `integer` | sim | `0` |  |  |
| 16 | `entregas_realizadas` | `integer` | sim | `0` |  |  |
| 17 | `responsavel_id` | `uuid` | sim |  |  |  |
| 18 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 19 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 20 | `version` | `integer` | não | `1` |  |  |
| 21 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| romaneios_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| romaneios_responsavel_id_fkey | FOREIGN KEY | `FOREIGN KEY (responsavel_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| romaneios_tenant_codigo_key | UNIQUE | `UNIQUE NULLS NOT DISTINCT (tenant_id, codigo)` |  |  | sim |
| romaneios_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.comprovantes_entrega | comprovantes_entrega_romaneio_id_fkey | romaneio_id | NO ACTION |
| public.romaneio_itens | romaneio_itens_romaneio_id_fkey | romaneio_id | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_romaneios_codigo | btree | codigo | não | sim |  | `CREATE INDEX idx_romaneios_codigo ON public.romaneios USING btree (codigo)` |
| idx_romaneios_responsavel_id | btree | responsavel_id | não | sim |  | `CREATE INDEX idx_romaneios_responsavel_id ON public.romaneios USING btree (responsavel_id)` |
| idx_romaneios_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_romaneios_tenant_id ON public.romaneios USING btree (tenant_id)` |
| romaneios_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX romaneios_pkey ON public.romaneios USING btree (id)` |
| romaneios_tenant_codigo_key | btree | tenant_id, codigo | sim | sim |  | `CREATE UNIQUE INDEX romaneios_tenant_codigo_key ON public.romaneios USING btree (tenant_id, codigo) NULLS NOT DISTINCT` |


## Policies (RLS)

### `Admins and supervisors can manage manifests`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Staff or assigned driver can view romaneios`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR (responsavel_id = auth.uid()))` |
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
| trg_romaneios_version | BEFORE | UPDATE | ROW | enabled | public.increment_version |
| trg_valida_lotes_romaneio_ativacao | BEFORE | INSERT OR UPDATE | ROW | enabled | public.valida_lotes_romaneio_ativacao |
| update_romaneios_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
