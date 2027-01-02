# public.pedidos_esperados

> Pedido fechado no Champions (pedido.formalizado v2): o que o Estoque pode esperar. Nao e lote nem saldo.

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
| 2 | `tenant_id` | `uuid` | não |  |  |  |
| 3 | `champions_pedido_id` | `text` | não |  |  |  |
| 4 | `numero` | `text` | não |  |  |  |
| 5 | `entrega_prometida_ate` | `date` | não |  |  |  |
| 6 | `itens` | `jsonb` | não |  |  | Um objeto por item do pedido: champions_item_id, produto, sku, cor, tamanho, fornecimento e quantidade. Sem preco. |
| 7 | `eh_teste` | `boolean` | não | `(numero ~~ 'TESTE-%'::text)` | s | Pedido de teste: o numero comeca por TESTE-. |
| 8 | `evento_id` | `uuid` | não |  |  |  |
| 9 | `ocorrido_em` | `timestamp with time zone` | não |  |  |  |
| 10 | `recebido_em` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `atualizado_em` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| pedidos_esperados_champions_pedido_id_check | CHECK | `CHECK (btrim(champions_pedido_id) <> ''::text)` |  |  | sim |
| pedidos_esperados_itens_check | CHECK | `CHECK (jsonb_typeof(itens) = 'array'::text)` |  |  | sim |
| pedidos_esperados_numero_check | CHECK | `CHECK (btrim(numero) <> ''::text)` |  |  | sim |
| pedidos_esperados_pedido_key | UNIQUE | `UNIQUE (tenant_id, champions_pedido_id)` |  |  | sim |
| pedidos_esperados_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| pedidos_esperados_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| pedidos_esperados_pedido_key | btree | tenant_id, champions_pedido_id | sim | sim |  | `CREATE UNIQUE INDEX pedidos_esperados_pedido_key ON public.pedidos_esperados USING btree (tenant_id, champions_pedido_id)` |
| pedidos_esperados_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX pedidos_esperados_pkey ON public.pedidos_esperados USING btree (id)` |


## Policies (RLS)

### `pedidos_esperados_leitura`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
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

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | SELECT |
