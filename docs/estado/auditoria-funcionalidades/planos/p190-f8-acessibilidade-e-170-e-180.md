# Plano de 190 etapas (front-end e contratos) — F8 · Acessibilidade (E-170 → E-180)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 5                  | 6        | 0          | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-171. E-171 · Nome acessível obrigatório em botão de ícone

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:455` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 26 botões size="icon" ainda sem aria-label (confirmado)
  - IconButton com aria-label obrigatório no tipo nunca foi criado; eslint.config.js não tem regra jsx-a11y/no-restricted-syntax para size="icon" sem rótulo
  - existe um teste vitest (icon-button-a11y.test.ts) que faria esse papel de gate, mas não foi possível confirmar nesta sessão se ele está passando/rodando no CI (ambiente de install quebrado) — lacuna adicional não citada no achado original
- **Evidência no HEAD:**
  - src/components/ui/page-header.tsx:31-33 — Button size="icon" agora tem aria-label="Voltar" (exemplo citado no achado já corrigido)
  - src/components/notifications/NotificationBell.tsx:30 — aria-label="Notificações" presente
  - src/components/ui/file-upload.tsx:85 — aria-label="Remover arquivo" presente

### E-172. E-172 · Rótulo associado em todos os campos

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:457` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 4 <Input> residuais sem id/aria-label (DataImporter.tsx x2, ui/sidebar.tsx, OcupacaoToolbar.tsx) — confirmado
  - regra de lint jsx-a11y/label-has-associated-control nunca foi adicionada ao eslint.config.js — confirmado
- **Evidência no HEAD:**
  - src/components/ondas/NovoOndaDialog.tsx:112-115 — <Label htmlFor="codigo"> + <Input id="codigo"> (exemplo citado já corrigido)
  - src/components/governanca/CustodiaTab.tsx:73 — DialogContent aria-describedby={undefined} (exemplo citado corrigido)
  - src/features/picking/pages/PickingPage.tsx:148-154 — <label htmlFor="validar-produto-scan"> + <Input id="validar-produto-scan"> (o campo de scan citado no achado já tem rótulo)

### E-173. E-173 · Skip-link e landmarks

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:459` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - o skip-link 'Pular para navegação' (#main-nav) só funciona em viewports >= lg; abaixo disso o <aside> que contém o nav com id="main-nav" está com display:none (hidden lg:flex em AppLayout.tsx:122), tornando o alvo infocável — não é um link morto universal como o achado original afirmou, mas é quebrado em mobile
  - SkipLinks não é literalmente o primeiro nó do JSX (GlobalLoadingBar vem antes), mas isso não tem efeito funcional hoje porque GlobalLoadingBar não renderiza nada focável — gap cosmético, não funcional
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:7,76 — importa e renderiza <SkipLinks /> logo após abrir o wrapper (não é literalmente o primeiro elemento: GlobalLoadingBar vem antes, linha 75)
  - src/components/layout/AppLayout.tsx:97-99 — <main id="main-content" tabIndex={-1} aria-label="Conteúdo principal">
  - src/components/a11y/SkipLinks.tsx:19-22 — defaultLinks aponta para #main-content e #main-nav

### E-175. E-175 · Tabelas semânticas

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:463` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - TableCaption (sr-only descrevendo a tabela) nunca foi usado em nenhuma tela — só o scope="col" padrão foi aplicado, confirmado
- **Evidência no HEAD:**
  - src/components/ui/table.tsx:59 — TableHead agora tem scope = "col" como default aplicado na linha 62
  - src/components/wms/PackingSlip.tsx:86,89,92,95,98 — <th scope="col"> em todas as colunas do <table> cru de impressão
  - git log: commit 205a6d5 "fix: cabecalhos de tabela com scope e heatmap semantico (E-175) (#242)"

### E-179. E-179 · Mobile operacional: alvo de toque, viewport e componentes mortos

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:471` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - BottomNav continua morto (nenhum import/uso como JSX em todo src/)
  - SwipeableListItem (o componente, não o arquivo) continua morto — só PullToRefreshIndicator, outro export do mesmo arquivo, foi de fato ligado em TriagemPage.tsx
- **Evidência no HEAD:**
  - src/components/SearchInput.tsx:77, search/AdvancedSearch.tsx:75, data/BulkActionsBar.tsx:82 — botões de 24-28px ganharam after:absolute after:-inset-2.5/-inset-2 (área de toque expandida sem mudar o visual)
  - src/features/picking/pages/PickingPage.tsx:160-161,179-180 — botões de ícone agora h-11 w-11 (44px)
  - grep em src/: h-screen/min-h-screen = 0 ocorrências; dvh aparece 27 vezes; src/hooks/use-mobile.ts:7 usa max-width: 767px (antes 768px)

### E-180. E-180 · Teste automatizado de acessibilidade com cobertura real

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:473` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - nenhum workflow do GitHub Actions executa a11y-private.spec.ts ou a11y-smoke.spec.ts — confirmado, o teste existe mas não está em nenhum CI
  - a11y-smoke.spec.ts continua cobrindo só rotas públicas
- **Evidência no HEAD:**
  - tests/e2e/a11y-private.spec.ts:43-60 — PRIVATE_ROUTES com 16 rotas autenticadas (inclui /estoque, /picking, /recebimento, /produtos, /relatorios; NÃO inclui /triagem, /romaneios, /admin/usuarios pedidos no texto — usa /admin/configuracoes em vez disso), usa o fixture authenticatedPage e falha em violação critical/serious (linhas 183-198)
  - tests/e2e/a11y-smoke.spec.ts:21 — PUBLIC_ROUTES ainda é só ["/", "/auth", "/auth/login"] (o /auth/login voltou a ser auditado, mas o arquivo continua cobrindo só rotas públicas)
  - git log: commit a16a1e2 "fix(a11y): gate axe nas rotas privadas e corrige nomes acessíveis (#274)" criou a11y-private.spec.ts; mensagem do commit diz "Verificado: ... o sweep local em build de produção passa 15/16" — ou seja, só roda local, não em CI
