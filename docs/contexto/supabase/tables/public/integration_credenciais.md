# public.integration_credenciais

> Segredo das integracoes cifrado com pgp_sym_encrypt (chave integration_secret_key do Vault). Sem SELECT para authenticated; leitura so pela RPC integration_credencial_ler, restrita a service_role. F081.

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
| 1 | `configuracao_id` | `uuid` | não |  |  |  |
| 2 | `tenant_id` | `uuid` | não | `default_tenant_id()` |  |  |
| 3 | `segredo` | `bytea` | não |  |  |  |
| 4 | `segredo_sufixo` | `text` | sim |  |  |  |
| 5 | `atualizado_por` | `uuid` | sim |  |  |  |
| 6 | `atualizado_em` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| integration_credenciais_atualizado_por_fkey | FOREIGN KEY | `FOREIGN KEY (atualizado_por) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| integration_credenciais_configuracao_id_fkey | FOREIGN KEY | `FOREIGN KEY (configuracao_id) REFERENCES integration_configuracoes(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| integration_credenciais_pkey | PRIMARY KEY | `PRIMARY KEY (configuracao_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| integration_credenciais_atualizado_por_idx | btree | atualizado_por | não | sim |  | `CREATE INDEX integration_credenciais_atualizado_por_idx ON public.integration_credenciais USING btree (atualizado_por)` |
| integration_credenciais_pkey | btree | configuracao_id | sim | sim |  | `CREATE UNIQUE INDEX integration_credenciais_pkey ON public.integration_credenciais USING btree (configuracao_id)` |


## Policies (RLS)

### `integration_credenciais_sem_acesso_de_usuario`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | anon, authenticated |
| USING | `false` |
| WITH CHECK | `false` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
