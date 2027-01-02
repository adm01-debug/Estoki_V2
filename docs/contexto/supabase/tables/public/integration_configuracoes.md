# public.integration_configuracoes

> Configuracao NAO secreta das integracoes externas (SAP, TOTVS, Amazon, ML, iFood, Rappi). Uma por tenant e provedor. F081.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 1 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `tenant_id` | `uuid` | não | `default_tenant_id()` |  |  |
| 3 | `provedor` | `text` | não |  |  |  |
| 4 | `rotulo` | `text` | não | `''::text` |  |  |
| 5 | `base_url` | `text` | sim |  |  |  |
| 6 | `marketplace_id` | `text` | sim |  |  |  |
| 7 | `ativo` | `boolean` | não | `true` |  |  |
| 8 | `atualizado_por` | `uuid` | sim |  |  |  |
| 9 | `atualizado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `criado_em` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| integration_configuracoes_atualizado_por_fkey | FOREIGN KEY | `FOREIGN KEY (atualizado_por) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| integration_configuracoes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| integration_configuracoes_provedor_check | CHECK | `CHECK (provedor = ANY (ARRAY['sap'::text, 'totvs'::text, 'amazon'::text, 'mercado-livre'::text, 'ifood'::text, 'rappi'::text]))` |  |  | sim |
| integration_configuracoes_tenant_provedor_uk | UNIQUE | `UNIQUE (tenant_id, provedor)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.integration_credenciais | integration_credenciais_configuracao_id_fkey | configuracao_id | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| integration_configuracoes_atualizado_por_idx | btree | atualizado_por | não | sim |  | `CREATE INDEX integration_configuracoes_atualizado_por_idx ON public.integration_configuracoes USING btree (atualizado_por)` |
| integration_configuracoes_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX integration_configuracoes_pkey ON public.integration_configuracoes USING btree (id)` |
| integration_configuracoes_tenant_idx | btree | tenant_id | não | sim |  | `CREATE INDEX integration_configuracoes_tenant_idx ON public.integration_configuracoes USING btree (tenant_id)` |
| integration_configuracoes_tenant_provedor_uk | btree | tenant_id, provedor | sim | sim |  | `CREATE UNIQUE INDEX integration_configuracoes_tenant_provedor_uk ON public.integration_configuracoes USING btree (tenant_id, provedor)` |


## Policies (RLS)

### `integration_configuracoes_admin_all`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_integration_configuracao_trocou_destino | AFTER | UPDATE | ROW | enabled | public.integration_configuracao_trocou_destino |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
