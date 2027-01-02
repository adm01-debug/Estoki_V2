# public.conquistas_definicoes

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
| 2 | `codigo` | `text` | não |  |  |  |
| 3 | `nome` | `text` | não |  |  |  |
| 4 | `descricao` | `text` | não |  |  |  |
| 5 | `icone` | `text` | não | `'Trophy'::text` |  |  |
| 6 | `raridade` | `text` | não | `'comum'::text` |  |  |
| 7 | `categoria` | `text` | não | `'geral'::text` |  |  |
| 8 | `pontos` | `integer` | não | `10` |  |  |
| 9 | `meta` | `integer` | sim |  |  |  |
| 10 | `criterio` | `text` | não |  |  |  |
| 11 | `ativo` | `boolean` | não | `true` |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| conquistas_definicoes_categoria_check | CHECK | `CHECK (categoria = ANY (ARRAY['produtividade'::text, 'qualidade'::text, 'consistencia'::text, 'especial'::text, 'sazonal'::text]))` |  |  | sim |
| conquistas_definicoes_codigo_key | UNIQUE | `UNIQUE (codigo)` |  |  | sim |
| conquistas_definicoes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| conquistas_definicoes_raridade_check | CHECK | `CHECK (raridade = ANY (ARRAY['comum'::text, 'raro'::text, 'epico'::text, 'lendario'::text]))` |  |  | sim |
| conquistas_definicoes_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.conquistas_usuarios | conquistas_usuarios_conquista_id_fkey | conquista_id | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| conquistas_definicoes_codigo_key | btree | codigo | sim | sim |  | `CREATE UNIQUE INDEX conquistas_definicoes_codigo_key ON public.conquistas_definicoes USING btree (codigo)` |
| conquistas_definicoes_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX conquistas_definicoes_pkey ON public.conquistas_definicoes USING btree (id)` |
| idx_conquistas_definicoes_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_conquistas_definicoes_tenant_id ON public.conquistas_definicoes USING btree (tenant_id)` |


## Policies (RLS)

### `Admins can manage conquistas`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |

### `conquistas_definicoes_leitura_autenticada`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `ativo` |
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
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
