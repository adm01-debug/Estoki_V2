# public.estoque_posicao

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
| 2 | `posicao_id` | `uuid` | não |  |  |  |
| 3 | `produto_id` | `uuid` | não |  |  |  |
| 4 | `lote_id` | `uuid` | sim |  |  |  |
| 5 | `quantidade` | `integer` | não | `0` |  |  |
| 6 | `data_entrada` | `timestamp with time zone` | não | `now()` |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `version` | `integer` | não | `1` |  |  |
| 10 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ck_estoque_posicao_qtd_nao_negativa | CHECK | `CHECK (quantidade >= 0)` |  |  | sim |
| estoque_posicao_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| estoque_posicao_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| estoque_posicao_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| estoque_posicao_posicao_id_produto_id_lote_id_key | UNIQUE | `UNIQUE NULLS NOT DISTINCT (posicao_id, produto_id, lote_id)` |  |  | sim |
| estoque_posicao_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| estoque_posicao_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| estoque_posicao_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX estoque_posicao_pkey ON public.estoque_posicao USING btree (id)` |
| estoque_posicao_posicao_id_produto_id_lote_id_key | btree | posicao_id, produto_id, lote_id | sim | sim |  | `CREATE UNIQUE INDEX estoque_posicao_posicao_id_produto_id_lote_id_key ON public.estoque_posicao USING btree (posicao_id, produto_id, lote_id) NULLS NOT DISTINCT` |
| idx_estoque_posicao_lote | btree | lote_id | não | sim |  | `CREATE INDEX idx_estoque_posicao_lote ON public.estoque_posicao USING btree (lote_id)` |
| idx_estoque_posicao_posicao | btree | posicao_id | não | sim |  | `CREATE INDEX idx_estoque_posicao_posicao ON public.estoque_posicao USING btree (posicao_id)` |
| idx_estoque_posicao_produto | btree | produto_id | não | sim |  | `CREATE INDEX idx_estoque_posicao_produto ON public.estoque_posicao USING btree (produto_id)` |
| idx_estoque_posicao_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_estoque_posicao_tenant_id ON public.estoque_posicao USING btree (tenant_id)` |


## Policies (RLS)

### `Admins and supervisors can manage stock positions`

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
| trg_estoque_posicao_fill_tenant | BEFORE | INSERT | ROW | enabled | public.tg_estoque_posicao_fill_tenant |
| trg_estoque_posicao_version | BEFORE | UPDATE | ROW | enabled | public.increment_version |
| trg_sync_posicao_status_por_saldo | AFTER | INSERT OR DELETE OR UPDATE | ROW | enabled | public.sync_posicao_status_por_saldo |
| update_estoque_posicao_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
