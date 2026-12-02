# Plano de 200 etapas (navegação e usabilidade) — 3 · Acessibilidade e inclusão na navegação (U-086 a U-120)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 7                  | 5        | 23         | 0                |

Etapas de `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md` cuja ação ou aceite **não** está implementada no HEAD.

### U-086. U-086 · Foco move para o conteúdo ao trocar de rota

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:290` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - falta mainRef + mainRef.current?.focus({preventScroll:true}) no useEffect de location.pathname
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:98-105 tem <main id="main-content" tabIndex={-1}> mas nenhum useEffect chama .focus() nele
  - grep 'mainRef\|focus(' em AppLayout.tsx e useAppLayoutState.ts não retorna nenhuma ocorrência de foco programático
  - src/hooks/useAppLayoutState.ts:73-75 só tem o useEffect que fecha o menu mobile em troca de rota, sem mover foco

### U-089. U-089 · Descrição do Voltar diz o destino

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:296` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - aria-label não interpola o destino da navegação
- **Evidência no HEAD:**
  - src/components/molecules/navigation/BackButton.tsx:64 ainda tem 'aria-label="Voltar para tela anterior"', genérico, sem o destino
  - grep -rn 'destinoLabel' e 'Voltar para \${' em src não retorna nenhuma ocorrência — nenhuma label composta com o destino foi implementada
  - o 'kbd Alt+←' do tooltip (BackButton.tsx:74) permanece fora do aria-label, apenas no TooltipContent visual, como já era

### U-091. U-091 Landmarks nomeados e sem aninhamento errado

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:300` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - remover role="application" de AppLayout.tsx:72 mantendo o aria-label
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:72 — div wrapper ainda tem role="application" aria-label="Promo Brindes Intel WMS" (não removido)
  - src/components/organisms/layout/Sidebar.tsx:78-82 — já existe <nav id="main-nav" aria-label="Navegação principal"> dentro do <aside> (parte do aceite já atendida, ver U-092)

### U-094. U-094 Itens de menu são links, não botões

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:306` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar os dois <button>/<motion.button> por <Link to={item.path}> ou asChild
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarNavButton.tsx:87-96 — ramo collapsed: `<button type="button" onClick={handleClick} ...>` dentro de Tooltip
  - src/components/layout/sidebar/SidebarNavButton.tsx:108-119 — ramo normal: `<motion.button onClick={handleClick} ...>`
  - nenhuma importação de `Link` ou uso de `asChild` com react-router neste arquivo

