# Plano de 200 etapas (navegação e usabilidade) — 2 · Consistência e padrões UI/UX (U-051 a U-085)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 3                  | 0        | 32         | 0                |

Etapas de `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md` cuja ação ou aceite **não** está implementada no HEAD.

### U-051. U-051 AnimatePresence em volta do Outlet

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:212` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta envolver `{children \|\| <Outlet/>}` (linha 108) em `<AnimatePresence mode="wait">` chaveado por `location.pathname` (location já existe em AppLayout.tsx:39, via useAppLayoutState)
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:108 — `{children \|\| <Outlet />}` dentro da `<main>`, sem `AnimatePresence` envolvendo
  - src/components/layout/AppLayout.tsx:148-178 — único `<AnimatePresence>` do arquivo cobre apenas o menu mobile, não o conteúdo de rota

### U-052. U-052 Transição de rota no layout, não página por página

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:214` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Mover <PageTransition> para dentro de um AnimatePresence em AppLayout.tsx e remover os 26 imports individuais nas páginas — nenhuma das duas ações foi feita
- **Evidência no HEAD:**
  - grep `import.*PageTransition` em src/**/*.tsx ainda retorna 26 arquivos (continua import por página)
  - src/lib/transitions/registry.ts:7-20 — mapa rota→preset existe mas não é consumido centralizadamente em AppLayout.tsx
  - src/components/layout/AppLayout.tsx não importa PageTransition nem usePageTransition

### U-053. U-053 Direção da transição segue o sentido da navegação

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:216` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Usar useNavigationType() em usePageTransition.ts para alternar slide-left/slide-right quando navigationType === "POP" — não implementado
- **Evidência no HEAD:**
  - src/hooks/usePageTransition.ts:1-54 — não importa nem chama `useNavigationType`
  - grep "useNavigationType" em src/ não retorna nenhuma ocorrência
  - src/lib/transitions/registry.ts:7-20 fixa um único preset por rota (ex.: "/estoque": "slide-left"), sem variação por POP/PUSH

### U-054. U-054 Transição mais curta que 200ms em dispositivo de operação

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:218` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Reduzir base() em presets.ts:4 para ~0.18s e trocar "/hub" de "parallax" para "fade" em registry.ts:11 — nenhuma das duas alterações foi feita
- **Evidência no HEAD:**
  - src/lib/transitions/presets.ts:15 — `fade: { ..., transition: base(0.28) }` (280ms), igual ao descrito
  - src/lib/transitions/presets.ts:69 — `parallax: { ..., transition: { ...base(0.5), ease: easings.anticipate } }` (500ms)
  - src/lib/transitions/registry.ts:11 — "/hub": "parallax" ainda mapeado para o preset de 500ms

### U-055. U-055 flip-x/flip-y saem do catálogo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:220` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Remover as duas chaves de presets.ts (linhas 53-64) e de types.ts (linhas 11-12) — não foi feito
- **Evidência no HEAD:**
  - src/lib/transitions/presets.ts:53-64 — chaves `flip-x` e `flip-y` ainda definidas (rotateX/rotateY, 450ms)
  - src/lib/transitions/types.ts:11-12 — `TransitionName` ainda lista `"flip-x" \| "flip-y"`
  - src/lib/transitions/registry.ts:7-20 confirma que nenhuma rota usa flip-x/flip-y hoje

### U-057. U-057 Breadcrumb não anima a cada rota

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:224` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar initial="hidden" por initial={false} em Breadcrumbs.tsx:136 e manter só a transição de opacidade do item ativo — não foi feito
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:116-126 — `container` com `staggerChildren: 0.1, delayChildren: 0.1` ainda presente
  - src/components/common/Breadcrumbs.tsx:134-136 — `<motion.nav variants={container} initial="hidden" animate="show" ...>` continua usando `initial="hidden"`, não `initial={false}`
  - Este é o arquivo realmente carregado (importado por AppLayout.tsx:6 e BasePageTemplate.tsx:4), não há fix equivalente no src/components/layout/Breadcrumbs.tsx (não referenciado por eles)

### U-058. U-058 BasePageTemplate não escalona 3 animações em série

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:226` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Reduzir os 3 motion.div com delays em cascata (0.1 / implícito / 0.2) a um único wrapper com ~0.15s sem cascata — não foi feito
- **Evidência no HEAD:**
  - src/components/templates/BasePageTemplate.tsx:43 — `transition={{ delay: 0.1 }}` (bloco breadcrumbs)
  - src/components/templates/BasePageTemplate.tsx:72 — `transition={{ delay: 0.2 }}` (bloco headerActions)
  - src/components/templates/BasePageTemplate.tsx:84 — `transition={{ duration: 0.5, delay: 0.2 }}` (bloco children)

