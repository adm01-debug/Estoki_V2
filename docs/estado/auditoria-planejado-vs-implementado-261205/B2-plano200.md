# B2 — Plano 200 etapas UX/Navegação (U-001 a U-200): veredito no HEAD

HEAD `a486f10` (clone raso; graft `4ec5749`). Somente leitura. Legenda de fonte: `P:n` = `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:n`.

## Resumo

**Fontes lidas:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md` (etapa a etapa), `docs/qa/08-MEDICAO-PLANOS-190-E-200.md` (seções "200 ·" e lista de obsoletas :47-51, :564-583), `docs/estado/auditoria-funcionalidades/planos/p200-*.md`. Código: `src/App.tsx`, `src/routes/*`, `src/components/{layout,organisms/layout,molecules/navigation,common,auth,navigation,templates,a11y}`, `src/hooks/*`, `src/lib/{analytics,navigation,flowTelemetry,sentry,prefetch}.ts`, `src/config/analytics.ts`, `src/utils/haptics.ts`, páginas de Recebimento/Conferência/Triagem/Picking, `eslint.config.js`, `tests/e2e/*`, `index.css`, `src/i18n/index.ts`.

**Total: 200 etapas.**

| Status           | Qtd |
| ---------------- | --- |
| IMPLEMENTADO     | 108 |
| PARCIAL          | 29  |
| NAO_IMPLEMENTADO | 52  |
| COM_FALHA        | 6   |
| OBSOLETO         | 5   |
| INICIADO         | 0   |
| NAO_VERIFICAVEL  | 0   |

Por bloco (IMPL/PARC/NAO/FALHA/OBS): B1 35/6/6/2/1 · B2 23/5/7/0/0 · B3 23/3/6/1/2 · B4 20/4/4/0/2 · B5 4/6/7/3/0 · B6 2/2/16/0/0 · B7 1/3/6/0/0.

**10 lacunas mais graves**

1. **U-121/U-122**: sem data router (`src/App.tsx:23` `<BrowserRouter>`). Por isso `LeaveGuard` só cobre `beforeunload`, e navegar dentro do app (menu, Voltar, atalho) descarta alteração não salva no Picking e nos Ajustes.
2. **U-164/U-166/U-167**: a telemetria de navegação e de fluxo é emitida, mas não chega a lugar nenhum. `initAnalytics()` (`src/lib/analytics.ts:2`) não tem chamador, não há gtag no `index.html` e o flush de `src/config/analytics.ts:67-97` vai para `${VITE_API_URL}/api/...` com `VITE_API_URL` vazio. KPI nenhum é medido.
3. **U-038**: rotas operacionais sem guarda de papel. `wmsRoutes` tem 31 paths e só 9 com `ProtectedRoute`; `featureRoutes` tem 27 e só 5.
4. **U-036**: o login explícito ignora `redirectTo` e manda para `/` (`src/pages/Auth.tsx:60`, `src/pages/auth/Login.tsx:53`). O deep link se perde.
5. **U-090**: `id="main-nav"` aparece duas vezes (`Sidebar.tsx:87` e `MobileNavigation.tsx:94`). No mobile o SkipLink pula para o aside escondido.
6. **U-013**: o swipe-back (`src/hooks/useSwipeBack.ts`) sai do fluxo sem checar alteração não salva.
7. **U-174/U-177/U-178**: na busca global o resultado abre a lista e não o registro (`GlobalSearchDialog.tsx:43-48`). As buscas recentes não são separadas por usuário, num aparelho compartilhado (`:62-76`), e o erro é engolido (`:131-133`).
8. **U-021/U-066/U-067**: o breadcrumb aparece duplicado em 10 páginas com `BasePageTemplate` (`BasePageTemplate.tsx:26`). Existem dois componentes de cabeçalho e 103 `<AppLayout>` aninhados.
9. **U-150/U-185**: o rascunho de fluxo fica em `localStorage` sem expiração (`src/hooks/useDraft.ts`), e vaza de um operador para outro no mesmo aparelho.
10. **U-095/U-187**: as linhas de lista são `navigate()` e não links (`RecebimentoPage.tsx:403,532`). Não dá para abrir em nova aba e o leitor de tela não as anuncia como link.

## Itens não concluídos

### Bloco 1 · Navegação e controle de fluxo (U-001 a U-050)

| ID    | Fonte (arquivo:linha) | Item planejado                                          | Camada       | Status           | Evidência no HEAD                                                                                                                                                          | O que falta                                                   | Impacto | Dono? |
| ----- | --------------------- | ------------------------------------------------------- | ------------ | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------- | ----- |
| U-006 | P:114                 | Rótulo textual no Voltar em telas largas                | UI           | PARCIAL          | `BackButton.tsx:40` aceita `label`; `Header.tsx:80` renderiza `<BackButton />` sem rótulo                                                                                  | Passar `label` (destino) no header em ≥md                     | Baixo   | N     |
| U-012 | P:126                 | Swipe-back não dispara em listas horizontais            | Front-lógica | PARCIAL          | `useSwipeBack.ts:21-26` respeita `data-no-swipe-back`; só `SwipeableListItem.tsx:143` marca                                                                                | Marcar carrosséis/tabelas roláveis (`FiltroRolavel`, tabelas) | Médio   | N     |
| U-013 | P:128                 | Swipe-back desligado com alteração não salva            | Front-lógica | NAO_IMPLEMENTADO | `useSwipeBack.ts` não consulta `useUnsavedChanges`/`LeaveGuard`                                                                                                            | Ler o estado "sujo" e abortar o gesto                         | Alto    | N     |
| U-018 | P:138                 | Estado das `<Tabs>` raiz na query string                | Front-lógica | NAO_IMPLEMENTADO | Não existe `useTabParam`; `EstoquePage` usa `useState` para a aba (:162)                                                                                                   | Hook `?aba=` com `replace` nas abas raiz                      | Médio   | N     |
| U-021 | P:146                 | Breadcrumb duplicado nas páginas com `BasePageTemplate` | UI           | NAO_IMPLEMENTADO | `BasePageTemplate.tsx:26,47` `showBreadcrumbs=true` + `AppLayout.tsx:201` já renderiza                                                                                     | Default `false` no template                                   | Alto    | N     |
| U-022 | P:148                 | Breadcrumb dinâmico para rotas `:id`                    | UI           | PARCIAL          | `BreadcrumbTitleContext.tsx` exporta `useRegistrarTituloCrumb`, 0 chamadores                                                                                               | Chamar nas páginas de detalhe (conferência, triagem, picking) | Médio   | N     |
| U-025 | P:154                 | Rótulos de rota derivados das rotas                     | Front-lógica | NAO_IMPLEMENTADO | Lista paralela `src/lib/navigation/breadcrumbLabels.ts`; sem `routeMeta`                                                                                                   | Depende de U-194                                              | Médio   | N     |
| U-026 | P:156                 | Rotas órfãs ganham menu ou saem                         | UI           | PARCIAL          | Só `/setor-conserto` segue sem entrada (`wmsRoutes.tsx:363-366`)                                                                                                           | Decidir menu ou remoção                                       | Baixo   | N     |
| U-029 | P:162                 | Voltar com pressão longa abre histórico                 | UI           | NAO_IMPLEMENTADO | `BackButton.tsx` sem long-press/menu                                                                                                                                       | Menu de histórico no BackButton                               | Baixo   | N     |
| U-035 | P:174                 | `/unauthorized` oferece voltar                          | UI           | PARCIAL          | `Unauthorized.tsx:34` tem BackButton, mas `ProtectedRoute.tsx:46-69` renderiza "Acesso Negado" inline sem Voltar e nunca redireciona para lá                               | Voltar no bloco inline ou redirecionar                        | Médio   | N     |
| U-036 | P:176                 | Redirect pós-login volta ao destino                     | Front-lógica | COM_FALHA        | Ida ok (`AppLayout.tsx:111-114`, `ProtectedRoute.tsx:36-38`); efeito `Auth.tsx:24-30` honra, mas `handleLogin` faz `navigate("/")` (`Auth.tsx:60`) e `Login.tsx:53` ignora | Usar `redirectTo` no submit                                   | Alto    | N     |
| U-037 | P:178                 | Sessão expirada preserva rascunho                       | Front-lógica | PARCIAL          | Rascunho persiste (`useDraft.ts`), mas não há volta ao fluxo após relogin (depende de U-036)                                                                               | Redirect + retomada                                           | Médio   | N     |
| U-038 | P:180                 | Guarda de rota real nas rotas sem `ProtectedRoute`      | Segurança    | NAO_IMPLEMENTADO | `wmsRoutes.tsx`: 31 paths / 9 com guarda; `featureRoutes`: 27 / 5                                                                                                          | Matriz papel×rota e guarda por rota                           | Crítico | S     |
| U-048 | P:202                 | Haptics respeitam `prefers-reduced-motion`              | Front-lógica | COM_FALHA        | `haptics.ts:11-15` `vibracaoPermitida()` em light/medium/success/error, mas `back()` (`:49-53`) chama `vibrate` direto, chamado a cada Voltar por `useBackNavigation`      | Usar a guarda em `back()`                                     | Baixo   | N     |

### Bloco 2 · Consistência e padrões UI/UX (U-051 a U-085)

| ID    | Fonte (arquivo:linha) | Item planejado                                   | Camada       | Status           | Evidência no HEAD                                                                                                       | O que falta                          | Impacto | Dono? |
| ----- | --------------------- | ------------------------------------------------ | ------------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------- | ----- |
| U-052 | P:214                 | Transição no layout, não página a página         | UI           | NAO_IMPLEMENTADO | 25 páginas ainda importam `PageTransition`, mesmo com `AppLayout.tsx:203-205` já animando                               | Remover das páginas (dupla animação) | Médio   | N     |
| U-062 | P:234                 | Barra de navegação distinta da de dados          | UI           | PARCIAL          | `GlobalLoadingBar.tsx:21-29`: cor distinta, mas o sinal é um timer fixo de 800 ms por troca de `pathname`, não Suspense | Ligar ao estado real do chunk lazy   | Baixo   | N     |
| U-066 | P:244                 | Um único componente de cabeçalho                 | UI           | NAO_IMPLEMENTADO | Convivem `ui/page-header.tsx` e o cabeçalho de `BasePageTemplate`; `layout/PageHeader.tsx` sem importador               | Unificar e apagar o morto            | Médio   | N     |
| U-067 | P:246                 | Remover `title`/`showBack` inerte de `AppLayout` | Front-lógica | NAO_IMPLEMENTADO | 103 `<AppLayout` aninhados em páginas (ex.: `PickingPage.tsx:221`)                                                      | Remover aninhamento                  | Médio   | N     |
| U-072 | P:256                 | Escala de `z-index` documentada                  | UI           | NAO_IMPLEMENTADO | Sem tokens z no Tailwind/CSS                                                                                            | Tokens `z-header/z-overlay/...`      | Baixo   | N     |
| U-074 | P:260                 | 44px mínimos em todo item de navegação           | UI           | PARCIAL          | Item expandido `py-2.5` sem `min-h-11` (`SidebarNavButton.tsx`); toggle `h-8` com `after:-inset-2`                      | `min-h-11`                           | Baixo   | N     |
| U-075 | P:262                 | Larguras da sidebar em token                     | UI           | NAO_IMPLEMENTADO | `AppLayout.tsx:123-124` `w-[70px]`/`w-[280px]`                                                                          | Token/var CSS                        | Baixo   | N     |
| U-076 | P:266                 | Faixa de tablet com layout próprio               | UI           | NAO_IMPLEMENTADO | `MobileNavigation.tsx:45,57,96` segue `md:hidden`, sem faixa de tablet                                                  | Layout tablet (rail)                 | Médio   | N     |
| U-077 | P:268                 | Breakpoint "mobile" unificado                    | Front-lógica | PARCIAL          | `useBreakpoint.ts` existe, mas só `usePonteiroGrosso` é usado; `use-mobile.ts` mantém 768                               | Migrar consumidores                  | Baixo   | N     |
| U-081 | P:276                 | `PullToRefresh` padronizado                      | UI           | PARCIAL          | Hook só em `TriagemPage`; Recebimento e Picking não têm                                                                 | Aplicar nas listas operacionais      | Baixo   | N     |
| U-082 | P:278                 | `SwipeableListItem` nas listas de ação rápida    | UI           | NAO_IMPLEMENTADO | `RecebimentoPage.tsx` sem `SwipeableListItem`                                                                           | Aplicar                              | Baixo   | N     |
| U-084 | P:282                 | Sidebar mobile fecha com Esc e Voltar do browser | UI           | PARCIAL          | `MobileMenuDrawer.tsx:82` dialog + Esc + foco ok; o Voltar do browser navega em vez de só fechar                        | Entrada de histórico/`popstate`      | Baixo   | N     |

### Bloco 3 · Acessibilidade e inclusão (U-086 a U-120)

| ID    | Fonte (arquivo:linha) | Item planejado                                | Camada       | Status           | Evidência no HEAD                                                                                                                                 | O que falta                 | Impacto | Dono? |
| ----- | --------------------- | --------------------------------------------- | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ------- | ----- |
| U-090 | P:298                 | SkipLink único e funcional                    | UI           | COM_FALHA        | `id="main-nav"` em `Sidebar.tsx:87` **e** `MobileNavigation.tsx:94`; `SkipLinks.tsx:20-23` aponta para o primeiro, que no mobile é o aside oculto | Id único por breakpoint     | Alto    | N     |
| U-091 | P:300                 | Landmarks nomeados, sem aninhamento errado    | UI           | NAO_IMPLEMENTADO | `role="application"` ainda em `AppLayout.tsx:144`, o que desliga o modo de navegação do leitor                                                    | Remover o role              | Médio   | N     |
| U-095 | P:308                 | Cards e linhas clicáveis viram links          | UI           | NAO_IMPLEMENTADO | `RecebimentoPage.tsx:403,532` usa `navigate` no clique                                                                                            | `<Link>` ou `asChild`       | Alto    | N     |
| U-101 | P:320                 | Foco não fica sob o header sticky             | UI           | PARCIAL          | Só o `main` tem `scroll-mt-28` (`AppLayout.tsx:195`)                                                                                              | `scroll-padding-top` global | Baixo   | N     |
| U-104 | P:326                 | Breadcrumb como lista ordenada                | UI           | NAO_IMPLEMENTADO | `Breadcrumbs.tsx` usa `span`/`div`, sem `ol/li`                                                                                                   | `<ol>`                      | Baixo   | N     |
| U-106 | P:332                 | Navegação sobrevive a 200% de zoom            | UI           | PARCIAL          | `line-clamp-2` nos itens (`SidebarNavButton.tsx:95`), larguras ainda em px                                                                        | Larguras em rem (U-075)     | Baixo   | N     |
| U-108 | P:336                 | Modo alto contraste                           | UI           | NAO_IMPLEMENTADO | Sem `data-contrast`/preferência                                                                                                                   | Opção e tokens              | Baixo   | N     |
| U-115 | P:350                 | `Esc` fecha overlays em cascata previsível    | Front-lógica | NAO_IMPLEMENTADO | Sem `overlayStack`; cada overlay trata Esc por conta própria                                                                                      | Pilha de overlays           | Baixo   | N     |
| U-116 | P:352                 | FAB alcançável por teclado e fechável por Esc | UI           | PARCIAL          | `MobileNavigation.tsx:158` `aria-expanded`, sem `aria-controls`; painel sem `role=dialog`/Esc                                                     | Dialog + Esc                | Médio   | N     |
| U-120 | P:360                 | Rótulo de navegação traduzido                 | UI           | NAO_IMPLEMENTADO | `src/lib/navigation/breadcrumbLabels.ts` com literais PT                                                                                          | Chaves i18n (en/es)         | Médio   | N     |

### Bloco 4 · Fluxos complexos (U-121 a U-150)

| ID    | Fonte (arquivo:linha) | Item planejado                           | Camada       | Status           | Evidência no HEAD                                                                                                             | O que falta                                        | Impacto | Dono? |
| ----- | --------------------- | ---------------------------------------- | ------------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------- | ----- |
| U-121 | P:366                 | Corrigir `useBlocker` sem data router    | Front-lógica | PARCIAL          | `LeaveGuard.tsx`/`useUnsavedChanges.ts` só com `beforeunload`; navegação interna não é bloqueada                              | Depende de U-122 (ou interceptar `navigate`/links) | Crítico | N     |
| U-122 | P:368                 | Migrar para `createBrowserRouter`        | Front-lógica | NAO_IMPLEMENTADO | `src/App.tsx:23` `<BrowserRouter>`                                                                                            | Migração das rotas                                 | Crítico | S     |
| U-123 | P:370                 | `LeaveGuard` nas telas irreversíveis     | UI           | PARCIAL          | Só em `PickingPage.tsx:223` e `AjustesEstoque.tsx:182`, e mesmo nelas sem efeito interno (U-121)                              | Triagem/Conferência + U-121                        | Alto    | N     |
| U-132 | P:390                 | Etapas concluídas clicáveis para revisão | UI           | PARCIAL          | `PersistentStepper` aceita `onStepClick` (`:104`), mas `FormularioTriagem.tsx:487` não passa a prop                           | Passar o handler                                   | Baixo   | N     |
| U-141 | P:408                 | Fluxos paralelos por aba identificados   | Front-lógica | NAO_IMPLEMENTADO | Sem canal `estoki-flows`/BroadcastChannel                                                                                     | Aviso de fluxo aberto em outra aba                 | Médio   | N     |
| U-145 | P:416                 | Erro de rota não engole o fluxo          | UI           | PARCIAL          | `RouteErrorBoundary.tsx:51-53` tem Voltar + `nav_route_error` (:19-25); textos PT literais e não diz que o rascunho foi salvo | i18n + aviso de rascunho                           | Médio   | N     |
| U-149 | P:424                 | Retomada de fluxo entre dispositivos     | Banco-tabela | NAO_IMPLEMENTADO | Sem tabela `fluxos_rascunho` nas migrations                                                                                   | Tabela + RLS + sync                                | Médio   | S     |
| U-150 | P:426                 | Timeout de fluxo abandonado com aviso    | Front-lógica | NAO_IMPLEMENTADO | `useDraft.ts` (`estoki:rascunho:`) sem expiração/24 h                                                                         | TTL + aviso                                        | Alto    | N     |

### Bloco 5 · Testes e validação (U-151 a U-170)

| ID    | Fonte (arquivo:linha) | Item planejado                                           | Camada        | Status           | Evidência no HEAD                                                                                                                                                                                                      | O que falta                                          | Impacto | Dono? |
| ----- | --------------------- | -------------------------------------------------------- | ------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------- | ----- |
| U-153 | P:436                 | E2E: Voltar em cada fluxo multi-etapa                    | CI            | PARCIAL          | Só unitário (`FormularioTriagem.etapas.test`); nenhum spec em `tests/e2e`                                                                                                                                              | Spec Playwright                                      | Médio   | N     |
| U-154 | P:438                 | E2E: alteração não salva bloqueia saída                  | CI            | NAO_IMPLEMENTADO | Nenhum spec                                                                                                                                                                                                            | Spec (após U-121)                                    | Alto    | N     |
| U-155 | P:440                 | E2E: nenhuma rota do menu dá 404                         | CI            | NAO_IMPLEMENTADO | `routes-smoke.spec.ts` usa lista hardcoded, não derivada do menu                                                                                                                                                       | Derivar de `sidebarNavData`                          | Médio   | N     |
| U-156 | P:442                 | E2E: deep link volta após login                          | CI            | NAO_IMPLEMENTADO | Nenhum spec (pegaria U-036)                                                                                                                                                                                            | Spec                                                 | Alto    | N     |
| U-157 | P:444                 | E2E: aba/filtro sobrevive a reload                       | CI            | NAO_IMPLEMENTADO | Nenhum spec                                                                                                                                                                                                            | Spec                                                 | Baixo   | N     |
| U-158 | P:446                 | E2E mobile: swipe-back e bottom nav                      | CI            | PARCIAL          | Só `useSwipeBack.test` unitário                                                                                                                                                                                        | Spec mobile                                          | Baixo   | N     |
| U-161 | P:452                 | Teste de ordem de tabulação do shell                     | CI            | PARCIAL          | `a11y-smoke` :54-67 só checa o skip link                                                                                                                                                                               | Sequência completa de Tab                            | Baixo   | N     |
| U-162 | P:454                 | Guard de CI contra `window.confirm` e `<a href>` interno | CI            | PARCIAL          | `eslint.config.js:38-57` pega `confirm` global e `href="/"`; `window.confirm` (member expression) passa pela regra e pela regex do teste `confirmacao-destrutiva`                                                      | `no-restricted-properties`                           | Baixo   | N     |
| U-163 | P:456                 | Guard de CI contra `<AppLayout>` aninhado                | CI            | NAO_IMPLEMENTADO | Sem regra; 103 ocorrências                                                                                                                                                                                             | Regra + baseline                                     | Médio   | N     |
| U-164 | P:460                 | Telemetria de navegação ligada                           | Infra/Deploy  | COM_FALHA        | Emite (`useRouteSideEffects.ts:36`, `NotFound.tsx:28`), mas `analytics.ts:20-24` só usa `window.gtag` ausente, `initAnalytics` (:2) não tem chamador e o flush (`config/analytics.ts:67-97`) mira `VITE_API_URL` vazio | Escolher e ligar o sink (edge function/tabela ou GA) | Crítico | S     |
| U-165 | P:462                 | KPI taxa de uso do Voltar                                | Front-lógica  | NAO_IMPLEMENTADO | Não existe evento `nav_back`                                                                                                                                                                                           | Evento em `useBackNavigation`                        | Médio   | N     |
| U-166 | P:464                 | KPI tempo de tarefa por fluxo                            | Front-lógica  | COM_FALHA        | `flowTelemetry.ts:45-61` emite start/finish e guarda p50/p90 local; não chega a lugar nenhum (U-164)                                                                                                                   | Sink                                                 | Alto    | N     |
| U-167 | P:466                 | KPI abandono por etapa                                   | Front-lógica  | COM_FALHA        | `flowTelemetry.ts:53-54` `flow_step` com dispositivo; sem sink                                                                                                                                                         | Sink + painel                                        | Alto    | N     |
| U-168 | P:468                 | KPI navegação perdida (loops/beco)                       | Front-lógica  | PARCIAL          | Só `nav_404` e `nav_route_error`; não detecta loop; sem sink                                                                                                                                                           | Detector de loop + sink                              | Médio   | N     |
| U-169 | P:470                 | Heatmap/gravação nas 5 telas críticas                    | Segurança     | PARCIAL          | `src/lib/sentry.ts:45-49` replay global 10% com `maskAllText`, não restrito às 5 telas                                                                                                                                 | Decisão de privacidade/escopo                        | Baixo   | S     |
| U-170 | P:472                 | A/B test da posição do Voltar                            | Regra-negócio | NAO_IMPLEMENTADO | Sem infra de experimento                                                                                                                                                                                               | Decisão do dono                                      | Baixo   | S     |

### Bloco 6 · Busca, modais e multitarefa (U-171 a U-190)

| ID    | Fonte (arquivo:linha) | Item planejado                            | Camada       | Status           | Evidência no HEAD                                                                         | O que falta                               | Impacto | Dono? |
| ----- | --------------------- | ----------------------------------------- | ------------ | ---------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------- | ------- | ----- |
| U-171 | P:476                 | `Spotlight` morto removido                | UI           | NAO_IMPLEMENTADO | `src/components/navigation/Spotlight.tsx` existe, 0 importadores                          | Apagar                                    | Baixo   | N     |
| U-172 | P:478                 | Busca navega com `replace` em refinamento | Front-lógica | NAO_IMPLEMENTADO | `GlobalSearchDialog.tsx:141-150` `navigate(path)` sem `replace`                           | `replace` quando já está no destino       | Médio   | N     |
| U-173 | P:480                 | Voltar após busca vai à tela de origem    | Front-lógica | NAO_IMPLEMENTADO | Mesmo trecho, sem `state.from`                                                            | `state` de origem                         | Médio   | N     |
| U-174 | P:482                 | Resultado abre o registro, não a lista    | UI           | NAO_IMPLEMENTADO | `typeConfig` `GlobalSearchDialog.tsx:43-48` aponta para rotas de lista                    | Rota de detalhe por tipo                  | Alto    | N     |
| U-175 | P:484                 | Busca inclui as rotas do sistema          | UI           | NAO_IMPLEMENTADO | Grupos fixos com 10 rotas hardcoded                                                       | Indexar o menu/routeMeta                  | Médio   | N     |
| U-177 | P:488                 | Busca recente escopada ao usuário         | Segurança    | NAO_IMPLEMENTADO | `GlobalSearchDialog.tsx:62-76` chave `recent-searches` global                             | Prefixar com `user.id` e limpar no logout | Alto    | N     |
| U-178 | P:490                 | Erro de busca deixa de ser silencioso     | UI           | NAO_IMPLEMENTADO | `GlobalSearchDialog.tsx:131-133` `catch { // silently fail }`; erro do Supabase nem lança | Checar `error` + estado de erro           | Alto    | N     |
| U-179 | P:492                 | Modais refletidos na URL                  | Front-lógica | NAO_IMPLEMENTADO | Sem `useDialogParam`                                                                      | Hook `?dialog=`                           | Baixo   | N     |
| U-180 | P:494                 | Modal não se perde no reload              | Front-lógica | NAO_IMPLEMENTADO | Idem                                                                                      | Idem                                      | Baixo   | N     |
| U-181 | P:496                 | Modal não usado onde deveria ser rota     | Doc          | PARCIAL          | Picking virou rota (`wmsRoutes.tsx:250`); o critério não está na `SKILL.md`               | Registrar o critério                      | Baixo   | N     |
| U-183 | P:500                 | Foco volta ao gatilho ao fechar           | UI           | PARCIAL          | Radix e Drawer devolvem o foco; `ShortcutsHUD` fecha com Esc sem restaurar                | Restaurar no HUD                          | Baixo   | N     |
| U-184 | P:502                 | Overlay não navega por baixo              | UI           | NAO_IMPLEMENTADO | Painel do FAB (`MobileNavigation.tsx`) sem scroll-lock/`inert`                            | `inert` no conteúdo                       | Médio   | N     |
| U-185 | P:504                 | Contexto preservado entre abas do módulo  | Front-lógica | NAO_IMPLEMENTADO | Rascunhos em `localStorage` (compartilhado), o contrário do plano (`sessionStorage`)      | Escopo por aba e usuário                  | Médio   | N     |
| U-186 | P:506                 | Sincronização de dados entre abas         | Front-lógica | NAO_IMPLEMENTADO | `WMSStatusBadge.tsx:22` `invalidateQueries()` global; sem BroadcastChannel                | Canal de invalidação                      | Médio   | N     |
| U-187 | P:508                 | Abrir em nova aba a partir das listas     | UI           | NAO_IMPLEMENTADO | Igual a U-095 (`RecebimentoPage.tsx:403,532`)                                             | Links reais                               | Médio   | N     |
| U-188 | P:510                 | Aviso de conflito em edição em duas abas  | Front-lógica | NAO_IMPLEMENTADO | Nada                                                                                      | Lock otimista/aviso                       | Médio   | N     |
| U-189 | P:512                 | Navegação sobrevive offline               | Front-lógica | NAO_IMPLEMENTADO | `useOnlineStatus` só no `layout/header/Header.tsx` morto                                  | Indicador e fila no shell vivo            | Médio   | N     |
| U-190 | P:514                 | Retomada após atualização do PWA          | Infra/Deploy | NAO_IMPLEMENTADO | `UpdatePrompt.tsx:25-28` recarrega sem salvar rota/rascunho                               | Salvar a rota antes do reload             | Médio   | N     |

### Bloco 7 · Fundação técnica (U-191 a U-200)

| ID    | Fonte (arquivo:linha) | Item planejado                                      | Camada       | Status           | Evidência no HEAD                                                                                                                                          | O que falta                       | Impacto | Dono? |
| ----- | --------------------- | --------------------------------------------------- | ------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------- | ----- |
| U-191 | P:518                 | Apagar layouts duplicados não importados            | Front-lógica | NAO_IMPLEMENTADO | `src/components/layout/{Header,header/Header,Breadcrumbs,MobileNavigation,SidebarContent,SimpleSidebar}.tsx` sem importador (o `index.ts` não é importado) | Apagar                            | Médio   | N     |
| U-192 | P:520                 | Apagar `src/components/navigation/*` não usado      | Front-lógica | NAO_IMPLEMENTADO | `ContextMenu, Navbar, Spotlight, Stepper, Steps, Wizard` com 0 importadores                                                                                | Apagar                            | Médio   | N     |
| U-193 | P:522                 | Consolidar hooks de navegação duplicados            | Front-lógica | PARCIAL          | `useKeyboardShortcuts` removido; `useHistory`, `useNavigationGuard`, `useAuthorization`, `useRoles` e `useOffline` seguem com 0 importadores               | Apagar os mortos                  | Baixo   | N     |
| U-194 | P:524                 | `routeMeta.ts` fonte única de rota                  | Front-lógica | NAO_IMPLEMENTADO | Arquivo inexistente; rótulos, menu, prefetch e rotas em listas paralelas                                                                                   | Criar e derivar U-025/U-155/U-175 | Alto    | S     |
| U-195 | P:526                 | Rotas filhas aninhadas de verdade                   | Front-lógica | NAO_IMPLEMENTADO | Rotas planas em `App.tsx`/`routes/*`                                                                                                                       | Aninhar com `Outlet`              | Médio   | S     |
| U-197 | P:530                 | `AppLayout` dividido em shell + conteúdo            | Front-lógica | PARCIAL          | `AuthGate` segue em `AppLayout.tsx:110-115`                                                                                                                | Extrair a autenticação            | Baixo   | N     |
| U-198 | P:532                 | `AppLayoutContext` documentado ou removido          | Doc          | PARCIAL          | Documentado em `AppLayout.tsx:48-58`, mas não removido (103 aninhamentos dependem dele)                                                                    | Remover após U-067                | Baixo   | N     |
| U-199 | P:534                 | Painel de saúde da navegação em `/admin/telemetria` | UI           | NAO_IMPLEMENTADO | `AdminTelemetriaPage.tsx` (526 linhas) sem KPI de navegação                                                                                                | Painel (após U-164)               | Médio   | N     |
| U-200 | P:536                 | Canal de feedback qualitativo no fluxo              | Banco-tabela | NAO_IMPLEMENTADO | Sem tabela `feedback_ux`                                                                                                                                   | Tabela + RLS + botão              | Baixo   | S     |

## Concluídos/obsoletos

U-001 — IMPLEMENTADO — src/hooks/useBackNavigation.ts (idx>0 → navigate(-1); senão resolverDestinoVoltar, replace)
U-002 — IMPLEMENTADO — src/components/ui/page-header.tsx:33
U-003 — IMPLEMENTADO — src/components/molecules/navigation/BackButton.tsx (ArrowLeft único)
U-004 — IMPLEMENTADO — src/components/molecules/navigation/BackButton.tsx:15-28
U-005 — IMPLEMENTADO — src/components/layout/AppLayout.tsx:90
U-007 — IMPLEMENTADO — src/features/picking/pages/PickingPage.tsx:226
U-008 — IMPLEMENTADO — FormularioTriagem.tsx:326-341 (replace após salvar)
U-009 — IMPLEMENTADO — src/pages/Auth.tsx:24-30 (replace)
U-010 — IMPLEMENTADO — src/hooks/useAppLayoutState.ts:48
U-011 — IMPLEMENTADO — src/lib/navigation/parents.ts (PAIS_DECLARADOS/ROTULOS_DE_TOPO)
U-014 — IMPLEMENTADO — src/routes/wmsRoutes.tsx:250; PickingPage.tsx:76
U-015 — IMPLEMENTADO — FormularioTriagem.tsx:109-129
U-016 — IMPLEMENTADO — FormularioTriagem.tsx:109-129 (push por etapa)
U-017 — IMPLEMENTADO — ConferenciaRecebimento.tsx:285-296
U-019 — IMPLEMENTADO — src/features/receiving/pages/RecebimentoPage.tsx:110
U-020 — IMPLEMENTADO — src/hooks/useBackNavigation.ts (idx>0)
U-023 — IMPLEMENTADO — src/components/common/Breadcrumbs.tsx:94
U-024 — IMPLEMENTADO — src/components/common/Breadcrumbs.tsx:101-123
U-027 — IMPLEMENTADO — src/components/layout/sidebar/sidebarNavData.ts:114
U-028 — IMPLEMENTADO — src/components/organisms/layout/Header.tsx:114 (RecentRoutes)
U-030 — IMPLEMENTADO — src/hooks/useScrollRestoration.ts; src/App.tsx:25
U-031 — IMPLEMENTADO — src/hooks/useScrollRestoration.ts (PUSH → topo)
U-032 — IMPLEMENTADO — RecebimentoPage.tsx:141-175
U-033 — IMPLEMENTADO — src/routes/featureRoutes.tsx:354; src/pages/NotFound.tsx
U-034 — IMPLEMENTADO — src/pages/NotFound.tsx (sugerirRota)
U-039 — IMPLEMENTADO — src/components/organisms/layout/Sidebar.tsx:62-65
U-040 — IMPLEMENTADO — src/components/layout/sidebar/SidebarAccordionGroup.tsx:9,54
U-041 — IMPLEMENTADO — src/hooks/useNavigationShortcuts.ts
U-042 — IMPLEMENTADO — src/hooks/useNavigationShortcuts.ts:4
U-043 — OBSOLETO — docs/qa/08-MEDICAO-PLANOS-190-E-200.md:47-51 (conflito de tecla não existe mais)
U-044 — IMPLEMENTADO — src/hooks/useNavigationShortcuts.ts:9
U-045 — IMPLEMENTADO — src/hooks/useNavigationShortcuts.ts:7
U-046 — IMPLEMENTADO — src/components/layout/sidebar/SidebarNavButton.tsx:9 (navPrefs opt-in)
U-047 — IMPLEMENTADO — src/utils/haptics.ts:49 (padrão próprio do Voltar; ver U-048)
U-049 — IMPLEMENTADO — src/hooks/useAppLayoutState.ts:9-14,52-60
U-050 — IMPLEMENTADO — src/lib/prefetch.ts (77/77 paths do menu)
U-051 — IMPLEMENTADO — src/components/layout/AppLayout.tsx:203-205
U-053 — IMPLEMENTADO — src/hooks/usePageTransition.ts:22,40
U-054 — IMPLEMENTADO — src/hooks/usePageTransition.ts (0.18s; fade no hub)
U-055 — IMPLEMENTADO — src/hooks/usePageTransition.ts (sem flip)
U-056 — IMPLEMENTADO — src/components/common/AppProviders.tsx:52
U-057 — IMPLEMENTADO — src/components/common/Breadcrumbs.tsx:61
U-058 — IMPLEMENTADO — src/components/templates/BasePageTemplate.tsx:44
U-059 — IMPLEMENTADO — src/components/organisms/layout/Sidebar.tsx:59
U-060 — IMPLEMENTADO — src/App.tsx:24
U-061 — IMPLEMENTADO — src/components/common/GlobalLoadingBar.tsx:35 (para em 90% até zerar)
U-063 — IMPLEMENTADO — src/App.tsx:63-75
U-064 — IMPLEMENTADO — src/components/common/RouteLoadingFallback.tsx
U-065 — IMPLEMENTADO — src/components/common/RouteLoadingFallback.tsx
U-068 — IMPLEMENTADO — src/components/organisms/layout/Header.tsx:96-99 (título em <p>, h1 na página)
U-069 — IMPLEMENTADO — src/components/ui/sonner.tsx:2 (Sonner único + shim use-toast)
U-070 — IMPLEMENTADO — src/components/ui/sonner.tsx:17
U-071 — IMPLEMENTADO — src/components/molecules/navigation/PersistentStepper.tsx:46
U-073 — IMPLEMENTADO — src/components/layout/sidebar/SidebarNavButton.tsx:62
U-078 — IMPLEMENTADO — grep `h-screen|100vh` em src = 0
U-079 — IMPLEMENTADO — src/components/mobile/BottomNav.tsx removido
U-080 — IMPLEMENTADO — src/components/layout/sidebar/sidebarNavData.ts:100
U-083 — IMPLEMENTADO — src/hooks/useSwipeBack.ts:21-26; SwipeableListItem.tsx:143
U-085 — IMPLEMENTADO — src/components/layout/AppLayout.tsx:200 (pb-28)
U-086 — IMPLEMENTADO — src/hooks/useRouteFocus.ts:9; useRouteSideEffects.ts:31
U-087 — IMPLEMENTADO — src/index.css:387-388 (5,25:1), :457-459 (6,89:1)
U-088 — IMPLEMENTADO — src/components/organisms/layout/Header.tsx (ícones com aria-label)
U-089 — IMPLEMENTADO — src/components/molecules/navigation/BackButton.tsx:60-64
U-092 — IMPLEMENTADO — src/components/organisms/layout/Sidebar.tsx:89
U-093 — IMPLEMENTADO — src/components/layout/sidebar/SidebarAccordionGroup.tsx (Radix Collapsible)
U-094 — IMPLEMENTADO — src/components/layout/sidebar/SidebarNavButton.tsx:114
U-096 — IMPLEMENTADO — src/components/layout/AppLayout.tsx:148
U-097 — IMPLEMENTADO — src/components/layout/AppLayout.tsx:92-96
U-098 — IMPLEMENTADO — src/i18n/index.ts:37
U-099 — IMPLEMENTADO — src/components/layout/AppLayout.tsx:157,172,190
U-100 — IMPLEMENTADO — src/components/layout/sidebar/SidebarNavButton.tsx:59
U-102 — IMPLEMENTADO — src/components/molecules/navigation/PersistentStepper.tsx:59,81
U-103 — IMPLEMENTADO — src/components/molecules/navigation/PersistentStepper.tsx:85
U-105 — OBSOLETO — docs/qa/08-MEDICAO-PLANOS-190-E-200.md:564-583
U-107 — IMPLEMENTADO — src/index.css:640-655; PreferenciasCard; src/main.tsx:10
U-109 — IMPLEMENTADO — src/components/layout/sidebar/SidebarNavButton.tsx:62; Breadcrumbs.tsx:95
U-110 — IMPLEMENTADO — src/components/common/Breadcrumbs.tsx:24
U-111 — IMPLEMENTADO — src/components/organisms/layout/MobileNavItem.tsx:13; tests/e2e/touch-targets.spec.ts
U-112 — IMPLEMENTADO — src/components/organisms/layout/MobileNavItem.tsx:16
U-113 — IMPLEMENTADO — src/components/layout/AppLayout.tsx:121-122
U-114 — IMPLEMENTADO — src/components/common/FiltroRolavel.tsx
U-117 — IMPLEMENTADO — src/components/common/OnboardingTour.tsx:64,104
U-118 — IMPLEMENTADO — src/components/common/OnboardingTour.tsx (navegação com replace)
U-119 — OBSOLETO — docs/qa/08-MEDICAO-PLANOS-190-E-200.md:47-51
U-124 — IMPLEMENTADO — grep `confirm(` em src = 0
U-125 — IMPLEMENTADO — RelatoriosAgendados.tsx:337; PasskeySettings.tsx:43; KPIMetasTable
U-126 — IMPLEMENTADO — NotificationsPage.tsx:168; useSavedFilters.ts:109
U-127 — IMPLEMENTADO — DeviceManagement.tsx:183,194,213
U-128 — IMPLEMENTADO — FormularioTriagem.tsx:187 (useDraft)
U-129 — IMPLEMENTADO — RetomarRascunhoBanner
U-130 — IMPLEMENTADO — PersistentStepper.tsx (StepProgress.tsx removido)
U-131 — IMPLEMENTADO — PersistentStepper.tsx ("Etapa N de M")
U-133 — IMPLEMENTADO — FormularioTriagem.tsx:391
U-134 — IMPLEMENTADO — FormularioTriagem.tsx:435
U-135 — IMPLEMENTADO — PickingPage.tsx:195-213
U-136 — OBSOLETO — docs/qa/08-MEDICAO-PLANOS-190-E-200.md:564-583
U-137 — IMPLEMENTADO — FormularioTriagem.tsx:174-184
U-138 — IMPLEMENTADO — PickingPage.tsx:216,341; ConferenciaRecebimento.tsx:330
U-139 — IMPLEMENTADO — ConferenciaRecebimento.tsx:508
U-140 — IMPLEMENTADO — RecebimentoPage.tsx:130
U-142 — IMPLEMENTADO — TriagemPage.tsx:82-108,316
U-143 — IMPLEMENTADO — TriagemPage.tsx:169
U-144 — IMPLEMENTADO — useSelecaoPersistida
U-146 — IMPLEMENTADO — src/routes/wmsRoutes.tsx:359
U-147 — OBSOLETO — docs/qa/08-MEDICAO-PLANOS-190-E-200.md:564-583
U-148 — IMPLEMENTADO — PickingPage.tsx:100-118
U-151 — IMPLEMENTADO — useBackNavigation.test (idx ausente/0/3)
U-152 — IMPLEMENTADO — Breadcrumbs.test
U-159 — IMPLEMENTADO — tests/e2e/a11y-private.spec.ts:49
U-160 — IMPLEMENTADO — useRouteFocus.test
U-176 — IMPLEMENTADO — GlobalSearch.tsx:29 (listener único); useNavigationShortcuts.ts:97 (Alt+F)
U-182 — IMPLEMENTADO — DialogTitle em Spotlight/Gallery/Lightbox/ImageZoom/MFASettings
U-196 — IMPLEMENTADO — src/App.tsx:7 (import estático aceitável; HUDs lazy em AppLayout.tsx:41-46)

## Contradições e regressões

- **`docs/qa/08` está vencido.** Ele marca como PENDENTE cerca de 100 etapas que já estão no código: U-001…U-005, U-008, U-010, U-011, U-014…U-017, U-020, U-023, U-024, U-028, U-030…U-034, U-039…U-042, U-044…U-051, U-053…U-055, U-057…U-064, U-068…U-071, U-079, U-080, U-083, U-085, U-086, U-089, U-094, U-096, U-097, U-099, U-100, U-102, U-103, U-107, U-110…U-114, U-117, U-118, U-128…U-131, U-133…U-135, U-137…U-140, U-142…U-146, U-148, U-151, U-152, U-159, U-160 e U-162. Não use esse documento como backlog.
- **U-090 aparece como feito em `docs/qa/08:559`, mas está COM_FALHA.** O `id="main-nav"` está duplicado (`Sidebar.tsx:87`, `MobileNavigation.tsx:94`).
- **U-048 regrediu.** O comentário de `haptics.ts:7-10` diz que a guarda vale "nas quatro funções", mas a quinta, `back()` (`:49-53`, criada para U-047), vibra sem checar `prefers-reduced-motion`.
- **U-164/U-166/U-167 estão "ligados" sem destino.** O código emite os eventos, mas `initAnalytics()` não tem chamador, não há gtag e `VITE_API_URL` está vazio. Qualquer afirmação de "KPI de navegação medido" é falsa.
- **U-036 é desfeito no submit.** A ida com `?redirectTo=` funciona, mas `Auth.tsx:60` manda para `/` depois do login explícito, e `Login.tsx:53` ignora o parâmetro.
- **U-035:** `src/pages/Unauthorized.tsx` tem Voltar, mas não é alcançável pelo fluxo normal. `ProtectedRoute.tsx:46-69` renderiza a negação inline, e só `RoleGuard`/`PermissionGuard`, que não são usados, redirecionam para `/unauthorized`.
- **U-062:** o comentário em `GlobalLoadingBar.tsx:21` fala em "chunk em Suspense", mas o sinal é um timer fixo de 800 ms disparado por mudança de `pathname` (`:28`).
- **U-162:** o guard declarado em `eslint.config.js:38-57` não pega `window.confirm` (member expression), e a regex do teste `confirmacao-destrutiva` também não. Hoje há 0 ocorrências, mas o guard é furado.
- **U-022:** a infraestrutura `useRegistrarTituloCrumb` existe e não tem nenhum chamador. A feature está entregue só pela metade.
- **U-121/U-123:** `LeaveGuard` está montado em Picking e Ajustes e dá a impressão de proteger, mas sem data router só cobre fechar a aba e recarregar. O comentário do componente cita linhas de `App.tsx` (22, 24) que não batem com o HEAD.
- **U-171/U-191/U-192:** as afirmações do plano sobre arquivos mortos continuam verdadeiras no HEAD. Nada foi apagado.
