# Plano de 200 etapas (navegação e usabilidade) — 1 · Navegação e controle de fluxo (U-001 a U-050)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 3                  | 6        | 41         | 0                |

Etapas de `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md` cuja ação ou aceite **não** está implementada no HEAD.

### U-001. U-001 Hook único useBackNavigation

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:104` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar src/hooks/useBackNavigation.ts exportando {goBack, canGoBack, backLabel}
  - fazer BackButton.tsx e useAppLayoutState.ts consumirem esse hook ao invés de duplicar a lógica
- **Evidência no HEAD:**
  - busca por `useBackNavigation` em src/ e no histórico de commits: nenhum resultado
  - src/components/molecules/navigation/BackButton.tsx:29-49 ainda tem lógica própria de voltar (checa window.history.state.idx)
  - src/hooks/useAppLayoutState.ts:26-42 tem lógica quase idêntica, duplicada, mas não extraída em hook comum

### U-002. U-002 page-header.tsx usar o Voltar real

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:106` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar o <Button> interno (linhas 32-39) por <BackButton fallbackPath={backUrl} />, mantendo backUrl só como fallback
- **Evidência no HEAD:**
  - src/components/ui/page-header.tsx:31-39: `<Button onClick={() => navigate(backUrl)}>` com `ArrowLeft`, sem importar BackButton
  - grep -n "BackButton" src/components/ui/page-header.tsx: sem resultado

### U-003. U-003 Ícone único do Voltar

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:108` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - trocar ChevronLeft→ArrowLeft em BackButton.tsx:3,66
  - documentar o ícone único na skill estoki-v2 (SKILL.md não menciona)
- **Evidência no HEAD:**
  - src/components/molecules/navigation/BackButton.tsx:3,66 usa `ChevronLeft` (componente real usado em organisms/layout/Header.tsx:11,77, carregado por AppLayout.tsx:19 → App.tsx:6)
  - src/components/organisms/layout/MobileNavigation.tsx:3,110 já usa `ArrowLeft` (este é o componente real, importado em AppLayout.tsx:21, não src/components/layout/MobileNavigation.tsx, que é o arquivo morto)
  - src/components/ui/page-header.tsx:4,38 já usa `ArrowLeft`

### U-004. U-004 Cor e peso iguais nos três Voltar

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:110` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - extrair as classes do BackButton em backButtonVariants (ex: via cva) e aplicar no botão Voltar do MobileNavigation organism
- **Evidência no HEAD:**
  - grep -n "backButtonVariants" em src/: sem resultado
  - src/components/molecules/navigation/BackButton.tsx:63 continua com classe inline `touch-friendly border border-border/20 bg-background/50 shadow-xs ...`, não extraída para variants
  - src/components/organisms/layout/MobileNavigation.tsx:101-112 (botão Voltar mobile real) continua sem borda/moldura, só texto `text-muted-foreground`, diferente do BackButton

### U-005. U-005 Voltar sempre visível, exceto na home

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:112` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar a condição em AppLayout.tsx:52 para 'showBack \|\| !isHome', deixando só '/' sem Voltar
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:52: `const shouldShowBack = showBack \|\| (!isHome && location.pathname !== "/dashboard");` — ainda esconde o Voltar em /dashboard quando showBack não é passado explicitamente
  - src/hooks/useKeyboardShortcuts.ts:28-36 continua navegando para /dashboard via Ctrl+D sem passar showBack

### U-006. U-006 Rótulo textual no Voltar em telas largas

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:114` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - adicionar prop label? em BackButton.tsx e renderizar <span className="hidden lg:inline">
  - Header.tsx:77 passar o label calculado a partir de Breadcrumbs
- **Evidência no HEAD:**
  - src/components/molecules/navigation/BackButton.tsx:9-14 (BackButtonProps): sem prop `label`
  - src/components/organisms/layout/Header.tsx:77: `<BackButton />` chamado sem label e sem usar Breadcrumbs.tsx para calcular o crumb anterior

