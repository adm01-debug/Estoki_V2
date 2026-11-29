# Auditoria idx 207, 209–217 (U-018 a U-028 de navegação) — HEAD `37217c6`

Reverificação estática dos 10 achados abaixo, com lente "advogado da implementação": tentar provar
que o status proposto está errado, procurando em nomes alternativos, `features/` vs `pages/`, hooks,
`_shared/`, migrations recentes e `cron.schedule`. Nenhum achado foi derrubado — todos os 10 seguem o
status proposto, evidência reconfirmada neste checkout.

## idx 207 — U-018 Estado das 33 `<Tabs>` raiz na query string

**Status: nao_implementado** (mantido)

- `find src -iname 'useTabParam*'` → vazio.
- `grep -rl "<Tabs " src | wc -l` → 32 arquivos; `grep -rl "<Tabs " src | xargs grep -l "searchParams"`
  → nenhum arquivo em comum (nenhum `<Tabs>` lê/escreve a URL).
- `src/features/receiving/pages/RecebimentoPage.tsx:77-83` e
  `src/features/quality/pages/TriagemPage.tsx:64-78` usam `useSearchParams`, mas só para
  `q`/`status`/`page` de filtro de lista, não para controlar um `<Tabs>`.
- `grep -n "searchParams\|useSearchParams" src/pages/profile/ProfilePage.tsx
  src/pages/admin/SettingsPage.tsx src/features/analytics/pages/KPIsPage.tsx` → vazio nos três.

Lacunas: `src/hooks/useTabParam.ts`; as 32 `<Tabs>` continuam perdendo a aba ativa ao recarregar.

## idx 209 — U-020 `navigate(-1)` nunca sai do app

**Status: parcial** (mantido)

- `src/components/molecules/navigation/BackButton.tsx:37` — `canGoBack = window.history.state &&
  window.history.state.idx > 0` antes de `navigate(-1)` (linha 40).
- `src/hooks/useAppLayoutState.ts:34` — mesma checagem duplicada (`window.history.state.idx > 0`)
  antes de `navigate(-1)` (linha 35).
- `src/hooks/useSwipeBack.ts:35-36` — `navigate(-1)` chamado direto no `handleTouchEnd`, sem nenhuma
  checagem de `history.state.idx`.
- `find src -iname 'useBackNavigation*'` → vazio (lógica não centralizada).
- `grep -n "navigate(-1)" src/features/picking/pages/PickingPage.tsx` → vazio (o 4º call site do plano
  não existe no HEAD atual).
- `find src -iname "*useSwipeBack*test*" -o -iname "*BackButton*test*" -o
  -iname "*useAppLayoutState*test*"` → vazio.

Lacunas: lógica duplicada em 2 arquivos em vez de `useBackNavigation`; `useSwipeBack.ts` sem a checagem
de `idx` (pode sair do app ao arrastar sem histórico); sem teste unitário do caso `idx` ausente.

## idx 210 — U-021 Breadcrumb duplicado nas 8 páginas com `BasePageTemplate`

**Status: nao_implementado** (mantido)

- `src/components/templates/BasePageTemplate.tsx:26` — `showBreadcrumbs = true` (default ligado);
  linha 45 — `<Breadcrumbs className="mb-2" />` renderizado dentro do template.
- `src/components/layout/AppLayout.tsx:107` — `<Breadcrumbs className="pt-4 pb-2 lg:px-8" />` já
  renderizado pelo layout (confirma a duplicação).
- `grep -rln "BasePageTemplate" src/pages src/features` confirma as 8 páginas:
  `admin/BackendHealthPage.tsx`, `admin/SimulationPage.tsx`, `Dashboard.tsx`, `help/HelpPage.tsx`,
  `ModoOffline.tsx`, `features/quality/pages/TriagemPage.tsx`,
  `features/receiving/pages/RecebimentoPage.tsx`, `features/inventory/pages/EstoquePage.tsx`.
- Nenhuma delas passa `showBreadcrumbs` (grep das 8 por `showBreadcrumbs` → vazio), então todas usam o
  default `true` — a duplicação ocorre nas 8.

Lacunas: trocar o default de `showBreadcrumbs` para `false` em `BasePageTemplate.tsx:26`; remover o
bloco `<Breadcrumbs/>` de `BasePageTemplate.tsx:39-47`.

## idx 211 — U-022 Breadcrumb dinâmico para rotas `:id`

**Status: nao_implementado** (mantido)

- `src/components/common/Breadcrumbs.tsx:9-74` — `routeLabels` é mapa estático escrito à mão; linha 98
  resolve `routeLabels[accumulatedPath] || sectionLabels[segment] || segment` e linhas 100-102 trocam
  por `"Detalhes"` quando o segmento tem mais de 20 caracteres — exatamente o comportamento do achado.
- `grep -rn "setCrumbTitle\|BreadcrumbTitleContext" src/` → 0 ocorrências.
- `find src -iname "BreadcrumbTitleContext*"` → vazio.

Lacunas: `src/components/common/BreadcrumbTitleContext.tsx` com `setCrumbTitle`; consumir o título
dinâmico em `Breadcrumbs.tsx` (a partir da linha ~98); ligar em `ConferenciaRecebimento.tsx` e
`FormularioTriagem.tsx`.

## idx 212 — U-023 `aria-current="page"` no último crumb

**Status: nao_implementado** (mantido)