### U-059. U-059 layoutId compartilhado não pula entre telas

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:228` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sufixar layoutId com isMobile em SidebarNavButton.tsx:45 e diferenciar os dois usos em MobileNavigation.tsx:132/196 — nenhuma das duas alterações foi feita
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarNavButton.tsx:45 — `layoutId="sidebar-indicator"` fixo, componente não recebe/usa prop `isMobile` (confirmado: assinatura em :17-23 não tem `isMobile`, grep "isMobile" no arquivo não retorna nada)
  - src/components/organisms/layout/MobileNavigation.tsx:132 e :196 — `layoutId="mobile-indicator"` repetido duas vezes, sem sufixo por metade do nav
  - src/components/organisms/layout/Sidebar.tsx monta dois grupos de `SidebarNavButton` (desktop e mobile, via AppLayout.tsx:126 e :165) com o mesmo layoutId

### U-060. U-060 GlobalLoadingBar montado uma vez

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:230` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Remover a instância de AppLayout.tsx:75 e o import em :23, mantendo só a de App.tsx:23 — não foi feito, as duas barras continuam sobrepostas
- **Evidência no HEAD:**
  - src/App.tsx:3 (import) e :23 — `<GlobalLoadingBar />` dentro do `<BrowserRouter>`
  - src/components/layout/AppLayout.tsx:23 (import) e :75 — segunda instância de `<GlobalLoadingBar />` ainda presente dentro do layout

### U-061. U-061 Barra de progresso cresce enquanto carrega, não em 800ms fixos

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:232` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Substituir a transição fixa de 0.8s por animação que avança até ~90% enquanto isLoading=true e só completa para 100% quando isFetching/isMutating zeram (GlobalLoadingBar.tsx:13-16)
- **Evidência no HEAD:**
  - src/components/common/GlobalLoadingBar.tsx:12-18 — motion.div ainda vai de width:"0%" (initial) a width:"100%" (animate), transition={{ duration: 0.8, ease: "circIn" }}: exatamente o comportamento descrito no achado (barra fixa em 800ms, não ligada a isFetching real)
  - src/components/common/GlobalLoadingBar.tsx:5-7 — isLoading = isFetching>0 \|\| isMutating>0, sem lógica de animar até 90% e completar só quando isFetching zera

### U-062. U-062 Barra de navegação distinta da barra de dados

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:234` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar sinal separado para navegação de rota (ligado a Suspense/RouteErrorBoundary) com cor primary, mantendo cor muted só para refetch de dados (GlobalLoadingBar.tsx)
- **Evidência no HEAD:**
  - src/components/common/GlobalLoadingBar.tsx:5-7 — isLoading = useIsFetching()>0 \|\| useIsMutating()>0; acende para qualquer fetch/mutation do react-query, sem distinguir navegação de rota vs refetch de dados
  - src/components/common/GlobalLoadingBar.tsx:17 — uma única classe de cor (from-primary/50 via-primary to-primary/50) para todos os casos; não há segundo estado/cor 'muted' nem sinal ligado a Suspense de rota

### U-063. U-063 Skeleton de rota com o tipo certo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:236` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar App.tsx:65 (fallback da rota 'hub') para type="hub" e revisar os demais type= contra o layout real de cada página (App.tsx:32,42,52)
- **Evidência no HEAD:**
  - src/App.tsx:62-70 — rota 'hub' usa <Suspense fallback={<RouteLoadingFallback type="dashboard" />}><Hub /></Suspense>, continua passando type="dashboard" em vez de "hub"
  - src/App.tsx:48-57,32 — rota 'monitor' e a rota index também usam type="dashboard"
  - src/components/common/RouteLoadingFallback.tsx:34-56 — existe case "hub" com skeleton próprio (header + 3 cards + lista), que fica sem uso para a rota /hub

