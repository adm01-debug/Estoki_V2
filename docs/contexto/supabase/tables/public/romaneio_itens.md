# public.romaneio_itens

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
| 2 | `romaneio_id` | `uuid` | não |  |  |  |
| 3 | `produto_id` | `uuid` | sim |  |  |  |
| 4 | `lote_id` | `uuid` | sim |  |  |  |
| 5 | `quantidade` | `integer` | não | `1` |  |  |
| 6 | `peso_kg` | `numeric` | sim |  |  |  |
| 7 | `cliente` | `text` | não |  |  |  |
| 8 | `endereco_entrega` | `text` | não |  |  |  |
| 9 | `contato_cliente` | `text` | sim |  |  |  |
| 10 | `telefone_cliente` | `text` | sim |  |  |  |
| 11 | `pedido_referencia` | `text` | sim |  |  |  |
| 12 | `nf_saida` | `text` | sim |  |  |  |
| 13 | `observacoes` | `text` | sim |  |  |  |
| 14 | `ordem_entrega` | `integer` | sim | `1` |  |  |
| 15 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| romaneio_itens_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| romaneio_itens_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| romaneio_itens_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| romaneio_itens_romaneio_id_fkey | FOREIGN KEY | `FOREIGN KEY (romaneio_id) REFERENCES romaneios(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| romaneio_itens_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.comprovantes_entrega | comprovantes_entrega_romaneio_item_id_fkey | romaneio_item_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_romaneio_itens_lote_id | btree | lote_id | não | sim |  | `CREATE INDEX idx_romaneio_itens_lote_id ON public.romaneio_itens USING btree (lote_id)` |
| idx_romaneio_itens_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_romaneio_itens_produto_id ON public.romaneio_itens USING btree (produto_id)` |
| idx_romaneio_itens_romaneio_id | btree | romaneio_id | não | sim |  | `CREATE INDEX idx_romaneio_itens_romaneio_id ON public.romaneio_itens USING btree (romaneio_id)` |
| idx_romaneio_itens_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_romaneio_itens_tenant_id ON public.romaneio_itens USING btree (tenant_id)` |
| romaneio_itens_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX romaneio_itens_pkey ON public.romaneio_itens USING btree (id)` |
| romaneio_itens_romaneio_lote_uidx | btree | romaneio_id, lote_id | sim | sim | `(lote_id IS NOT NULL)` | `CREATE UNIQUE INDEX romaneio_itens_romaneio_lote_uidx ON public.romaneio_itens USING btree (romaneio_id, lote_id) WHERE (lote_id IS NOT NULL)` |


## Policies (RLS)

### `Admins and supervisors can manage manifest items`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Authorized users can view manifest items`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role) OR (EXISTS ( SELECT 1    FROM romaneios r   WHERE ((r.id = romaneio_itens.romaneio_id) AND (r.responsavel_id = ( SELECT auth.uid() AS uid))))))` |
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
| trg_romaneio_item_lote_exclusivo | BEFORE | INSERT OR UPDATE | ROW | enabled | public.fn_romaneio_item_lote_exclusivo |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