- `src/components/common/Breadcrumbs.tsx:183-185` — o crumb atual é `<span className="...">
  {crumb.label}</span>`, sem `aria-current`. `grep -n aria-current
  src/components/common/Breadcrumbs.tsx` → vazio.
- `src/components/layout/Breadcrumbs.tsx:62` tem `aria-current="page"`, mas é arquivo morto:
  `grep -rn "layout/Breadcrumbs" src/ --include=*.tsx --include=*.ts` só retorna o próprio arquivo;
  `src/components/layout/AppLayout.tsx:6` importa de `@/components/common/Breadcrumbs`, não do arquivo
  morto.

Lacunas: adicionar `aria-current="page"` ao `<span>` de `common/Breadcrumbs.tsx:183`.

## idx 213 — U-024 Breadcrumb colapsável em caminho longo

**Status: nao_implementado** (mantido)

- `src/components/common/Breadcrumbs.tsx:150` — `<div className="no-scrollbar flex items-center gap-1
  overflow-x-auto py-1 pr-4">` continua usando `overflow-x-auto` sem truncamento.
- `grep -n "DropdownMenu\|crumbs.length" src/components/common/Breadcrumbs.tsx` só encontra
  `crumbs.length <= 1` (linha 114, guarda de "não renderizar"); nenhuma lógica de colapso/`DropdownMenu`.

Lacunas: truncamento condicional (`crumbs.length > 4`) com `DropdownMenu` para os itens omitidos.

## idx 214 — U-025 Mapa de rótulos de rota deriva das rotas, não de lista paralela

**Status: nao_implementado** (mantido)

- `src/components/common/Breadcrumbs.tsx:9-74` ainda é o mapa estático `routeLabels` escrito à mão, sem
  derivação de `src/routes/*`.
- `find src/routes -iname routeMeta*` → vazio (`src/routes/routeMeta.ts` não existe).
- `find src -iname "sidebarNavData*" -o -iname "GlobalSearchDialog*"` confirma que
  `src/components/layout/sidebar/sidebarNavData.ts` e `src/components/common/GlobalSearchDialog.tsx`
  existem e continuam com suas próprias listas — não há fonte única consumida pelos três.

Lacunas: criar `src/routes/routeMeta.ts` com `{path,label,icon,group,parent,roles}`; fazer
`Breadcrumbs.tsx`, `sidebarNavData.ts` e `GlobalSearchDialog.tsx` lerem essa fonte única.

## idx 215 — U-026 As 12 rotas órfãs ganham entrada de menu ou saem do roteador

**Status: nao_implementado** (mantido)

- `grep -n 'hub|ajustes|configuracoes|inventory/movements|...' src/components/layout/sidebar/
  sidebarNavData.ts` só encontra `/admin/configuracoes` (linha 165), rota diferente de `/configuracoes`.
- Rotas confirmadas existentes no roteador: `src/App.tsx:62` (`path="hub"`);
  `src/routes/featureRoutes.tsx:139` (`path="configuracoes"`); `src/routes/wmsRoutes.tsx:266`
  (`path="ajustes"`), `:310` (`path="triador"`), `:320` (`path="formulario-triagem"`), `:360`
  (`path="inventory/movements"`); `src/routes/adminRoutes.tsx:27/39/51/123/183` para
  `admin/saude-backend`, `admin/circuit-breakers`, `admin/api`, `admin/auditoria-critica` e
  `admin/telemetria`.
- Nenhuma dessas 11 rotas tem entrada em `sidebarNavData.ts`.

Lacunas: criar grupos "Operação avançada" e "Diagnóstico" em `sidebarNavData.ts` para `ajustes`,
`inventory/movements`, `configuracoes`, `hub`, `triador` e as 5 rotas admin.

## idx 216 — U-027 `/hub` deixa de ser acessível só pelo bottom nav

**Status: nao_implementado** (mantido)

- `src/components/organisms/layout/MobileNavigation.tsx:86-98` — botão "Hub" navega para `/hub`
  (linha 91), só no bottom nav mobile.
- `grep -n "hub|Hub" src/components/layout/sidebar/sidebarNavData.ts` → vazio (sem entrada de menu
  desktop).
- `grep -n "hub|Hub" src/pages/Dashboard.tsx` → vazio (sem card no Dashboard).

Lacunas: adicionar `{ path: "/hub", icon: Box, label: "Hub" }` em `sidebarNavData.ts`; adicionar card de
Hub no `DashboardPage`.

## idx 217 — U-028 Histórico multi-passo navegavel (`useHistory` ligado)

**Status: nao_implementado** (mantido)

- `src/hooks/useHistory.ts` implementa `push`/`back`/`forward`/`go` (confirmado no conteúdo do arquivo,
  linhas 2-29).
- `grep -rln useHistory src --include=*.tsx --include=*.ts` só retorna o próprio
  `src/hooks/useHistory.ts` — zero consumidores.
- `find src -iname '*RecentRoutes*'` → vazio (`src/components/common/RecentRoutes.tsx` não existe).

Lacunas: criar `src/components/common/RecentRoutes.tsx` consumindo `useHistory`; `useEffect` em
`AppLayout.tsx` empurrando `location.pathname` para a pilha; dropdown "Telas recentes" no header.

---

Método: só leitura neste checkout (`/home/user/Estoki_V2`, HEAD `37217c6`, 28/11/2026). Nenhum arquivo
de produção foi alterado, nenhum script que grava no repo foi executado, nenhum acesso a banco de
produção.