### U-064. U-064 AnimatePresence desnecessário dentro do skeleton

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:238` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Remover o AnimatePresence de RouteLoadingFallback.tsx:83 e manter só o motion.div
- **Evidência no HEAD:**
  - src/components/common/RouteLoadingFallback.tsx:82-98 — <AnimatePresence mode="wait"> envolve um único <motion.div key={type}>; type é fixado via prop na montagem do Suspense fallback e não muda durante a vida do componente

### U-065. U-065 Transição entre skeleton e conteúdo sem flash

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:240` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Dar exit com duração 0 ao skeleton (RouteLoadingFallback.tsx:89-93) e deixar só PageTransition animar a entrada da página
- **Evidência no HEAD:**
  - src/components/common/RouteLoadingFallback.tsx:89,91 — exit={{ opacity: 0, scale: 1.005 }}, transition={{ duration: 0.2, ease: "easeOut" }}: skeleton ainda anima saída com duração 0.2s (não 0)
  - src/components/layout/PageTransition.tsx:22-34 — página real (ex. src/features/dashboard/pages/DashboardPage.tsx:128,186 usa <PageTransition>) também anima entrada (fade) de forma independente, confirmando os dois fades em sequência descritos

### U-066. U-066 Um único componente de cabeçalho de página

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:244` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Eleger PageHeader como padrão, fazer BasePageTemplate renderizá-lo (BasePageTemplate.tsx:56-60) e remover a prop title inerte de AppLayout/Header
- **Evidência no HEAD:**
  - src/components/ui/page-header.tsx:42 — <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
  - src/components/templates/BasePageTemplate.tsx:57-59 — <h1 className="gradient-text text-3xl font-black tracking-tight text-foreground">{title}</h1>
  - src/components/organisms/layout/Header.tsx:93 — <h1 className="hidden text-xl font-bold tracking-tight text-foreground sm:block">, usado pelo AppLayout/Header

### U-067. U-067 Remover a prop title/showBack inerte de AppLayout

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:246` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Tipar AppLayoutProps sem title/showBack/rightAction e remover das 82 chamadas aninhadas, usando PageHeader no lugar
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:27-32,56 — AppLayoutProps ainda tem title, showBack, rightAction; if (isNested) return <>{children}</>; descarta tudo (incluindo title/showBack) quando aninhado
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:264,274,287 — chamadas <AppLayout title="Conferência" showBack> / <AppLayout title="Conferência de Recebimento" showBack> continuam existindo (aninhadas dentro da rota que já usa AppLayout via App.tsx:27)
  - grep "AppLayout title=" em src: 82 ocorrências hoje (o achado citava 51), ou seja o padrão continua e até cresceu

### U-068. U-068 h1 único por tela

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:248` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar o h1 compacto do Header (Header.tsx:93) para role="presentation"/<p>, deixando só PageHeader emitir h1
- **Evidência no HEAD:**
  - src/components/organisms/layout/Header.tsx:93-95 — ainda renderiza <h1> para o título compacto do cabeçalho
  - src/components/templates/BasePageTemplate.tsx:57 e src/components/ui/page-header.tsx:42 — cada um também renderiza seu próprio <h1>, podendo coexistir na mesma viewport com o h1 do Header

### U-070. U-070 Toast não cobre o bottom nav

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:252` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Configurar position="top-center" (ou offset ~88px no mobile) em src/components/ui/sonner.tsx:10-23
- **Evidência no HEAD:**
  - src/components/ui/sonner.tsx:6-25 — componente Toaster não define position nem offset; passa só theme, className e toastOptions.classNames, sem position="top-center" nem offset
  - src/components/organisms/layout/MobileNavigation.tsx:81 — nav fixa com pb-[calc(0.75rem+env(safe-area-inset-bottom))] ocupa a faixa inferior; Sonner continua no default (bottom), sem reserva de espaço configurada para não se sobrepor

### U-071. U-071 Breadcrumb sticky colide com stepper sticky

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:254` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Breadcrumb e stepper continuam ambos sticky top-16/z-30, disputando a mesma faixa na tela de conferência (ConferenciaRecebimento.tsx)
  - Nenhum mecanismo para ocultar o breadcrumb nas telas de fluxo nem o stepper movido para top-28
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:140 — classe ainda `sticky top-16 z-30 ...`
  - src/components/molecules/navigation/PersistentStepper.tsx:31 — `sticky && "sticky top-16"` (z-30 na linha 30)
  - src/components/layout/AppLayout.tsx:107 — `<Breadcrumbs className="pt-4 pb-2 lg:px-8" />` renderizado sem nenhum prop `showBreadcrumbs`, isto é, sempre visível — AppLayout não aceita essa prop

### U-072. U-072 Escala de z-index não documentada em tokens

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:256` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum token --z-nav/--z-overlay/--z-modal/--z-toast em src/index.css
  - z-index continua literal em Header.tsx:48, AppLayout.tsx:122,159, ShortcutsHUD.tsx:40,49, SkipLinks.tsx:31, OnboardingTour.tsx:70,78
