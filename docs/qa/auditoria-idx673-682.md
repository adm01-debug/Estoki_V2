# Auditoria (lente "advogado da implementação") — idx 673-682

Reverificação estática dos 10 itens abaixo (INV#236-245), julgados `parcial`/`nao_implementado`
por análise anterior. Checkout: HEAD `37217c6` (main, 28/11/2026). Cada arquivo citado foi lido
de verdade neste checkout; sem evidência = sem afirmação.

## idx 673 — INV#236 — Multi-tenant furo 1: NULL permissivo em `tenant_isolation`

**Status proposto:** `nao_implementado` → **Status final: `parcial`** (veredito revertido)

A evidência original (`supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:84-85`)
está correta para o estado em 22/11/2026, mas existe correção posterior no mesmo checkout:
`supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql` — migration datada de
27/11/2026 (commit `2026-11-26 01:17:00 -0300`, portanto já no histórico antes do HEAD atual).

- Linha 15-17 do cabeçalho declara o objetivo: "`tenant_id` vira NOT NULL com DEFAULT
  effective_tenant_id() em TODA coluna tenant_id de public (...). Fecha a ORIGEM do vazamento".
- Linhas 46-73 (bloco 1): para toda coluna `tenant_id` nullable de `public` sem linha NULL
  (`n_nulos = 0`), aplica `ALTER TABLE ... ALTER COLUMN tenant_id SET NOT NULL` (linha 70) e
  `SET DEFAULT public.effective_tenant_id()` quando faltava (linha 66).
- Linhas 75-95 (bloco 2): em toda tabela cuja `tenant_id` ficou `NOT NULL`, reescreve a policy
  `tenant_isolation` removendo o `tenant_id IS NULL OR` do predicado (linha 90-91):
  `USING (tenant_id = public.effective_tenant_id())`.
- Linhas 133-181: bloco de prova que faz a migration inteira falhar (`RAISE EXCEPTION`) se
  sobrar qualquer coluna `tenant_id` nullable (linha 148) ou qualquer predicado `tenant_isolation`
  com `is null` (linha 156) — ou seja, a própria migration se autoinvalida se não fechar o furo.

Isso contradiz a afirmação original "nenhuma correção aplicada: a policy continua permissiva
para NULL" — existe migration de código dedicada exatamente a este furo, e
`docs/qa/03-ACHADOS.md` (achado F438) confirma independentemente que essa migration está
presente e idêntica em `main` ("a migration `20261127090000_SEC_tenant_isolation_endurecer.sql`
e identica").

Por que `parcial` e não `implementado`: (1) a correção é só para a policy genérica
`tenant_isolation`; a migration exclui deliberadamente `user_roles` do endurecimento
(linha 18 e 47-48: "`user_roles` nao tem a policy tenant_isolation... ficaria de fora do
endurecimento") — aquela tabela mantém sua própria policy com `tenant_id IS NULL OR ...`
(`20261122150000_WMS9_fase3b_isola_user_roles.sql:30-38`, by design, papel global); (2) o
bloco 1 só aplica `NOT NULL` às tabelas sem linha `NULL` no momento em que a migration correu
em produção (`n_nulos = 0`); se alguma tabela tivesse linha legada naquele instante, ficaria
"PULADO" (linha 60) e sua policy permanece com o predicado antigo — este repo não dá acesso a
banco de produção para confirmar que toda tabela realmente zerou `n_nulos` (migration aplicada
≠ migration no arquivo, AGENTS.md).

## idx 674 — INV#237 — Multi-tenant furo 2: service_role nas edges ignora tenant_isolation

**Status mantido: `nao_implementado`**

- `grep -rl SERVICE_ROLE_KEY supabase/functions --include="*.ts"` fora de `_shared/`/`tests/`
  retorna 198 arquivos (confirma a contagem da evidência original).
- `grep -rl tenant_id supabase/functions --include="*.ts"` (fora de tests) retorna só 3 arquivos:
  `supabase/functions/notify-user/index.ts`, `supabase/functions/notifications/index.ts` e
  `supabase/functions/_shared/schemas.ts:842`, e este último é apenas um campo de validação Zod
  (`tenant_id: z.string().uuid().nullish()`), não um filtro aplicado a query nenhuma.
- Nenhum helper em `supabase/functions/_shared/` aplica `effective_tenant_id()`/filtro de
  `tenant_id` a queries feitas com `service_role` (que tem `BYPASSRLS` no Postgres do Supabase).

Confirmado: o furo descrito persiste sem correção no código.

## idx 675 — INV#238 — Multi-tenant furo 3: funções SECURITY DEFINER contornam o isolamento

**Status mantido: `nao_implementado`**

`supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:112-152` é a
definição vigente de `move_stock` (não há `CREATE OR REPLACE FUNCTION public.move_stock` mais
recente no repo). Linha 123: `SECURITY DEFINER`. Corpo (linhas 126-152 lidas): valida
`auth.uid()` não nulo, valida `p_operador_id` contra a sessão ou papel admin/supervisor
(`has_role`), valida quantidade > 0 e origem/destino — nenhuma referência a `tenant_id` ou
`effective_tenant_id()`. SECURITY DEFINER roda com privilégio do owner da função, contornando
RLS/RESTRICTIVE independente do endurecimento do idx 673. Confirmado sem correção.

## idx 676 — INV#239 — Multi-tenant furo 4: papel (role) global, não por tenant

**Status mantido: `parcial`**

- `supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql:45-58` confirma `has_role()`
  filtrando por `tenant_id IS NULL OR tenant_id = effective_tenant_id()`; comentário final do
  arquivo ("Tenant onde a role vale... NULL = global, vale em todos") confirma que role legada/nova
  sem tenant explícito permanece global — e o endurecimento do idx 673
  (`20261127090000_SEC_tenant_isolation_endurecer.sql:47-48`) exclui `user_roles` de propósito,
  então esse NULL global não foi fechado por aquela migration.
- `grep -n "tenant_id|tenant" src/pages/admin/RolesPage.tsx` não retorna nenhuma linha: a tela de
  administração de papéis não exibe nem permite escolher tenant da role. `src/hooks/useCurrentTenant.ts:24`
  usa `tenant_id` só para resolver o tenant do usuário logado, não para a tela de roles.

Lacunas confirmadas como no veredito original.

## idx 677 — INV#240 — Multi-filial (warehouse_id, WMS-38) sem isolamento no banco ou frontend

**Status mantido: `nao_implementado`**

`supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql` (arquivo completo lido):
adiciona `warehouse_id` em `posicoes_estoque`, `lotes`, `orders`, `tarefas` (linhas 7-17),
backfill (19-33), índices (36-41) e a RPC `get_multi_warehouse_dashboard()` (linhas 44-108),
`SECURITY DEFINER`, que só checa papel admin/supervisor (linhas 51-53) e depois agrega **todas**
as filiais via `GROUP BY warehouse_id` sem filtrar pela filial do usuário (linhas 56-105). Nenhuma
ocorrência de `POLICY`/`RLS` no arquivo. Confirmado: nenhuma RLS por `warehouse_id`, nenhuma
restrição de UI à filial do usuário.

## idx 678 — INV#241 — `supabase/config.toml` sem auth hook (custom access token)

**Status mantido: `nao_implementado`**

`supabase/config.toml` (58 linhas, lido por completo): nenhuma seção `[auth.hook...]` nem
`custom_access_token`; as únicas linhas com `auth.`/`hook` são comentário sobre WebAuthn/crons
(linhas 9-13). Confirmado.

## idx 679 — INV#242 — `docs/agentes/mapa-repo.md` defasado

**Status mantido: `nao_implementado`**

`docs/agentes/mapa-repo.md:34` ainda diz "163 `.sql`, sem subpastas"; `ls supabase/migrations/*.sql
| wc -l` no HEAD atual = 209 (defasagem de 46, ~28%). `docs/agentes/mapa-repo.md:35` diz "flat,
38 arquivos"; `find scripts -maxdepth 1 -type f | wc -l` = 43. Confirmado, números não corrigidos.

## idx 680 — INV#243 — `docs/ROADMAP.md` vencido

**Status mantido: `nao_implementado`**

`docs/ROADMAP.md:1-9` ainda tem "## 📅 Q1 2025" com itens de Janeiro/Fevereiro não marcados.
`git log -1 --format=%ci -- docs/ROADMAP.md` = `2026-11-12 17:03:49 -0300`; nenhum commit
posterior tocou o arquivo. Confirmado.

## idx 681 — INV#244 — `docs/qa/01-INVENTARIO.md` repete "Vite 5" e `vite.config.ts:40` errados

**Status mantido: `nao_implementado`**

`docs/qa/01-INVENTARIO.md:19` ainda diz "Vite 5" (`package.json:220` tem `"vite": "^6.4.6"`).
`docs/qa/01-INVENTARIO.md:28` ainda cita `vite.config.ts:40` para a porta; a porta real está em
`vite.config.ts:59` (`port: 8080`). `git log -1 --format=%ci -- docs/qa/01-INVENTARIO.md` =
`2026-11-23 06:52:38 -0300`, sem correção desde então. O próprio arquivo, na linha 764, já
reconhece o erro ("repete 'Vite 5' e 'vite.config.ts:40', ambos errados") sem corrigir as linhas
19 e 28 citadas — ou seja, o erro é documentado em outro ponto do mesmo arquivo, mas não corrigido
onde está. Confirmado.

## idx 682 — INV#245 — Repo sem ledger de migrations (aplicada ≠ existe)

**Status mantido: `nao_implementado`**

`docs/agentes/banco.md:42`: "Não existe ledger, manifesto ou catálogo de schema commitado neste
repo". `AGENTS.md:91`: "DDL = arquivo em `supabase/migrations/` (163 hoje, sem ledger neste
repo)" — hoje são 209 arquivos, a lacuna de contagem já é o idx 679, mas a ausência de ledger
persiste. `scripts/inventario/gerar-banco.mjs` e `scripts/inventario/banco.sql` geram um
snapshot do estado do banco (`banco.json`), não um ledger de quais `.sql` de
`supabase/migrations/` foram de fato aplicados em produção. Nenhum arquivo/tabela de ledger
encontrado. Confirmado.

---

Gerado por sessão de auditoria automatizada; nenhum arquivo de código foi alterado, apenas este
documento.
