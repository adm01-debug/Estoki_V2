# Plano de 200 etapas (navegação e usabilidade) — 7 · Fundação técnica de navegação (U-191 a U-200)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 10         | 0                |

Etapas de `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md` cuja ação ou aceite **não** está implementada no HEAD.

### U-191. U-191 · Apagar os 5 arquivos de layout duplicados e não importados

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:518` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - apagar os 5 arquivos listados
  - remover o export de SimpleSidebar em src/components/layout/index.ts:2
- **Evidência no HEAD:**
  - src/components/layout/Header.tsx, header/Header.tsx, Breadcrumbs.tsx, MobileNavigation.tsx, SidebarContent.tsx ainda existem (ls -la src/components/layout/)
  - grep -rn não encontrou nenhum importador desses 5 caminhos em src/ — confirma que continuam órfãos
  - src/components/layout/AppLayout.tsx:19-21 importa Header/Sidebar/MobileNavigation de components/organisms/layout/* e Breadcrumbs de components/common/Breadcrumbs.tsx (os "reais"), não os duplicados

### U-192. U-192 · Apagar src/components/navigation/* não usado

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:520` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - apagar a pasta inteira (ou decidir reaproveitar Wizard.tsx em U-130)
  - trocar as cores cruas por tokens semânticos
  - o único importador de qualquer arquivo da pasta é um teste (Stepper.keyboard.test.tsx), não código de produção
- **Evidência no HEAD:**
  - src/components/navigation/ ainda contém Stepper.tsx, Steps.tsx, Wizard.tsx, ContextMenu.tsx, Navbar.tsx, Spotlight.tsx
  - grep -rln por 'navigation/Stepper\|Steps\|Wizard\|ContextMenu\|Navbar\|Spotlight' em src/ não achou nenhum importador
  - src/components/navigation/Stepper.tsx:35 ainda usa `bg-gray-300` cru

### U-193. U-193 · Consolidar os hooks de navegação duplicados

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:522` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - eleger um hook de cada par/trio, migrar importadores e apagar os demais, par a par
- **Evidência no HEAD:**
  - src/hooks/useKeyboardShortcuts.ts E src/hooks/use-keyboard-shortcuts.ts coexistem
  - src/hooks/useHistory.ts ainda existe
  - src/hooks/useNavigationGuard.ts E src/hooks/useUnsavedChanges.ts coexistem

### U-194. U-194 · routeMeta.ts como fonte única de rota

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:524` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar src/routes/routeMeta.ts e refatorar os consumidores (sidebarNavData.ts, Breadcrumbs.tsx, prefetch.ts e as rotas) para lê-lo
- **Evidência no HEAD:**
  - find src -iname 'routeMeta*' não retornou nada: o arquivo não existe
  - src/routes/ só tem adminRoutes.tsx, analyticsRoutes.tsx, featureRoutes.tsx, publicRoutes.tsx, wmsRoutes.tsx (rotas continuam espalhadas)
  - src/components/layout/sidebar/sidebarNavData.ts e src/components/common/Breadcrumbs.tsx (routeLabels hardcoded a partir da linha 9) e src/lib/prefetch.ts continuam sendo fontes separadas de metadado de rota

### U-195. U-195 · Rotas filhas aninhadas de verdade

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:526` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar ReceivingLayout (ou equivalente) com <Outlet/> e aninhar as rotas de recebimento/triagem sob ele
- **Evidência no HEAD:**
  - src/App.tsx:1-73 só tem um nível de <Route path="/" element={<AppLayout/>}> com {wmsRoutes}/{adminRoutes}/etc. plano, sem Outlet de módulo intermediário
  - src/routes/wmsRoutes.tsx define path="recebimento", path="recebimento/:id", path="recebimento/conferencia/:id" e path="triagem"/"triagem/:id" como rotas irmãs planas, não aninhadas sob um layout de módulo
  - grep -n '<Outlet' em src/App.tsx e src/routes/*.tsx não encontrou nenhum Outlet de módulo

### U-196. U-196 · AppLayout deixa de ser importado estaticamente (tornar ShortcutsHUD/PerformanceHUD lazy)

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:528` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Converter ShortcutsHUD e PerformanceHUD para lazy() com Suspense, como já feito com OnboardingTour (AppLayout.tsx:9-11,22,24,183-184)
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:22 `import { ShortcutsHUD } from "@/components/common/ShortcutsHUD";` — import estático
  - src/components/layout/AppLayout.tsx:24 `import { PerformanceHUD } from "../telemetry/PerformanceHUD";` — import estático
  - em contraste, src/components/layout/AppLayout.tsx:9-10 mostra que `OnboardingTour` já é `lazy(() => import(...))`, confirmando que o padrão existe mas não foi aplicado aos dois HUDs

