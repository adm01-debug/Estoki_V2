# public.metricas_operacionais

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `data` | `date` | não | `CURRENT_DATE` |  |  |
| 3 | `itens_triados` | `integer` | sim | `0` |  |  |
| 4 | `tempo_total_triagem_minutos` | `integer` | sim | `0` |  |  |
| 6 | `itens_aprovados` | `integer` | sim | `0` |  |  |
| 7 | `itens_reprovados` | `integer` | sim | `0` |  |  |
| 9 | `pedidos_separados` | `integer` | sim | `0` |  |  |
| 10 | `itens_separados` | `integer` | sim | `0` |  |  |
| 11 | `erros_picking` | `integer` | sim | `0` |  |  |
| 13 | `tempo_total_picking_minutos` | `integer` | sim | `0` |  |  |
| 14 | `posicoes_totais` | `integer` | sim | `0` |  |  |
| 15 | `posicoes_ocupadas` | `integer` | sim | `0` |  |  |
| 17 | `volumes_recebidos` | `integer` | sim | `0` |  |  |
| 18 | `nfs_processadas` | `integer` | sim | `0` |  |  |
| 19 | `tempo_medio_recebimento_minutos` | `numeric` | sim | `0` |  |  |
| 20 | `movimentacoes_realizadas` | `integer` | sim | `0` |  |  |
| 21 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 22 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 27 | `tempo_medio_triagem_minutos` | `numeric` | sim | ` CASE     WHEN (itens_triados > 0) THEN ((tempo_total_triagem_minutos)::numeric / (itens_triados)::numeric)     ELSE (0)::numeric END` | s |  |
| 28 | `taxa_aprovacao` | `numeric` | sim | ` CASE     WHEN (itens_triados > 0) THEN (((itens_aprovados)::numeric / (itens_triados)::numeric) * (100)::numeric)     ELSE (0)::numeric END` | s |  |
| 29 | `acuracidade_picking` | `numeric` | sim | ` CASE     WHEN (itens_separados > 0) THEN ((((itens_separados - erros_picking))::numeric / (itens_separados)::numeric) * (100)::numeric)     ELSE (100)::numeric END` | s |  |
| 30 | `taxa_ocupacao` | `numeric` | sim | ` CASE     WHEN (posicoes_totais > 0) THEN (((posicoes_ocupadas)::numeric / (posicoes_totais)::numeric) * (100)::numeric)     ELSE (0)::numeric END` | s |  |
| 31 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| metricas_operacionais_data_key | UNIQUE | `UNIQUE (data)` |  |  | sim |
| metricas_operacionais_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| metricas_operacionais_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_metricas_operacionais_tenant_data | btree | tenant_id, data | não | sim |  | `CREATE INDEX idx_metricas_operacionais_tenant_data ON public.metricas_operacionais USING btree (tenant_id, data DESC)` |
| idx_metricas_operacionais_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_metricas_operacionais_tenant_id ON public.metricas_operacionais USING btree (tenant_id)` |
| metricas_operacionais_data_key | btree | data | sim | sim |  | `CREATE UNIQUE INDEX metricas_operacionais_data_key ON public.metricas_operacionais USING btree (data)` |
| metricas_operacionais_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX metricas_operacionais_pkey ON public.metricas_operacionais USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can manage metrics`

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
| update_metricas_operacionais_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
