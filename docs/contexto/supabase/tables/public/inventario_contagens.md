# public.inventario_contagens

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `ciclo_id` | `uuid` | não |  |  |  |
| 3 | `posicao_id` | `uuid` | não |  |  |  |
| 4 | `produto_id` | `uuid` | sim |  |  |  |
| 5 | `lote_id` | `uuid` | sim |  |  |  |
| 6 | `quantidade_sistema` | `integer` | não | `0` |  |  |
| 7 | `quantidade_contada` | `integer` | sim |  |  |  |
| 8 | `status` | `status_contagem` | não | `'pendente'::status_contagem` |  |  |
| 9 | `contado_por` | `uuid` | sim |  |  |  |
| 10 | `data_contagem` | `timestamp with time zone` | sim |  |  |  |
| 11 | `recontagem_necessaria` | `boolean` | sim | `false` |  |  |
| 12 | `quantidade_recontada` | `integer` | sim |  |  |  |
| 13 | `recontado_por` | `uuid` | sim |  |  |  |
| 14 | `data_recontagem` | `timestamp with time zone` | sim |  |  |  |
| 15 | `ajuste_realizado` | `boolean` | sim | `false` |  |  |
| 16 | `justificativa_ajuste` | `text` | sim |  |  |  |
| 17 | `ajustado_por` | `uuid` | sim |  |  |  |
| 18 | `data_ajuste` | `timestamp with time zone` | sim |  |  |  |
| 19 | `observacoes` | `text` | sim |  |  |  |
| 20 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 21 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 22 | `version` | `integer` | não | `1` |  |  |
| 23 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ck_inv_contagens_qtd_contada | CHECK | `CHECK (quantidade_contada IS NULL OR quantidade_contada >= 0)` |  |  | sim |
| ck_inv_contagens_qtd_recontada | CHECK | `CHECK (quantidade_recontada IS NULL OR quantidade_recontada >= 0)` |  |  | sim |
| ck_inv_contagens_qtd_sistema | CHECK | `CHECK (quantidade_sistema >= 0)` |  |  | sim |
| inventario_contagens_ajustado_por_fkey | FOREIGN KEY | `FOREIGN KEY (ajustado_por) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| inventario_contagens_ciclo_id_fkey | FOREIGN KEY | `FOREIGN KEY (ciclo_id) REFERENCES inventario_ciclos(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| inventario_contagens_ciclo_id_posicao_id_produto_id_lote_id_key | UNIQUE | `UNIQUE (ciclo_id, posicao_id, produto_id, lote_id)` |  |  | sim |
| inventario_contagens_contado_por_fkey | FOREIGN KEY | `FOREIGN KEY (contado_por) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| inventario_contagens_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| inventario_contagens_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| inventario_contagens_posicao_id_fkey | FOREIGN KEY | `FOREIGN KEY (posicao_id) REFERENCES posicoes_estoque(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| inventario_contagens_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| inventario_contagens_recontado_por_fkey | FOREIGN KEY | `FOREIGN KEY (recontado_por) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| inventario_contagens_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_inventario_contagens_ajustado_por | btree | ajustado_por | não | sim |  | `CREATE INDEX idx_inventario_contagens_ajustado_por ON public.inventario_contagens USING btree (ajustado_por)` |
| idx_inventario_contagens_ciclo | btree | ciclo_id | não | sim |  | `CREATE INDEX idx_inventario_contagens_ciclo ON public.inventario_contagens USING btree (ciclo_id)` |
| idx_inventario_contagens_contado_por | btree | contado_por | não | sim |  | `CREATE INDEX idx_inventario_contagens_contado_por ON public.inventario_contagens USING btree (contado_por)` |
| idx_inventario_contagens_lote | btree | lote_id | não | sim |  | `CREATE INDEX idx_inventario_contagens_lote ON public.inventario_contagens USING btree (lote_id)` |
| idx_inventario_contagens_posicao | btree | posicao_id | não | sim |  | `CREATE INDEX idx_inventario_contagens_posicao ON public.inventario_contagens USING btree (posicao_id)` |
| idx_inventario_contagens_produto | btree | produto_id | não | sim |  | `CREATE INDEX idx_inventario_contagens_produto ON public.inventario_contagens USING btree (produto_id)` |
| idx_inventario_contagens_recontado_por | btree | recontado_por | não | sim |  | `CREATE INDEX idx_inventario_contagens_recontado_por ON public.inventario_contagens USING btree (recontado_por)` |
| idx_inventario_contagens_status | btree | status | não | sim |  | `CREATE INDEX idx_inventario_contagens_status ON public.inventario_contagens USING btree (status)` |
| idx_inventario_contagens_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_inventario_contagens_tenant_id ON public.inventario_contagens USING btree (tenant_id)` |
| inventario_contagens_ciclo_id_posicao_id_produto_id_lote_id_key | btree | ciclo_id, posicao_id, produto_id, lote_id | sim | sim |  | `CREATE UNIQUE INDEX inventario_contagens_ciclo_id_posicao_id_produto_id_lote_id_key ON public.inventario_contagens USING btree (ciclo_id, posicao_id, produto_id, lote_id)` |
| inventario_contagens_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX inventario_contagens_pkey ON public.inventario_contagens USING btree (id)` |


## Policies (RLS)

### `Admins and supervisors can manage inventory counts`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Operators can insert and update own counts`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((contado_por = ( SELECT auth.uid() AS uid)) OR (recontado_por = ( SELECT auth.uid() AS uid)))` |
| WITH CHECK |  |

### `Operators can insert own counts`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(contado_por = auth.uid())` |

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
| trg_inventario_contagens_version | BEFORE | UPDATE | ROW | enabled | public.increment_version |
| update_inventario_contagens_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
