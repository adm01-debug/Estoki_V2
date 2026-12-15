# Auditoria (idx 632–642) — reverificação "advogado da implementação"

> Checkout: `main` @ `37217c6` (28/11/2026). Lente: tentar provar ERRADO cada status
> `parcial`/`nao_implementado` proposto; só derruba com evidência `arquivo:linha`.
> Resultado: os 10 itens foram **confirmados** — nenhuma lacuna encontrada que inverta o veredito.

## idx 632 — F243: service worker pré-cacheia o app inteiro (sem `globIgnores`)

**Mantido: `nao_implementado`.**

- `vite.config.ts:85` — `globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"]` dentro do bloco
  `workbox` (plugin `VitePWA`, `vite.config.ts:74-85`).
- `grep -n globIgnores vite.config.ts` → nenhum resultado no arquivo inteiro.

Sem `globIgnores`, qualquer chunk `.js` gerado (exceljs, jspdf, html2canvas, recharts,
useScanner etc.) entra no precache eager do SW.

## idx 633 — F244: Kanban de lotes sem memo/virtualização, `framer-motion layout` até 500 cards

**Mantido: `nao_implementado`.**

- `src/components/kanban/useKanbanData.ts:25` — `.limit(500)`; `:32` — `refetchInterval: 30000`;
  `:37-41` — canal `postgres_changes` com `event: "*"` na tabela `lotes` chamando `refetch()`
  direto, sem debounce.
- `src/components/kanban/KanbanColumn.tsx:30` — `<AnimatePresence mode="popLayout">`; `:33-37`
  — `.map` recriando `onClick={() => onLoteClick(lote)}` a cada render, sem `useCallback`.
- `src/components/kanban/LoteCard.tsx:19-25` — `<motion.div layout initial animate exit
transition>`.
- `grep -n "memo\|useCallback" src/components/kanban/*.tsx` → nenhuma ocorrência.

## idx 634 — F245: EstoquePage refaz busca de 1000 posições a cada evento realtime sem debounce

**Mantido: `nao_implementado`.**

- `src/services/inventoryService.ts:10-27` — `async getAll(limit = 1000)` com select aninhado
  (`saldos:estoque_posicao(...produto:produtos(...), lote:lotes(...))`).
- `src/features/inventory/hooks/useEstoque.ts:27-45` — canal `inventory-changes-...` com dois
  `.on("postgres_changes", { event: "*", ... })` (`posicoes_estoque` em `:29` e `estoque_posicao`
  em `:33`), cada um chamando `queryClient.invalidateQueries({ queryKey: ["estoque-posicoes"] })`
  direto, sem debounce/throttle.

## idx 636 — F247: 47 das 78 rotas autenticadas sem exigência de papel

**Mantido: `nao_implementado`.**

- `grep -c allowedRoles src/routes/wmsRoutes.tsx src/routes/featureRoutes.tsx` → **5** e **5**
  ocorrências.
- `grep -c "<Route" src/routes/wmsRoutes.tsx src/routes/featureRoutes.tsx` → **89** e **79**
  `<Route`, confirmando que a maioria não tem `allowedRoles`.
- `src/routes/wmsRoutes.tsx:266-273` — rota `path="ajustes"` → `<AjustesEstoque />`, sem
  `<ProtectedRoute>` nem `allowedRoles` (único guard de papel do arquivo aparece em `:168, :180,
:192, :204, :248`, todas `allowedRoles={["admin", "supervisor"]}`, não cobrindo `ajustes`).
- `AppLayout` continua sendo o único portão comum de sessão (de autenticação, não de papel) —
  não verificado um novo guard de rota-pai por papel nesta leitura.

## idx 637 — F248: `/ajustes` sem guard e SELECT de `ajustes_estoque` fechado ao operador

**Mantido: `nao_implementado`.**

- `src/routes/wmsRoutes.tsx:266-273` — confirma rota sem `ProtectedRoute`/`allowedRoles` (mesma
  evidência do idx 636).
- `src/hooks/useAdjustments.ts:60-67` — `createAdjustment` ainda faz
  `.insert([{ ...newAdj, operador_id: user.id }]).select().single()`.
- `grep -rn ajustes_estoque supabase/migrations/*.sql | grep -i policy` → só
  `supabase/migrations/20260715174652_804d6330-54cb-4cd2-876b-d6eb2fa585c6.sql:2-3`, que faz
  `ALTER POLICY` nas duas policies existentes ("Ajustes são visíveis para admins e supervisores"
  e "Qualquer operador autenticado pode criar pedido de ajuste") — nenhuma `CREATE POLICY` nova de
  SELECT para o próprio operador.
- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54` — `ajustes_estoque`
  aparece só dentro do array de tabelas do bloco de tenant isolation, sem policy de SELECT
  individual.

## idx 638 — F249: 2FA cadastrado mas nenhum fluxo de login exige o segundo fator

**Mantido: `nao_implementado`.**

- `grep -rn "/2fa" src/` → única ocorrência em `src/routes/publicRoutes.tsx:56` (declaração da
  rota, sem redirecionamento a partir do login).
- `src/pages/Auth.tsx:54,69` e `src/pages/auth/Login.tsx:22,47,61` — todos os `navigate(...)`
  pós-login vão direto para `/` (ou usam `redirectTo`), nunca para `/2fa`.
- `grep -in "mfa\|aal\|enroll\|challenge" src/pages/Auth.tsx src/pages/auth/Login.tsx
src/contexts/AuthContext.tsx` → nenhuma ocorrência.

## idx 639 — F250: `scripts/rls-fix-*.sql` abrem `profiles`/`user_roles` com `USING(true)` fora de migration

**Mantido: `nao_implementado`.**

- `scripts/rls-fix-users.sql` (presente no HEAD) cria `profiles_select_authenticated` e
  `user_roles_select_authenticated` `FOR SELECT TO authenticated USING (true)`.
- `scripts/rls-fix-profile-update.sql` (presente no HEAD) cria `profiles_update_self` `FOR UPDATE
USING/WITH CHECK (id = auth.uid())`.
- `grep -rl "profiles_select_authenticated\|user_roles_select_authenticated\|profiles_update_self"
supabase/migrations/` → nenhum resultado.
- `scripts/rls-audit.mjs:48-49` — `missingPolicy` é calculado mas só entra no relatório (linhas
  seguintes), não falha o processo.

## idx 640 — F251: 23 scripts seed/probe sem pino de projeto e sem guarda de ambiente

**Mantido: `nao_implementado`.**

- `scripts/seed-aprovacoes.cjs:1-3,15` — `createClient(process.env.VITE_SUPABASE_URL,
process.env.SERVICE_ROLE_KEY)` e `.delete().gte("created_at", "1900-01-01")` sem checagem de
  projeto/ambiente.
- `scripts/seed-inventario-geral.cjs:1-3,8` — mesmo padrão, apaga `inventario_contagens` inteira.
- `ls scripts/seed-*.cjs` → 17 arquivos; `ls scripts/probe-*.cjs` → 6 arquivos (total 23).
- `grep -l "SUPABASE_PROJECT_REF\|SEED_CONFIRMO_PRODUCAO\|NODE_ENV" scripts/seed-*.cjs
scripts/probe-*.cjs` → nenhum resultado.
- `scripts/inventario/gerar-banco.mjs:35` — `PROJETO_OFICIAL = 'ookjbflsnoefnsixrspc'` existe
  nesse script auxiliar, mas não foi copiado para os 23 scripts de seed/probe.

## idx 641 — F252: `probe-*.cjs` inserem linhas de teste em produção e limpam por valor, não por id

**Mantido: `nao_implementado`.**

- `scripts/probe-cols.cjs:52-53` — `await sb.from(t).insert(probe)` seguido de
  `await sb.from(t).delete().eq(col, probe[col])` com `probe[col] = "x"` — apaga qualquer linha
  com esse valor, não necessariamente a inserida.
- `scripts/probe-triagem.cjs:14-17` — insere 3 payloads em `eventos_triagem` dentro do `for` e
  nunca chama `delete`.
- `scripts/probe-full.cjs:27-38` — `insert(base).select()` seguido de
  `delete().eq("id", data[0].id)` (padrão correto, confirmando que os outros não seguem).
- `scripts/probe-all.cjs:9-30` — só faz `select("*").limit(1)` para descobrir schema por leitura;
  nenhum `insert`/`delete` (confirma ser o único somente leitura).

## idx 642 — F253: scripts exigem `SERVICE_ROLE_KEY` no `.env`, nome que `.env.example` proíbe/não declara

**Mantido: `nao_implementado`.**

- `.env.example:2` — "Apenas chaves publicáveis/anon. NUNCA coloque service_role aqui."
- `.env.example:32-34` — `SUPABASE_SERVICE_ROLE_KEY` só vive nos secrets das Edge Functions, nome
  diferente de `SERVICE_ROLE_KEY`.
- `scripts/seed-aprovacoes.cjs:1,3` — `require("dotenv").config({ path: ".env" })` e
  `process.env.SERVICE_ROLE_KEY`, nome que não existe no template.
- `grep -rl "process.env.SERVICE_ROLE_KEY" scripts/*.cjs | wc -l` → 23 arquivos.
- Não há `.env` real neste checkout (só `.env.example`) — nenhum `createClient` foi executado
  para não gerar efeito; a divergência de nome de variável foi confirmada por leitura direta do
  template e dos scripts.

---

## Revisao 12/12/2026 - veredito por item no HEAD (`4d199d74`)

Medicao no codigo atual, por `arquivo:linha`. Onde o arquivo citado pelo achado nao existe mais, o
item e **obsoleto** (nao "resolvido por teste"): nao ha como regredir algo que saiu do repo.

| idx | achado                                                       | veredito                  | evidencia no HEAD                                                                                                                                                                     |
| --- | ------------------------------------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 632 | F243 - service worker pre-cacheia o app inteiro              | **RESOLVIDO**             | `vite.config.ts:147` declara `globIgnores`; `:165` `navigateFallbackDenylist`                                                                                                         |
| 633 | F244 - Kanban sem memo/virtualizacao                         | **VIVO**                  | `src/components/kanban/{KanbanCard,KanbanColumn,LoteCard,LoteDetailDialog}.tsx` sem `memo(` nem virtualizacao (grep vazio)                                                            |
| 634 | F245 - EstoquePage refaz 1000 posicoes a cada realtime       | **OBSOLETO**              | `src/pages/EstoquePage.tsx` nao existe no HEAD (0 referencias)                                                                                                                        |
| 636 | F247 - rotas autenticadas sem exigencia de papel             | **VIVO (arquitetura)**    | 289 `<Route>` nos 5 arquivos de `src/routes/`, 60 ocorrencias de `allowedRoles`; quais telas exigem papel e decisao de negocio/arquitetura - nao se corrige em massa                  |
| 637 | F248 - `/ajustes` sem guard                                  | **RESOLVIDO por decisao** | `src/routes/wmsRoutes.tsx:294-298` - comentario registra que `/ajustes` e, de proposito, a tela onde o operador **solicita** ajuste                                                   |
| 638 | F249 - 2FA cadastrado mas login nao exige                    | **RESOLVIDO**             | `src/lib/exigeSegundoFator.ts` + `src/components/auth/ProtectedRoute.tsx:20-60` (bloqueia tela interna ate concluir o 2o fator); `src/components/security/MFASettings.tsx` faz enroll |
| 639 | F250 - `scripts/rls-fix-*.sql` abrem `profiles`/`user_roles` | **RESOLVIDO**             | `scripts/rls-fix-*.sql` nao existem no HEAD                                                                                                                                           |
| 640 | F251 - scripts seed/probe sem pino de projeto                | **OBSOLETO**              | `scripts/*.cjs` nao existem no HEAD                                                                                                                                                   |
| 641 | F252 - `probe-*.cjs` inserem em producao e apagam por valor  | **OBSOLETO**              | idem - nenhum `probe-*.cjs` no repo                                                                                                                                                   |
| 642 | F253 - scripts exigem `SERVICE_ROLE_KEY`                     | **OBSOLETO**              | idem - sem scripts `.cjs`, a divergencia de nome de env nao existe                                                                                                                    |

**Estado:** 4 resolvidos, 4 obsoletos, 2 vivos (F244 perf; F247 decisao de arquitetura).

## Reverificação de 14/12/2026 — F243 já foi implementado

`idx 632` **não** é mais `nao_implementado`. Medido na ponta atual da `main`:

- `vite.config.ts:147` — `globIgnores: [` existe, junto de `maximumFileSizeToCacheInBytes: 5 * 1024 * 1024`
  (`:141`) e `globPatterns` (`:142`). O precache deixou de levar todo chunk.

Os outros 9 itens desta faixa **não foram reverificados** nesta rodada — o texto acima continua sendo a
medição de 28/11.

## F244 (idx 633) — implementado em 14/12/2026

O Kanban de lotes montava até 500 cards `motion.div layout` e refazia a consulta a cada evento realtime.
Medido na ponta da `main` (`a4fea4877`) e corrigido em:

- `src/components/kanban/useKanbanData.ts:7-8` — `JANELA_REAGENDAMENTO_MS = 800`; o listener realtime
  (`:46-56`) agora agrupa os eventos numa janela única em vez de chamar `refetch()` por evento.
- `src/components/kanban/LoteCard.tsx:15-27` — `memo(...)` e `animarLayout` como prop; a identidade do
  `lote` e do handler deixam de forçar redesenho de todos os cards.
- `src/components/kanban/KanbanColumn.tsx:7-24` — `memo(...)` + `LIMITE_ANIMACAO_LAYOUT = 40`: acima disso
  o card desliga `layout` da framer-motion (a medição de layout por card é o custo que travava a coluna).
- `src/components/kanban/__tests__/LoteCard.test.tsx` — 3 testes; o de re-render falha se o `memo` sair
  (medido: 2 renders em vez de 1).

Virtualização de linha (janela de cards visíveis) **não** entrou: o container da coluna já limita a altura
com `overflow-y-auto` e a comparação `lote` por identidade cobre o caso de uso atual. Reabrir se o volume
passar de ~500 lotes ativos por coluna.