### U-095. U-095 Cards e linhas clicáveis viram links

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:308` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma linha/card de listagem operacional usa <Link>
- **Evidência no HEAD:**
  - grep -rn "navigate(" src --include=_.tsx --include=_.ts (excluindo **tests**) = 84 ocorrências; grep -rn "<Link" src --include=*.tsx = 21 ocorrências — proporção do achado original ainda presente
  - src/features/receiving/pages/RecebimentoPage.tsx:321-324 — `<motion.div onClick={() => { haptics.light(); navigate(\`/recebimento/${item.id}\`); }}>` (linha do card, não <Link>)
  - src/features/quality/pages/TriagemPage.tsx:660 — `onNavigate={(id) => navigate(\`/triagem/${id}\`)}` repassado a TriagemListItem, também sem <Link>

### U-096. U-096 Anúncio de rota em região aria-live

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:310` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Announce nunca é importado/usado fora do seu próprio arquivo
- **Evidência no HEAD:**
  - src/components/a11y/Announce.tsx:1-12 — componente existe (`role="status" aria-live={politeness}`), mas `grep -rln "Announce\b" src --include=*.tsx` só retorna o próprio arquivo, ou seja, nenhuma outra tela/layout o importa
  - src/components/layout/AppLayout.tsx — único useEffect é o do import do React (linha 1); não há useEffect ligado a `location.pathname` chamando Announce ou qualquer aria-live

### U-099. U-099 Ordem de tabulação: menu antes do conteúdo, header antes do menu

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:316` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - main continua antes do aside na árvore DOM; Tab chega ao menu só depois do conteúdo
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:83-95 — <Header> primeiro
  - src/components/layout/AppLayout.tsx:97-110 — <main id="main-content"> em seguida
  - src/components/layout/AppLayout.tsx:112-118 — <MobileNavigation>

### U-100. U-100 Foco visível em todo alvo de navegação

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:318` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 nos 4 botões (SidebarNavButton.tsx:34 e os 3 botões de MobileNavigation.tsx)
- **Evidência no HEAD:**
  - grep -n "focus-visible\\|outline-none" src/components/layout/sidebar/SidebarNavButton.tsx — nenhuma ocorrência; className (linhas 33-39) não tem focus-visible:ring
  - src/components/organisms/layout/MobileNavigation.tsx:94,107,167 — os três botões (Hub/Voltar/FAB) também não têm classes focus-visible:ring

### U-101. U-101 — Foco não fica escondido sob o header sticky

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:320` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum scroll-mt-*/scroll-margin-top em <main> ou containers de lista
  - Foco em item no topo de lista continua atrás de header (h-16) + breadcrumb sticky
- **Evidência no HEAD:**
  - src/components/organisms/layout/Header.tsx:48 — `<header className="sticky top-0 z-50 ...">`, confirmado idêntico ao citado no item
  - src/components/common/Breadcrumbs.tsx:140 — `motion.nav` com `sticky top-16 z-30 ...` (arquivo realmente carregado pelo AppLayout, import em src/components/layout/AppLayout.tsx:6)
  - grep -rn "scroll-mt\|scroll-margin-top" src/ — nenhuma ocorrência no repo

### U-102. U-102 — Stepper com semântica de navegação

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:322` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Stepper.tsx corrigido (button+aria-current+foco visível) mas sem <ol>/<li> como pedia o exemplo
  - StepProgress.tsx e PersistentStepper.tsx não receberam o mesmo tratamento (continuam div sem aria-current/role)
- **Evidência no HEAD:**
  - src/components/navigation/Stepper.tsx:15-20 — já é `<button type="button" ... aria-current={i===current?"step":undefined}>` (não é mais `div onClick`)
  - git log -p --follow -- src/components/navigation/Stepper.tsx: commit 3c6fb78 "feat(a11y): teclado, foco visivel e atalhos (E-176) (#247)" — mensagem diz "Stepper: div com onClick virou <button> ... aria-current=step no passo atual"
  - src/components/common/StepProgress.tsx:36 — ainda `<div key={step.id} className="flex flex-1 flex-col items-center">`, sem button/aria-current/role

### U-103. U-103 — Progresso do fluxo anunciado como texto

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:324` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum <span className="sr-only">Etapa N de M</span> nos dois componentes
  - Nenhum role="progressbar"/aria-valuenow no trilho de StepProgress
- **Evidência no HEAD:**
  - src/components/common/StepProgress.tsx:17-66 — sem `sr-only`, sem `role="progressbar"`, sem `aria-valuenow` na trilha (linhas 20-29 só têm `<div className="absolute top-5 ...">` com `motion.div` de largura animada)
  - src/components/molecules/navigation/PersistentStepper.tsx:19-94 — mesma ausência; nenhum texto `sr-only` com "Etapa X de Y"

### U-104. U-104 — Breadcrumb como lista ordenada

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:326` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Breadcrumbs.tsx (o usado) não foi convertido para <ol>/<li>
  - Leitor de tela não anuncia 'item N de M' na trilha real
  - layout/Breadcrumbs.tsx com <ol>/<li> já existe mas é código morto, sem nenhum importador
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:134-191 (arquivo real: AppLayout importa de @/components/common/Breadcrumbs, src/components/layout/AppLayout.tsx:6) — continua `motion.nav` > `<div>` > `motion.span` (linha 152), sem `<ol>/<li>`
  - Existe `src/components/layout/Breadcrumbs.tsx` com `<ol><li>` e `aria-current="page"`, mas esse arquivo não é importado por ninguém (AppLayout usa o de common/)
  - src/components/ui/breadcrumb.tsx:60 tem `aria-current` só no componente genérico shadcn, que não é usado por Breadcrumbs.tsx

### U-105. U-105 — Separador de breadcrumb escondido do leitor

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:328` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - aria-hidden="true" não adicionado ao ChevronRight nem ao Home
  - Sem sr-only 'Início' no link do ícone Home
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:158 — `<ChevronRight className="h-3 w-3 shrink-0 ..." />` sem `aria-hidden`
  - src/components/common/Breadcrumbs.tsx:167 — `<Home className="h-3.5 w-3.5 ..." />` sem `aria-hidden`; link tem `title="Página Inicial"` mas não `sr-only` "Início"

### U-106. U-106 — Navegação sobrevive a 200% de zoom

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:332` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sidebar e padding do main continuam em px (w-[280px]/w-[70px]/lg:pl-[280px]), não escalam com zoom de texto
  - Rótulo do item de menu continua truncado, sem alternativa em fonte grande
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:64-65 — `sidebarWidth = sidebarCollapsed ? "w-[70px]" : "w-[280px]"` e `mainPadding = ... "lg:pl-[280px]"` — ainda em px fixo, não `rem`
  - src/components/layout/sidebar/SidebarNavButton.tsx:68 — `<span className="truncate text-sm ...">{item.label}</span>` — ainda `truncate`, não `line-clamp-2`
  - src/components/organisms/layout/MobileNavigation.tsx:85 (arquivo real importado por AppLayout.tsx:21) — `<div className="relative mx-auto flex h-14 max-w-md items-center justify-around px-1">` — ainda `max-w-md`

### U-107. U-107 — Tamanho de fonte ajustável pelo usuário

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:334` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum seletor 'Confortável/Grande/Muito grande' em /configuracoes
  - Nenhum data-font-scale no <html> nem regra correspondente em src/index.css
- **Evidência no HEAD:**
  - src/pages/Configuracoes.tsx — grep por "font\|texto\|tamanho\|escala" só encontra "font-medium" decorativo (linhas 129/133), nenhum seletor de escala de texto
  - src/components/theme/ThemeToggle.tsx existe (tema claro/escuro), mas não há controle de tipografia em nenhuma página
  - grep -rn "data-font-scale\|font-scale" src/ — nenhuma ocorrência (cobre também src/index.css)

### U-108. U-108 — Modo alto contraste para a navegação

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:336` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum toggle de alto contraste junto do ThemeToggle
  - Nenhuma regra html[data-contrast="high"] em src/index.css elevando as opacidades
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarNavButton.tsx:38 — ainda `text-sidebar-foreground/60` no estado inativo
  - src/components/common/Breadcrumbs.tsx:158 — chevron com `text-muted-foreground/30` (opacidade fraca no separador)
  - grep -rn "data-contrast" src/ — nenhuma ocorrência

### U-109. U-109 — forced-colors respeitado nos indicadores

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:338` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum bloco @media (forced-colors: active) em src/index.css
  - Indicadores dependem só de cor de fundo, desaparecem no modo de cores forçadas do Windows
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarNavButton.tsx:44-48 — indicador ativo é `motion.div` com `bg-primary` (fundo colorido), sem fallback
  - src/components/common/Breadcrumbs.tsx:183-185 — realce do crumb atual usa `bg-primary/5`/`border-primary/10`, sem `border`/`outline` explícitos
  - grep -rn "forced-colors" src/ — nenhuma ocorrência em todo o repo (inclui src/index.css)

### U-110. U-110 — Área de clique do crumb com 24px mínimos

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:340` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum `min-h-6`/`min-h-[24px]` nem `px-3 py-1.5` aplicado aos links/span do breadcrumb (arquivo inteiro revisado).
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:173 — link ainda `className="relative overflow-hidden rounded-md px-2 py-1 text-xs font-medium ..."`, igual ao citado no item
  - src/components/common/Breadcrumbs.tsx:183 — crumb atual (span) com `px-2.5 py-1 text-xs`, mesma classe reduzida

### U-111. U-111 · Alvos de 24px no bottom nav e no FAB

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:342` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum teste de tamanho/min-height de alvo de toque em tests/e2e/a11y-smoke.spec.ts.
  - SKILL.md:32 não documenta folga entre FAB e vizinhos.
- **Evidência no HEAD:**
  - src/components/organisms/layout/MobileNavigation.tsx:94,107,126,190 — botões Hub/Voltar/itens já usam `min-h-[48px] min-w-[64px]`
  - src/components/organisms/layout/MobileNavigation.tsx:156-164 — FAB em `relative -mt-10` com `h-16 w-16` (64px), vizinho aos botões de 48-64px
  - .claude/skills/estoki-v2/SKILL.md:32 — "A11y: aria-label, foco visível, alvo de toque ≥ 48px" (regra genérica já existia, não cita folga/espaçamento do FAB)

### U-112. U-112 · Rótulo de ícone sempre visível no bottom nav

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:344` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Rótulo permanece `text-[10px]` + `tracking-tighter` + `uppercase` em todas as 4 ocorrências (Hub, Voltar, 2x itens de navegação).
- **Evidência no HEAD:**
  - src/components/organisms/layout/MobileNavigation.tsx:98 — `<span className="text-[10px] font-extrabold tracking-tighter uppercase">Hub</span>`
  - src/components/organisms/layout/MobileNavigation.tsx:111 — mesmo padrão no botão "Voltar"
  - src/components/organisms/layout/MobileNavigation.tsx:143-150 e 207-214 — itens de navegação: `"text-[10px] tracking-tighter uppercase"`, sem `leading-tight` nem 2 linhas

### U-113. U-113 · Tooltip não é a única fonte do rótulo na sidebar colapsada

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:346` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Colapso da sidebar continua dependendo só de Tooltip hover, sem alternativa visível ou tratamento touch/mobile.
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarNavButton.tsx:83-104 — estado `collapsed` ainda retorna só `<Tooltip>`/`<TooltipContent>` com o label, sem alternativa visível
  - src/components/layout/AppLayout.tsx (arquivo completo, 192 linhas) — nenhuma lógica de forçar `sidebarCollapsed=false` em touch/mobile; a sidebar fixa (`<aside>` linha 120-146) é `hidden lg:flex`, ou seja, só aparece em desktop, onde o colapso por Tooltip persiste sem alternativa

### U-114. U-114 · Navegação por teclado nas abas

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:348` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem indicação visual de overflow, sem scroll-snap, sem scrollIntoView no foco — confirmado por busca no arquivo.
- **Evidência no HEAD:**
  - src/features/receiving/pages/RecebimentoPage.tsx:203-209 — `<div role="group" aria-label="Filtrar recebimentos por status" className="...overflow-x-auto...">` sem seta de rolagem, `aria-hidden` ou `scroll-snap`
  - Nenhuma ocorrência de `scrollIntoView` associada a `focus` em RecebimentoPage.tsx

### U-115. U-115 · Esc fecha overlays de navegação em cascata previsível

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:350` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - overlayStack.ts inexistente; HUD, tour e menu mobile não compartilham pilha.
  - HUD e tour têm listeners de Escape globais e independentes — ambos fecham juntos se abertos ao mesmo tempo.
  - Menu mobile (useAppLayoutState.ts/AppLayout.tsx) não fecha com Escape.
- **Evidência no HEAD:**
  - Busca por `overlayStack.ts` no repo não encontrou nenhum arquivo (`src/lib/overlayStack.ts` inexistente)
  - src/components/common/ShortcutsHUD.tsx:23-25 — fecha com `Escape` via `window.addEventListener` próprio, sem registrar pilha
  - src/components/common/OnboardingTour.tsx:106-115 — fecha com `Escape` via outro `window.addEventListener` independente

### U-116. U-116 · FAB alcançável por teclado e fechável por Esc

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:352` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem `aria-expanded` no botão FAB.
  - Painel sem `role="dialog" aria-modal` e sem foco inicial/trap.
  - Nenhum handler de Escape no arquivo inteiro — overlay/painel só fecham por clique.
- **Evidência no HEAD:**
  - src/components/organisms/layout/MobileNavigation.tsx:157-167 — botão do FAB só tem `aria-label`, sem `aria-expanded`
  - src/components/organisms/layout/MobileNavigation.tsx:44-77 — painel de ações rápidas sem `role="dialog"`/`aria-modal`, sem foco movido para o primeiro item
  - src/components/organisms/layout/MobileNavigation.tsx:30-40 — overlay fecha só por `onClick` (linha 37); nenhuma busca por `Escape`/`keydown` no arquivo retornou resultado

### U-117. U-117 · Tour de onboarding navegável por teclado e cancelável

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:354` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Falta `role="dialog" aria-modal="true" aria-labelledby` no Card.
  - Falta foco inicial no botão "Próximo" e focus trap dentro do card.
- **Evidência no HEAD:**
  - src/components/common/OnboardingTour.tsx:106-115 — `Escape` fecha o tour (`close()`), `ArrowRight`/`ArrowLeft` avançam/voltam — navegação por teclado já existe
  - src/components/common/OnboardingTour.tsx:132-174 — card do tour (`<Card>`) não tem `role="dialog"`, `aria-modal="true"` nem `aria-labelledby`
  - Nenhum `autoFocus`/`.focus()` move o foco para o botão "Próximo" ao abrir; `Tab` pode sair do card (sem focus trap)

### U-118. U-118 · Tour não força navegação sem aviso

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:356` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum aviso prévio antes de navegar.
  - `navigate()` sem `replace`, continua empilhando histórico.
- **Evidência no HEAD:**
  - src/components/common/OnboardingTour.tsx:16-60 — steps continuam com `route` (ex.: `/dashboard`, `/recebimento`, `/triagem`, `/estoque`, `/scanner`)
  - src/components/common/OnboardingTour.tsx:77-88 — `next()` chama `navigate(nextStep.route)` diretamente ao clicar "Próximo", sem nenhum aviso prévio tipo "Isso vai abrir /recebimento" e sem `{ replace: true }`

### U-119. U-119 · Reduced motion no tour e no confete

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:358` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - ConquistaNotificacoes.tsx (componente ConquistaCelebracao, linhas ~203-250) não verifica `prefers-reduced-motion`/`useReducedMotion` — confirmado por grep vazio no arquivo todo.
- **Evidência no HEAD:**
  - src/components/feedback/Confetti.tsx:13-14 — `if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;` antes de animar (corrigido)
  - src/components/feedback/Fireworks.tsx:12-13 — mesmo guard de `prefers-reduced-motion` (corrigido)
  - src/components/common/AppProviders.tsx:51 — `<MotionConfig reducedMotion="user">` envolvendo o app, o que já ameniza as animações `motion.*` do framer-motion (ex.: modal de `showCelebration` em src/features/quality/pages/FormularioTriagem.tsx:79,192,633-649)

### U-120. U-120 · Rótulo de navegação traduzido

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:360` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sidebarNavData.ts sem labelKey/routeMeta integrando i18n
  - Breadcrumbs.tsx sem t(); rótulos fixos em PT-BR
- **Evidência no HEAD:**
  - src/components/layout/sidebar/sidebarNavData.ts:57-60 — `mobileNavItems` com `label: "Início"`, `label: "Dashboard"`, `label: "Receber"` literais em PT-BR (sem `labelKey`)
  - src/components/common/Breadcrumbs.tsx:9-74 — `routeLabels` é um `Record<string,string>` só com strings literais em PT-BR ("Início", "Dashboard", "Recebimento"...); arquivo completo (195 linhas) não importa `useTranslation` nem chama `t(`