### U-007. U-007 Voltar contextual em fluxo de execução (Picking)

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:116` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - transformar activeTask em rota própria (ex: /picking/:taskId)
  - remover o botão interno 'Voltar para lista' e fazer o Voltar do header apontar para a lista
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx: `activeTask` ainda é useState local (`const [activeTask, setActiveTask] = useState<PickingTask \| null>(null);`), não é rota
  - PickingPage.tsx (bloco `if (activeTask)`): `<AppLayout title="Executando Picking" showBack>` + botão interno `<Button variant="ghost" onClick={() => setActiveTask(null)}><ArrowLeft .../> Voltar para lista</Button>` — os dois Voltar (header real da AppLayout com BackButton + botão interno) continuam coexistindo

### U-008. U-008 Voltar não deve reabrir tela de sucesso

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:118` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - adicionar { replace: true } nas duas chamadas de navigate("/triagem") em FormularioTriagem.tsx e na chamada navigate("/recebimento") em ConferenciaRecebimento.tsx
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx: `setTimeout(() => navigate("/triagem"), 3000);` (bloco aprovado) e `navigate("/triagem");` (bloco reprovado) — nenhum dos dois usa `{ replace: true }`
  - src/features/receiving/pages/ConferenciaRecebimento.tsx: `navigate("/recebimento");` após salvar com sucesso, também sem `{ replace: true }`

### U-009. U-009 Voltar após login não deve retornar a /auth

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:120` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar os navigate("/") pós-sucesso de login (Auth.tsx e Login.tsx, nos handlers de login e de login via Google) por navigate("/", { replace: true })
- **Evidência no HEAD:**
  - src/pages/Auth.tsx (rota real de /auth, via src/routes/publicRoutes.tsx:5,16-22): handleLogin faz `navigate("/")` sem replace, e handleGoogleLogin também `navigate("/")` sem replace — só o useEffect de redirecionamento automático (linha ~28) já usa { replace: true }
  - src/pages/auth/Login.tsx (rota /auth/login, routes/publicRoutes.tsx:6,23-30): handleLogin `navigate("/")` sem replace (linha 47) e handleGoogleLogin `navigate("/")` sem replace (linha 61)

### U-010. U-010 Logout com replace e limpeza de histórico

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:122` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar navigate("/auth") por navigate("/auth", { replace: true }) em useAppLayoutState.ts:47
- **Evidência no HEAD:**
  - src/hooks/useAppLayoutState.ts:44-49 (handleLogout): `const { error } = await signOut(); if (!error) { navigate("/auth"); }` — ainda sem `{ replace: true }`

### U-011. U-011 Fallback do Voltar por módulo, não /dashboard fixo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:124` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não existe src/lib/navigation/parents.ts com mapa prefixo→pai
  - não existe hook useBackNavigation centralizando a regra
  - fallbackPath continua um valor fixo, não derivado do módulo atual
- **Evidência no HEAD:**
  - src/components/molecules/navigation/BackButton.tsx:22 fallbackPath="/dashboard" continua global/fixo no componente
  - src/components/molecules/navigation/BackButton.tsx:43-47 já existe lógica de corte por segmento de path (não é módulo-aware: para /recebimento/conferencia/:id o resultado é /recebimento/conferencia, não /recebimento) — presente desde o commit 52b02f6 (12/11/2026), anterior ao plano (22/11/2026), não é resposta a esta etapa
  - find/grep não encontrou src/lib/navigation/parents.ts nem qualquer hook useBackNavigation.ts no repo

### U-012. U-012 Gesto de swipe-back não dispara dentro de listas horizontais

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:126` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem closest('[data-no-swipe-back]') ou equivalente no handler
  - sem atributo data-no-swipe-back em nenhum TabsList/carrossel do app
- **Evidência no HEAD:**
  - src/hooks/useSwipeBack.ts:42-43 ainda registra touchstart/touchend em document com {passive:true}, sem nenhum guard de elemento
  - grep -rn "data-no-swipe-back" src retornou vazio: atributo citado no plano não existe em nenhum componente
  - src/features/receiving/pages/RecebimentoPage.tsx:206 tem overflow-x-auto num container de filtros (não é mais TabsList, ver E-172/#277, mas o scroll horizontal existe e o hook não o exclui)

### U-014. U-014 activeTask do Picking vira rota /picking/:taskId

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:130` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem rota picking/:taskId em wmsRoutes.tsx
  - sem useParams/navigate ligando activeTask à URL
  - F5 na tarefa ativa ainda perde o estado (confirma o defeito original)
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:31 ainda usa const [activeTask, setActiveTask] = useState<PickingTask \| null>(null)
  - src/features/picking/pages/PickingPage.tsx:62-67 handleStartTask só chama startTask(task.id) e setActiveTask(task), sem navigate
  - src/routes/wmsRoutes.tsx:224 registra apenas path="picking" (sem :taskId); grep não encontrou nenhuma rota '/picking/:taskId' nem useParams em PickingPage.tsx