### U-197. U-197 · AppLayout dividido em shell + conteúdo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:530` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Extrair AppShell, AuthGate e AppOverlays de AppLayout.tsx e fazer o componente apenas compor os três (nenhum existe hoje)
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx tem 191 linhas e concentra tudo num único componente: auth gate (linhas 33,53-55: `useContext(AppLayoutContext)`, `if (loading) return <AuthLoading/>`, `if (!user) return <Navigate .../>`), header/sidebar/mobile (linhas 83-116), e HUDs (linhas 183-184 `<ShortcutsHUD/>`/`<PerformanceHUD/>`) no mesmo function body
  - find src -iname 'AppShell*' -o -iname 'AuthGate*' -o -iname 'AppOverlays*' não retornou nenhum arquivo — os três componentes propostos não existem

### U-198. U-198 · AppLayoutContext documentado ou removido

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:532` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Documentar explicitamente o propósito de AppLayoutContext/isNested ou removê-lo (AppLayout.tsx:25,35,56)
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:24 `const AppLayoutContext = createContext(false);` ainda existe, sem comentário explicando o propósito
  - src/components/layout/AppLayout.tsx:33 `const isNested = useContext(AppLayoutContext);` ainda em uso
  - src/components/layout/AppLayout.tsx:52 `if (isNested) return <>{children}</>;` ainda presente — o aninhamento de 51 páginas continua sendo neutralizado por esse contexto, não documentado nem removido

### U-199. U-199 · Painel de saúde da navegação em /admin/telemetria

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:534` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar o armazenamento de eventos de navegação (hoje a infra de analytics_events/withAnalytics existe mas está desconectada — zero chamadores) e montar os KPIs de navegação nessa página — hoje ela é só telemetria de query SQL
- **Evidência no HEAD:**
  - /admin/telemetria -> src/pages/admin/AdminTelemetriaPage.tsx existe e está fora do menu, mas mostra telemetria de PERFORMANCE DE QUERY (tabela `query_telemetry`: duration_ms, severity, rpc_name — AdminTelemetriaPage.tsx:28-42,114-120), não métricas de navegação
  - nenhum KPI de uso do Voltar, tempo por etapa, abandono por etapa ou 404/erros de rota aparece no arquivo (grep confirma ausência de qualquer referência a esses termos)
  - grep -rln por 'analytics_events\|nav_analytics\|navigation_events\|trackNavigation' em src/ não achou nenhum armazenamento de evento de navegação para alimentar esse painel

### U-200. U-200 · Canal de feedback qualitativo dentro do fluxo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:536` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar migration feedback_ux com RLS por auth.uid()
  - Adicionar botão no PageHeader/HelpPage abrindo Sheet com rota+papel+campo livre
  - Ligar o submit ao insert na tabela feedback_ux
- **Evidência no HEAD:**
  - grep -rn 'Algo confuso\|feedback_ux\|FeedbackSheet' em src/ não encontrou nada
  - src/pages/help/HelpPage.tsx permanece estático: só FAQ fixo (array `faqs` hardcoded) e cards de atalho, sem nenhum botão de feedback contextual
  - grep -rl 'feedback_ux' supabase/migrations/ src/ não encontrou a tabela — não existe migration criando `feedback_ux`
