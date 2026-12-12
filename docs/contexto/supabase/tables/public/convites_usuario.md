# public.convites_usuario

> V008/V018: convites de acesso criados em /admin/usuarios. O usuario e criado em auth.users pela edge function admin-convidar-usuario e o convite fica marcado com aceito_em.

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
| 2 | `email` | `text` | não |  |  |  |
| 3 | `nome` | `text` | sim |  |  |  |
| 4 | `role` | `app_role` | não | `'operador'::app_role` |  |  |
| 5 | `papel_origem` | `text` | sim |  |  |  |
| 6 | `convidado_por` | `uuid` | sim |  |  |  |
| 7 | `criado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `aceito_em` | `timestamp with time zone` | sim |  |  |  |
| 9 | `cancelado_em` | `timestamp with time zone` | sim |  |  |  |
| 10 | `erro` | `text` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| convites_usuario_convidado_por_fkey | FOREIGN KEY | `FOREIGN KEY (convidado_por) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| convites_usuario_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| convites_usuario_email_aberto_key | btree |  | sim | sim | `((aceito_em IS NULL) AND (cancelado_em IS NULL))` | `CREATE UNIQUE INDEX convites_usuario_email_aberto_key ON public.convites_usuario USING btree (lower(email)) WHERE ((aceito_em IS NULL) AND (cancelado_em IS NULL))` |
| convites_usuario_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX convites_usuario_pkey ON public.convites_usuario USING btree (id)` |


## Policies (RLS)

### `convites_usuario_escrita_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `convites_usuario_leitura`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR (lower(email) = lower(COALESCE((auth.jwt() ->> 'email'::text), ''::text))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
