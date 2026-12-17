# public.ondas_separacao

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
| 2 | `codigo` | `text` | não |  |  |  |
| 3 | `descricao` | `text` | sim |  |  |  |
| 4 | `zona_alvo` | `text` | sim |  |  |  |
| 5 | `rota` | `text` | sim |  |  |  |
| 6 | `status` | `status_onda` | não | `'pendente'::status_onda` |  |  |
| 7 | `prioridade` | `prioridade_tarefa` | não | `'media'::prioridade_tarefa` |  |  |
| 8 | `data_criacao` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `data_inicio` | `timestamp with time zone` | sim |  |  |  |
| 10 | `data_conclusao` | `timestamp with time zone` | sim |  |  |  |
| 11 | `total_tarefas` | `integer` | sim | `0` |  |  |
| 12 | `tarefas_concluidas` | `integer` | sim | `0` |  |  |
| 13 | `responsavel_id` | `uuid` | sim |  |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `version` | `integer` | não | `1` |  |  |
| 17 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ondas_separacao_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| ondas_separacao_responsavel_id_fkey | FOREIGN KEY | `FOREIGN KEY (responsavel_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| ondas_separacao_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.tarefas | tarefas_onda_id_fkey | onda_id | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_ondas_ativas | btree | status, data_criacao | não | sim | `(status = ANY (ARRAY['pendente'::status_onda, 'em_andamento'::status_onda]))` | `CREATE INDEX idx_ondas_ativas ON public.ondas_separacao USING btree (status, data_criacao DESC) WHERE (status = ANY (ARRAY['pendente'::status_onda, 'em_andamento'::status_onda]))` |
| idx_ondas_separacao_responsavel_id | btree | responsavel_id | não | sim |  | `CREATE INDEX idx_ondas_separacao_responsavel_id ON public.ondas_separacao USING btree (responsavel_id)` |
| idx_ondas_separacao_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_ondas_separacao_tenant_id ON public.ondas_separacao USING btree (tenant_id)` |
| ondas_separacao_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX ondas_separacao_pkey ON public.ondas_separacao USING btree (id)` |
| ondas_separacao_tenant_codigo_key | btree | tenant_id, codigo | sim | sim |  | `CREATE UNIQUE INDEX ondas_separacao_tenant_codigo_key ON public.ondas_separacao USING btree (tenant_id, codigo)` |


## Policies (RLS)

### `Admins and supervisors can manage waves`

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
| trg_ondas_separacao_version | BEFORE | UPDATE | ROW | enabled | public.increment_version |
| update_ondas_separacao_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