- **Evidência no HEAD:**
  - grep `--z-nav\|--z-overlay\|--z-modal\|--z-toast` em src/index.css — nenhum resultado (exit 1)
  - src/components/organisms/layout/Header.tsx:48 — `z-50` literal
  - src/components/layout/AppLayout.tsx:122 — `z-40` literal na sidebar; :159 — `z-50` no sheet mobile

### U-073. U-073 Indicador de item ativo da sidebar depende só de cor

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:258` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem border-l-2 opaco somado ao indicador
  - Sem variante de ícone preenchido para item ativo
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarNavButton.tsx:37 — ativo ainda é `bg-primary/15 text-primary-bright` (sem `border-l-2` opaco)
  - src/components/layout/sidebar/SidebarNavButton.tsx:46 — indicador continua a barra `h-6 w-[3px]` via `motion.div` com `layoutId="sidebar-indicator"` (não é `border-l-2`)
  - Ícone (`item.icon`, linhas 53-60) não ganhou variante 'preenchido' para estado ativo, só muda cor/texto

### U-074. U-074 Altura mínima de 44px em item de navegação não padronizada

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:260` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Item expandido da sidebar sem min-h-11
  - Toggle de recolher sidebar continua 24px sem área de toque ampliada
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarNavButton.tsx:35 — `collapsed ? "px-0 h-11 w-11 ..." : "px-3 py-2.5"` — expandido continua sem `h-11`/`min-h-11` (fica ~40px de altura)
  - src/components/layout/AppLayout.tsx:138 — botão de recolher da sidebar ainda `h-6 w-6` (24px), sem `after:absolute after:-inset-2` nem `h-8 w-8`

### U-075. U-075 Larguras fixas da sidebar duplicadas sem token CSS

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:262` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum token --sidebar-w/--sidebar-w-collapsed criado
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:64-65 — `const sidebarWidth = sidebarCollapsed ? "w-[70px]" : "w-[280px]"` e `const mainPadding = sidebarCollapsed ? "lg:pl-[70px]" : "lg:pl-[280px]"`, usados em 4 pontos (linhas 84, 102, 123 e literal `w-[280px]` de novo na linha 159 para o sheet mobile)
  - grep `--sidebar-w` em src/index.css — nenhum resultado

### U-076. U-076 Faixa de tablet (768-1024px) sem sidebar nem bottom nav

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:266` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - md:hidden em MobileNavigation.tsx:33,45,81 não foi trocado para lg:hidden
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:122 — sidebar só aparece em `lg:flex` (1024px)
  - src/components/organisms/layout/MobileNavigation.tsx:33,45,81 — todas as três ocorrências continuam `md:hidden` (768px), exatamente as linhas citadas no plano
  - Logo entre 768px e 1024px (tablet) não há sidebar (exige `lg`) nem bottom nav (some em `md`)

### U-077. U-077 Breakpoint de 'mobile' não unificado

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:268` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Hook único useBreakpoint (sm/md/lg/xl) não existe
  - Os arquivos continuam com breakpoints diferentes entre si
- **Evidência no HEAD:**
  - find por `useBreakpoint*` em src/ — nenhum arquivo encontrado
  - src/hooks/use-mobile.ts — agora delega para `useMediaQuery("(max-width: 767px)")` (mudou de `768px` para `767px`, mas segue sendo um hook próprio e isolado, não um `useBreakpoint` compartilhado)
  - src/components/layout/AppLayout.tsx decide por `lg` (ex. linha 122), src/components/organisms/layout/MobileNavigation.tsx por `md` (linhas 33,45,81), src/components/organisms/layout/Header.tsx por `lg:hidden` (linhas 62,83) — quatro critérios de 'mobile' ainda divergentes

### U-079. U-079 BottomNav morto ainda presente e exportado

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:272` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Arquivo BottomNav.tsx e seu export em mobile/index.ts:1 não foram removidos
- **Evidência no HEAD:**
  - src/components/mobile/BottomNav.tsx — ainda existe, com os 5 itens `/dashboard, /estoque, /triagem, /relatorios, /perfil`
  - src/components/mobile/index.ts:1 — `export { BottomNav } from "./BottomNav";`
  - grep `BottomNav` em src/ (fora de testes) — só aparece na própria definição e no re-export; nenhum componente de produção o importa (o nav real é `organisms/layout/MobileNavigation.tsx`)

