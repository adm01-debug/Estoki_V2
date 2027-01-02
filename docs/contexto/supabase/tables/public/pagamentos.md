# public.pagamentos

> Registro unico de cobrancas geradas pelas edges pix-generate, boleto-generate, payment-create, invoice-generate e nfe-process.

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
| 2 | `metodo` | `text` | não |  |  |  |
| 3 | `origem` | `text` | não | `'edge'::text` |  |  |
| 4 | `referencia_externa` | `text` | sim |  |  |  |
| 5 | `valor` | `numeric(14,2)` | não |  |  |  |
| 6 | `descricao` | `text` | sim |  |  |  |
| 7 | `pagador_nome` | `text` | sim |  |  |  |
| 8 | `pagador_documento` | `text` | sim |  |  |  |
| 9 | `pagador_email` | `text` | sim |  |  |  |
| 10 | `status` | `text` | não | `'pendente'::text` |  |  |
| 11 | `vencimento` | `timestamp with time zone` | sim |  |  |  |
| 12 | `codigo_pagamento` | `text` | sim |  |  |  |
| 13 | `linha_digitavel` | `text` | sim |  |  |  |
| 14 | `dados` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 15 | `pedido_id` | `uuid` | sim |  |  |  |
| 16 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 17 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 18 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| pagamentos_metodo_check | CHECK | `CHECK (metodo = ANY (ARRAY['pix'::text, 'boleto'::text, 'cartao'::text, 'transferencia'::text]))` |  |  | sim |
| pagamentos_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| pagamentos_status_check | CHECK | `CHECK (status = ANY (ARRAY['pendente'::text, 'processando'::text, 'pago'::text, 'expirado'::text, 'cancelado'::text, 'falhou'::text]))` |  |  | sim |
| pagamentos_valor_check | CHECK | `CHECK (valor > 0::numeric)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_pagamentos_pedido | btree | pedido_id | não | sim |  | `CREATE INDEX idx_pagamentos_pedido ON public.pagamentos USING btree (pedido_id)` |
| idx_pagamentos_referencia_externa | btree | referencia_externa | sim | sim | `(referencia_externa IS NOT NULL)` | `CREATE UNIQUE INDEX idx_pagamentos_referencia_externa ON public.pagamentos USING btree (referencia_externa) WHERE (referencia_externa IS NOT NULL)` |
| idx_pagamentos_status_created | btree | status, created_at | não | sim |  | `CREATE INDEX idx_pagamentos_status_created ON public.pagamentos USING btree (status, created_at DESC)` |
| pagamentos_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX pagamentos_pkey ON public.pagamentos USING btree (id)` |


## Policies (RLS)

### `pagamentos_escrita_gestor`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` |

### `pagamentos_leitura_autenticada`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((tenant_id = effective_tenant_id()) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trigger_touch_pagamentos | BEFORE | UPDATE | ROW | enabled | public.touch_pagamentos_updated_at |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