### U-015. U-015 Etapa do formulário de triagem na URL

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:132` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem useSearchParams/?etapa= em FormularioTriagem.tsx
  - F5 ainda reseta a etapa para 0, conforme o defeito descrito
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:67 const [activeStep, setActiveStep] = useState(0) — ainda state puro
  - grep -n "searchParams" src/features/quality/pages/FormularioTriagem.tsx não retornou nenhuma ocorrência: sem useSearchParams/?etapa=
  - botões de avanço/retrocesso (linhas 569-586) chamam só setActiveStep, sem setSearchParams

### U-016. U-016 Voltar dentro do stepper vai uma etapa, não uma rota

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:134` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem unificação do modelo de Voltar entre o botão do stepper e o BackButton do header
- **Evidência no HEAD:**
  - depende de U-015 (idx 204), que não foi implementada — não há setSearchParams para o navigate(-1) recuar etapa naturalmente
  - src/features/quality/pages/FormularioTriagem.tsx:570-577 ainda tem botão 'Voltar' próprio que só faz setActiveStep((prev)=>prev-1)
  - src/components/organisms/layout/Header.tsx:77 ainda renderiza <BackButton /> no header, que sai da tela inteira (navigate(-1)/fallback) — os dois 'Voltar' com significados diferentes coexistem na mesma viewport

### U-017. U-017 Etapa da conferência de recebimento na URL

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:136` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem useSearchParams/?etapa= espelhando itemScanned/locationScanned
  - troca de aba ainda perde a etapa da conferência, conforme o defeito descrito
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:48-49 ainda usa useState para itemScanned/locationScanned
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:238-245 currentStep é useMemo derivado só dessas flags de state, sem searchParams
  - grep -n "searchParams" no arquivo não retornou ocorrência

### U-018. U-018 Estado das 33 <Tabs> raiz na query string

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:138` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - src/hooks/useTabParam.ts não existe
  - as 32 <Tabs> raiz continuam perdendo a aba ativa ao recarregar