### U-080. U-080 Itens do bottom nav não configuráveis por papel

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:274` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma derivação dos itens a partir de routeMeta + role de useAuth()
  - Lista continua fixa via slice(0,2)/slice(2,4) independente do papel
- **Evidência no HEAD:**
  - src/components/organisms/layout/MobileNavigation.tsx:115 — `mobileNavItems.slice(0, 2).map(...)`
  - src/components/organisms/layout/MobileNavigation.tsx:179 — `mobileNavItems.slice(2, 4).map(...)`
  - grep `role\|routeMeta\|useAuth` no mesmo arquivo — nenhuma ocorrência; `mobileNavItems` vem estático de `@/components/layout/sidebar` (linha 6), sem filtro por papel

### U-081. U-081 · PullToRefresh padronizado

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:276` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - mobile/PullToRefresh.tsx não foi removido (componente morto)
  - RecebimentoPage e PickingPage não adotaram usePullToRefresh
- **Evidência no HEAD:**
  - src/components/mobile/PullToRefresh.tsx:9 ainda existe e exporta PullToRefresh
  - src/components/mobile/index.ts:2 ainda reexporta PullToRefresh
  - grep em src não encontra nenhum import de PullToRefresh fora do próprio arquivo/index — componente morto

### U-082. U-082 · SwipeableListItem aplicado nas listas que pedem ação rápida

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:278` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - RecebimentoPage.tsx não usa SwipeableListItem nos itens da lista para ações rápidas
- **Evidência no HEAD:**
  - src/features/quality/pages/TriagemPage.tsx:5 só importa PullToRefreshIndicator de mobile/SwipeableListItem.tsx, não o componente SwipeableListItem de swipe
  - src/features/receiving/pages/RecebimentoPage.tsx (botões de filtro em :269-283) usa botões normais com Badge, sem SwipeableListItem; grep 'SwipeableListItem' no arquivo não retorna nada

### U-083. U-083 · Swipe de item não conflita com swipe-back

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:280` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - SwipeableListItem.tsx nunca recebeu data-no-swipe-back
  - useSwipeBack.ts não checa esse atributo
- **Evidência no HEAD:**
  - src/hooks/useSwipeBack.ts:18-22 ativa a partir de touch.clientX <= 30 (borda de 30px), igual ao descrito
  - src/hooks/useSwipeBack.ts:33 já exige deltaX > 80 (condição já presente, confirmado)
  - grep -rn 'data-no-swipe-back' em src não retorna nenhuma ocorrência — atributo de marcação não existe

### U-084. U-084 · Sidebar mobile fecha com Esc e com o Voltar do browser

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:282` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem handler de Esc para o menu mobile
  - sem <Sheet> do shadcn (aria-modal, foco preso)
  - sem sentinela de history para o botão voltar do navegador fechar o menu sem navegar
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:160-178 (aproximadamente) ainda é um motion.aside manual, não <Sheet>
  - grep 'Escape\|keydown\|aria-modal\|Sheet' em AppLayout.tsx não retorna nada — sem listener de Esc, sem aria-modal, sem Sheet do shadcn
  - fechamento só ocorre por clique no overlay (onClick={() => setMobileMenuOpen(false)} no motion.div do overlay) e por troca de rota: src/hooks/useAppLayoutState.ts:73-75 'useEffect(() => { setMobileMenuOpen(false); }, [location.pathname]);'

### U-085. U-085 · FAB não cobre o conteúdo da última linha

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:284` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - padding inferior continua responsabilidade de cada página, não do AppLayout global
- **Evidência no HEAD:**
  - src/components/organisms/layout/MobileNavigation.tsx:156 ainda usa '-mt-10' no FAB central
  - src/components/layout/AppLayout.tsx:106-107 (container de <main>) não tem 'pb-28 md:pb-6'; só Breadcrumbs com 'pt-4 pb-2 lg:px-8'
  - src/features/picking/pages/PickingPage.tsx:113 continua com 'pb-24' aplicado localmente na página, não globalmente no AppLayout