- **Evidência no HEAD:**
  - find src -iname 'useTabParam*' não encontrou nenhum arquivo: hook proposto não existe
  - grep -rln "<Tabs " src mostra 32 arquivos usando Tabs, mas apenas RecebimentoPage.tsx usa searchParams (e nesse arquivo as tabs de status viram segmented control via #277, não <Tabs> Radix) — TriagemPage.tsx usa searchParams só para q/status/page, sem <Tabs>
  - não há ProfilePage.tsx/SettingsPage.tsx/KPIsPage.tsx usando searchParams para aba (grep restrito a esses arquivos não achou uso de useTabParam ou equivalente)

### U-020. U-020 navigate(-1) nunca sai do app

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:142` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - lógica duplicada em BackButton.tsx e useAppLayoutState.ts em vez de um useBackNavigation centralizado
  - useSwipeBack.ts ainda sem a checagem de history.state.idx — pode sair do app ao arrastar sem histórico
  - sem teste unitário simulando idx ausente
- **Evidência no HEAD:**
  - src/components/molecules/navigation/BackButton.tsx:37-41 já checa window.history.state && window.history.state.idx > 0 antes de navigate(-1)
  - src/hooks/useAppLayoutState.ts:34-40 duplica a mesma checagem (window.history.state.idx > 0) antes de navigate(-1)
  - src/hooks/useSwipeBack.ts:35-36 chama navigate(-1) direto, sem nenhuma checagem de history.state.idx

### U-021. U-021 Breadcrumb duplicado nas 8 páginas com BasePageTemplate

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:146` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar default de showBreadcrumbs para false em BasePageTemplate.tsx:26
  - remover o bloco <Breadcrumbs/> de BasePageTemplate.tsx:39-47
- **Evidência no HEAD:**
  - src/components/templates/BasePageTemplate.tsx:26 — `showBreadcrumbs = true` (default ainda ligado)
  - src/components/templates/BasePageTemplate.tsx:45 — `<Breadcrumbs className="mb-2" />` ainda renderizado dentro do template
  - src/components/layout/AppLayout.tsx:107 — `<Breadcrumbs className="pt-4 pb-2 lg:px-8" />` já renderizado pelo layout, confirmando a duplicação

### U-022. U-022 Breadcrumb dinâmico para rotas :id

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:148` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar src/components/common/BreadcrumbTitleContext.tsx com setCrumbTitle
  - consumir o título dinâmico em Breadcrumbs.tsx (a partir da linha ~98)
  - ligar em ConferenciaRecebimento.tsx e FormularioTriagem.tsx
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:9-74 — `routeLabels` é mapa estático; linha 98 resolve `routeLabels[accumulatedPath] \|\| sectionLabels[segment] \|\| segment` e linhas 101-103 trocam por 'Detalhes' quando o segmento é longo — exatamente o comportamento descrito no achado
  - grep por `setCrumbTitle`/`BreadcrumbTitleContext` em src/ não retornou nenhum resultado — o contexto não existe
  - find em src não encontrou `BreadcrumbTitleContext.tsx`

### U-023. U-023 aria-current=page no último crumb

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:150` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - adicionar aria-current="page" ao <span> de common/Breadcrumbs.tsx:183
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:182-186 — o crumb atual é renderizado como `<span className="...">{crumb.label}</span>` sem nenhum atributo `aria-current`
  - `grep -n aria-current src/components/common/Breadcrumbs.tsx` não retorna nenhuma linha
  - `src/components/layout/Breadcrumbs.tsx:62` tem `aria-current="page"`, mas `grep -rn 'layout/Breadcrumbs'` em src/ (fora do próprio arquivo) não retorna nenhum import — confirma que é o arquivo morto citado no achado, e AppLayout.tsx:6 importa de `@/components/common/Breadcrumbs`, não do arquivo morto

### U-024. U-024 Breadcrumb colapsável em caminho longo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:152` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - implementar truncamento condicional (crumbs.length > 4) com DropdownMenu para os itens omitidos
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:150 — `<div className="no-scrollbar flex items-center gap-1 overflow-x-auto py-1 pr-4">` continua usando overflow-x-auto sem truncamento
  - `grep -n 'DropdownMenu\|crumbs.length > 4' src/components/common/Breadcrumbs.tsx` não retorna nada — não há lógica de colapso/DropdownMenu

### U-025. U-025 Mapa de rótulos de rota deriva das rotas, não de lista paralela

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:154` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar src/routes/routeMeta.ts com {path,label,icon,group,parent,roles}
  - fazer Breadcrumbs.tsx, sidebarNavData.ts e GlobalSearchDialog.tsx lerem essa fonte única
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:9-74 ainda é o mapa estático `routeLabels` escrito à mão (66 entradas), sem derivação de src/routes/*
  - `find src/routes -iname routeMeta*` não retorna nenhum arquivo — src/routes/routeMeta.ts não existe
  - sidebarNavData.ts e GlobalSearchDialog.tsx (confirmados existentes em src/components/layout/sidebar/sidebarNavData.ts e src/components/common/GlobalSearchDialog.tsx) continuam com suas próprias listas, não há fonte única consumida pelos três

### U-026. U-026 As 12 rotas órfãs ganham entrada de menu ou saem do roteador

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:156` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar grupos 'Operação avançada' e 'Diagnóstico' em sidebarNavData.ts para ajustes, inventory/movements, configuracoes, hub, triador e as 5 rotas admin
- **Evidência no HEAD:**
  - `grep -n 'hub\|ajustes\|configuracoes\|inventory/movements\|conferencia\|formulario-triagem\|triador\|admin/api\|admin/auditoria-critica\|admin/circuit-breakers\|admin/saude-backend\|admin/telemetria' src/components/layout/sidebar/sidebarNavData.ts` só encontra `/admin/configuracoes` (linha 165), diferente de `/configuracoes`
  - Rotas confirmadas existentes no roteador: src/App.tsx:62 `path="hub"`; src/routes/featureRoutes.tsx:139 `path="configuracoes"`; src/routes/wmsRoutes.tsx:266 `path="ajustes"`, :310 `path="triador"`, :320 `path="formulario-triagem"`, :360 `path="inventory/movements"`; src/routes/adminRoutes.tsx:27/39/51/123/183 para saude-backend/circuit-breakers/api/auditoria-critica/telemetria
  - Nenhuma dessas rotas (exceto admin/configuracoes, que é outra) tem entrada em sidebarNavData.ts

### U-027. U-027 /hub deixa de ser acessível só pelo bottom nav

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:158` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - adicionar { path: "/hub", icon: Box, label: "Hub" } em sidebarNavData.ts
  - adicionar card de Hub no DashboardPage
- **Evidência no HEAD:**
  - src/components/organisms/layout/MobileNavigation.tsx:86-98 — botão 'Hub' navega para `/hub` (linha 91) só no bottom nav mobile
  - `grep -n 'hub\|Hub' src/components/layout/sidebar/sidebarNavData.ts` não retorna nenhuma linha — sem entrada de menu desktop
  - `grep -n 'hub\|Hub' src/pages/Dashboard.tsx` não retorna nenhuma linha — sem card no Dashboard

### U-028. U-028 Histórico multi-passo navegável (useHistory ligado)

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:160` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criar src/components/common/RecentRoutes.tsx consumindo useHistory
  - adicionar useEffect em AppLayout.tsx empurrando location.pathname para a pilha
  - expor dropdown 'Telas recentes' no header
- **Evidência no HEAD:**
  - src/hooks/useHistory.ts implementa back/forward/go/push (confirmado no conteúdo do arquivo)
  - `grep -rln useHistory src --include=*.tsx --include=*.ts` só retorna o próprio arquivo src/hooks/useHistory.ts — zero consumidores
  - `find src -iname '*RecentRoutes*'` não retorna nenhum arquivo — src/components/common/RecentRoutes.tsx não existe

### U-029. U-029 Voltar com pressão longa abre o histórico

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:162` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Envolver BackButton em ContextMenu (shadcn) listando últimas rotas
  - Acionar por onContextMenu (desktop) e long-press via pointerdown/timer (touch)
  - Depende de U-028 (RecentRoutes) ser implementado antes
- **Evidência no HEAD:**
  - src/components/molecules/navigation/BackButton.tsx (78 linhas, lido na íntegra) — só tem Tooltip e handleBack simples (linhas 29-49); nenhum ContextMenu, onContextMenu ou pointerdown longo
  - Depende de U-028 (RecentRoutes), que também não existe — pré-requisito ausente

### U-030. U-030 Restauração de scroll por rota

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:164` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar hook que salve window.scrollY por location.key em sessionStorage
  - Ligar o hook em AppLayout.tsx
  - Tratar offset de containers virtualizados em Produtos.tsx e EstoquePage.tsx
- **Evidência no HEAD:**
  - `grep -rn ScrollRestoration src` não retorna nenhuma linha
  - `find src -iname '*useScrollRestoration*'` não retorna nenhum arquivo
  - `grep -rn 'scrollTo\\b' src` só encontra src/hooks/useScroll.ts, src/hooks/usePreventScroll.ts:14 (restaura posição ao destravar scroll, não por rota) e src/hooks/useScrollTo.ts — nenhum salva/restaura scroll por location.key em sessionStorage

### U-031. U-031 — Scroll ao topo em avanço de rota

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:166` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum hook roda em toda troca de rota distinguindo PUSH (ir a 0) de POP (restaurar)
  - Nenhuma integração desse comportamento no AppLayout/roteador
- **Evidência no HEAD:**
  - Não existe hook `useScrollRestoration` nem qualquer arquivo com esse nome em src/ (busca Grep ampla por 'useScrollRestoration' e por 'ScrollRestoration\|useNavigationType' em src/: 0 resultados)
  - src/hooks/useScrollTo.ts:8-30 é um utilitário manual de scroll (scrollToTop/scrollToElement/scrollToPosition), não é chamado automaticamente a cada navegação e não distingue `navigationType` (PUSH/POP)
  - src/hooks/useAppLayoutState.ts (hook central do layout de rota) não chama window.scrollTo nem useNavigationType em nenhum lugar

### U-032. U-032 — Posição da lista preservada ao voltar do detalhe de recebimento

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:168` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Não há state:{fromId:item.id} nas chamadas de navigate
  - Não há getElementById('recebimento-'+fromId)/scrollIntoView/realce temporizado
- **Evidência no HEAD:**
  - src/features/receiving/pages/RecebimentoPage.tsx:323 — `navigate(\`/recebimento/${item.id}\`)`sem segundo argumento`{state:...}`
  - src/features/receiving/pages/RecebimentoPage.tsx:434 — `navigate(\`/recebimento/conferencia/${item.id}\`)` também sem state
  - Grep por `scrollIntoView\|fromId\|recebimento-\$\{` em src/: nenhum resultado em RecebimentoPage.tsx (só ocorrências não relacionadas em outros arquivos: AjustesEstoqueLote.test.tsx, Sidebar.tsx, SidebarContent.tsx, useScrollTo.ts)

### U-033. U-033 — Página 404 dentro do shell e em PT-BR

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:170` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Página idêntica ao estado criticado: falta BasePageTemplate, PT-BR, Link/BackButton e os 4 atalhos
- **Evidência no HEAD:**
  - src/pages/NotFound.tsx:16 — texto ainda em inglês: "Oops! Page not found"
  - src/pages/NotFound.tsx:17-19 — `<a href="/">Return to Home</a>` (reload total, não `<Link>`)
  - src/pages/NotFound.tsx:13 — `div className="flex min-h-dvh items-center justify-center bg-muted"`, sem `BasePageTemplate`, sem header/shell, sem `BackButton`, sem atalhos para /recebimento, /triagem, /estoque ou busca global

### U-034. U-034 — 404 sugere rota parecida

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:172` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma lógica de distância/similaridade de path
  - Nenhuma sugestão 'Você quis dizer /x?' na tela
  - Depende de routeMeta.ts (U-025), inexistente
- **Evidência no HEAD:**
  - src/pages/NotFound.tsx (26 linhas, lido integralmente) — só faz console.error em DEV e renderiza texto fixo; nenhuma comparação com `location.pathname`
  - Não existe `routeMeta.ts` no repo (Glob **/routeMeta.ts: 0 resultados) — pré-requisito citado (U-025) não está implementado, então a comparação por Levenshtein também não pode existir

### U-035. U-035 — /unauthorized oferece voltar, não só sair

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:174` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem BackButton/fallbackPath em Unauthorized.tsx
  - Sem leitura de requiredRole via location.state
  - ProtectedRoute.tsx não redireciona para /unauthorized nem passa requiredRole
- **Evidência no HEAD:**
  - src/pages/Unauthorized.tsx:16-23 — só dois botões: `onClick={() => navigate("/auth")}` e `onClick={() => navigate("/")}`, exatamente como o item descreve como problema atual
  - Nenhum `<BackButton>` nem leitura de `location.state.requiredRole` no arquivo (lido integralmente, 30 linhas)
  - src/components/auth/ProtectedRoute.tsx não envia `state` ao fazer `<Navigate to="/auth" replace />` (linha 25) nem redireciona para /unauthorized com requiredRole — na verdade ProtectedRoute nem usa a rota /unauthorized, renderiza a mensagem inline (linhas 28-43)

### U-036. U-036 — Redirect pós-login volta ao destino pretendido

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:176` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Navigate não carrega state={{from:location}} em nenhum dos dois emissores
  - Sem o state emitido, mesmo que a tela de login lesse location.state?.from, não haveria destino para restaurar
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:58 — `if (!user) return <Navigate to="/auth" replace />;` sem `state={{ from: location }}`
  - src/components/auth/ProtectedRoute.tsx:25 — mesmo padrão, `<Navigate to="/auth" replace />` sem state
  - Grep por `requiredRole\|location.state` em AppLayout.tsx: nenhuma ocorrência

### U-037. U-037 — Sessão expirada no meio de um fluxo preserva o rascunho

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:178` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Não existe useDraft (U-128), pré-requisito citado pelo próprio item
  - Nenhuma gravação de estado de formulário antes do redirect por expiração de sessão
- **Evidência no HEAD:**
  - src/integrations/supabase/client.ts:20 — `persistSession: true` confirmado (arquivo real é src/integrations/supabase/client.ts, não supabase/client.ts como o item cita)
  - Nenhum hook `useDraft` existe no repo — Grep 'useDraft\|draft' em src/ só retornou arquivos não relacionados (Romaneios.tsx, NovoRomaneioDialog.tsx, schemas de formulário, useImmerState.ts), nenhum mecanismo de rascunho por rota
  - AppLayout.tsx:58 faz `<Navigate to="/auth" replace />` direto, sem qualquer gravação de rascunho antes do redirect

### U-038. U-038 — Guarda de rota real para as 44 rotas sem ProtectedRoute

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:180` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Maioria das rotas em wmsRoutes.tsx (25/30) e featureRoutes.tsx (22/27) sem ProtectedRoute
  - adminRoutes.tsx, analyticsRoutes.tsx, publicRoutes.tsx não foram lidos neste escopo para fechar a contagem total
  - Não existe routeMeta.ts (U-025) para orientar allowedRoles por rota; achados-C-arq.md (fonte do número 44) não está no repo
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx — 30 `path=` declarados, mas só 5 rotas envolvidas em `<ProtectedRoute>` (Posicoes, InventarioCiclico, InventarioCicloDetalhe, CurvaABC, Ondas — linhas 168,180,192,204,248)
  - src/routes/featureRoutes.tsx — 27 `path=` declarados, só 5 envolvidas em `<ProtectedRoute>` (Automacoes, RelatoriosAgendados, AprovacaoMovimentacoes, FornecedoresAvancado, PrevisaoDemandaIA — linhas 213,235,247,259,301)
  - base_fatos_head.md (inventário de rotas regerado no HEAD) lista a maioria das rotas de feature/wms com `prot=False`, confirmando que a maior parte continua sem guarda

### U-039. U-039 — Menu esconde o que o papel não acessa

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:182` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum filtro de group.items por papel do usuário
  - routeMeta.ts não existe no repo
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarAccordionGroup.tsx:108 — `{group.items.map((item) => ...)}` itera e renderiza todos os itens do grupo sem nenhum filtro por `roles` ou `useAuth().role`
  - Arquivo lido integralmente (122 linhas): não há import de `useAuth` nem de `routeMeta.ts` nem qualquer lógica de filtragem por papel
  - `routeMeta.ts`, citado como fonte dos `roles` por item do menu, não existe no repo

### U-040. U-040 — Grupo do menu abre sozinho e lembra o estado

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:184` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Falta persistir estado de abertura dos grupos (sidebar_groups_open) em localStorage
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarAccordionGroup.tsx:24-31 — `hasActiveChild` calcula se algum filho está ativo e `useEffect` abre o grupo (`setOpen(true)`) quando há filho ativo: essa parte (abrir sozinho com filho ativo) está implementada
  - Mas `open`/`setOpen` é só `useState` local (linha 27), sem leitura nem gravação em `localStorage` — Grep 'localStorage' no arquivo: 0 ocorrências
  - src/hooks/useAppLayoutState.ts:13-19 confirma o padrão existente de persistência (`sidebar_collapsed` em localStorage) citado como modelo pelo item, mas esse padrão não foi replicado para o estado de abertura dos grupos (`sidebar_groups_open`)

### U-041. U-041 Atalhos de navegação deixam de colidir com o browser

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:188` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Atalhos continuam em Ctrl+<letra> única colidindo com o browser
- **Evidência no HEAD:**
  - src/hooks/useKeyboardShortcuts.ts:47 — key:"t", ctrl:true navega para /triagem, ainda colide com Ctrl+T (nova aba) do browser
  - src/hooks/useKeyboardShortcuts.ts:65 — key:"l", ctrl:true navega para /admin/auditoria, ainda colide com Ctrl+L (barra de endereço)
  - src/hooks/useKeyboardShortcuts.ts:86 — key:"f", ctrl:true dispara busca, ainda colide com Ctrl+F (busca da página)

### U-042. U-042 Um só sistema de atalhos

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:190` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Dois hooks com mapeamentos divergentes para a mesma tecla continuam coexistindo
  - GLOBAL_SHORTCUTS é import morto em keyboard-shortcuts-help.tsx
- **Evidência no HEAD:**
  - src/hooks/use-keyboard-shortcuts.ts:27-38 ainda define GLOBAL_SHORTCUTS, e src/hooks/useKeyboardShortcuts.ts:17-93 ainda define sua própria lista divergente (ex.: Ctrl+R é 'Atualizar' em GLOBAL_SHORTCUTS:33 mas navega para /recebimento em useKeyboardShortcuts.ts:38-45)
  - src/components/ui/keyboard-shortcuts-help.tsx:12 importa GLOBAL_SHORTCUTS mas nunca o usa (import morto); o componente usa um array `shortcuts` hardcoded próprio (linhas 20-32)
  - src/components/common/AppProviders.tsx:57 monta <KeyboardShortcuts/> (usa use-keyboard-shortcuts.ts + KeyboardShortcutsHelp) e src/components/layout/AppLayout.tsx:183 monta <ShortcutsHUD/> (usa useKeyboardShortcuts.ts) — dois painéis/dois hooks continuam coexistindo

### U-044. U-044 Painel de atalhos documenta Alt+← e o swipe

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:194` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Alt+← e swipe-back não aparecem no ShortcutsHUD
- **Evidência no HEAD:**
  - src/components/common/ShortcutsHUD.tsx:10 — `const { shortcuts } = useKeyboardShortcuts();` continua listando só o array de src/hooks/useKeyboardShortcuts.ts:17-93 (h,d,r,t,e,l,s,f)
  - Nenhuma entrada para Alt+← (src/hooks/useAppLayoutState.ts:77-86) ou para o swipe-back (src/hooks/useSwipeBack.ts) foi adicionada a esse array nem a uma seção 'Gestos' no HUD
  - src/components/molecules/navigation/BackButton.tsx:74 continua sendo o único lugar que menciona 'Alt+←', só como tooltip, não no painel de atalhos

### U-045. U-045 Toast de navegação só quando o destino não é óbvio

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:196` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Toasts redundantes de navegação continuam presentes
- **Evidência no HEAD:**
  - src/hooks/useKeyboardShortcuts.ts:24,33,42,51,60,69,79 — todos os 7 handlers de navegação ainda chamam `toast.info(...)` ("Navegando para Início", "Dashboard Analítico", "Novo Recebimento", "Triagem de Produtos", "Estoque Central", "Logs de Auditoria", "Modo Scanner Ativado")

### U-046. U-046 Som de navegação é opt-in

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:198` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Não existe flag de preferência (localStorage ou /configuracoes) para desativar o som de navegação do menu
- **Evidência no HEAD:**
  - src/components/layout/sidebar/SidebarNavButton.tsx:24-31 — `handleClick` chama `play("notification", 0.1)` incondicionalmente a cada clique de item de menu, sem checar preferência
  - Busca por 'navSound' / 'prefs.nav' em src/ não retorna nenhuma ocorrência; o único flag de som persistido em localStorage é 'notification-sound-enabled' em src/contexts/NotificationContext.tsx:32,43, que não é usado pelo SidebarNavButton

### U-047. U-047 Haptics padronizados por tipo de navegação

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:200` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Não há haptics.back() centralizado; dois pontos de 'Voltar' duplicam vibrate([5,10,5]) hardcoded
- **Evidência no HEAD:**
  - src/utils/haptics.ts:5-41 — define apenas light (5ms), medium, success e error; não existe `haptics.back()`
  - src/components/molecules/navigation/BackButton.tsx:31-33 chama `window.navigator.vibrate([5,10,5])` diretamente, sem usar o módulo haptics
  - src/hooks/useAppLayoutState.ts:29-31 repete o mesmo `window.navigator.vibrate([5,10,5])` à mão, mesma duplicação apontada no item

### U-048. U-048 Haptics respeitam prefers-reduced-motion

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:202` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - haptics.ts nunca verifica prefers-reduced-motion antes de vibrar
- **Evidência no HEAD:**
  - src/utils/haptics.ts:5-41 — nenhuma das funções (light/medium/success/error) consulta `window.matchMedia("(prefers-reduced-motion: reduce)")` nem importa src/hooks/useReducedMotion.ts
  - src/hooks/useReducedMotion.ts existe e exporta `useReducedMotion()`, mas grep não encontra nenhum import dele em src/utils/haptics.ts

### U-049. U-049 Clique no item de menu já ativo não re-renderiza

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:204` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Clicar no item de menu já ativo continua sem feedback visual (sem scroll ao topo, sem animação no título)
- **Evidência no HEAD:**
  - src/hooks/useAppLayoutState.ts:51-61 — `handleNavigate`: quando `location.pathname === path`, só fecha o menu mobile (`setMobileMenuOpen(false)`) e faz `return`; nenhum scroll-to-top nem 'piscar' do título

### U-050. U-050 Prefetch cobre as rotas que o menu realmente tem

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:206` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - routeImports continua lista manual cobrindo ~18 das 76 rotas de menu em sidebarNavData.ts
  - Não há geração automática a partir de routeMeta.ts (inexistente) nem priorização por analytics
- **Evidência no HEAD:**
  - src/lib/prefetch.ts:11-30 — `routeImports` mapeia 18 rotas (contagem atual via grep)
  - src/components/layout/sidebar/sidebarNavData.ts tem ~76 itens de menu (`path:`), bem mais que as 18 rotas cobertas pelo prefetch
  - src/components/layout/SidebarContent.tsx:51,107,131,146,158,172,186 — `onHover={preloadRoute}` está de fato ligado via `useRoutePreload()` ao `prefetchRoute` (infra do onMouseEnter funciona), mas o mapa de origem continua manual e incompleto
