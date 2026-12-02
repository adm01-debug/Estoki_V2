# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — acessibilidade-mobile

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 2                  | 4        | 7          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F153. F153 - Campos de formulário sem nome acessível (Label sem htmlFor + Input sem id)

- **Fonte:** `docs/qa/03-ACHADOS.md:1493` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 20 <Label> sem htmlFor e 98 <Input> sem id continuam no HEAD apesar do PR #246 — cobertura não foi completa ou houve regressão com código novo depois do PR
- **Evidência no HEAD:**
  - src/components/configuracoes/EstoqueConfigCard.tsx:33-41 — exemplo citado no achado JÁ TEM htmlFor/id (`<Label htmlFor="nivel-minimo-geral">` + `<Input id="nivel-minimo-geral">`)
  - git log mostra commit be7378b 'fix(a11y): rotulo associado em todos os campos (E-172) (#246)' tocando este arquivo
  - Varredura atual em src/**/*.tsx: 174 <Label> no total, 20 ainda sem htmlFor; 206 <Input>, 98 ainda sem id (ex.: src/components/produtos/BulkImportDialog.tsx:102, src/components/romaneios/NovoRomaneioDialog.tsx:149, src/components/configuracoes/AlertasConfigCard.tsx:82)

### F155. F155 - text-muted-foreground falha WCAG AA no tema escuro

- **Fonte:** `docs/qa/03-ACHADOS.md:1536` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Token --muted-foreground do tema escuro continua ~4.0-4.4:1, abaixo de 4.5:1 AA (src/index.css:465)
  - Nenhuma rota autenticada (onde o token mais aparece) é cobertas pelo smoke de a11y
- **Evidência no HEAD:**
  - src/index.css:465 — `.dark { --muted-foreground: 220 10% 50%; }` — valor idêntico ao citado no achado (não mudou)
  - src/index.css:451 — `--card: 220 25% 8%` idêntico; src/index.css:464 — `--muted: 220 25% 12%` idêntico
  - tests/e2e/a11y-smoke.spec.ts:19 — PUBLIC_ROUTES agora inclui `/auth/login` (reinserido por outro fix, E-170, não relacionado ao muted-foreground), mas `/auth/forgot-password` continua fora e nenhuma rota autenticada é testada

### F156. F156 - Cores hardcoded fora do token semântico (falhas de contraste e dark mode)

- **Fonte:** `docs/qa/03-ACHADOS.md:1555` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum gate de lint/CI contra cor Tailwind crua foi adicionado
  - QualityStatus.tsx:17 e padrão geral de badges sem variante dark continuam
- **Evidência no HEAD:**
  - grep atual por cores Tailwind cruas em src/**/*.{ts,tsx}: 1543 ocorrências (vs. 1555 citadas — praticamente inalterado)
  - src/components/wms/QualityStatus.tsx:17 — `pending: { ..., color: "bg-yellow-500 text-white" }` idêntico ao citado no achado (contraste 1.92:1)

### F157. F157 - div/Card com onClick sem role/tabIndex/onKeyDown; seleção em massa inacessível por teclado

- **Fonte:** `docs/qa/03-ACHADOS.md:1576` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum role="button"/tabIndex/onKeyDown adicionado em Posicoes.tsx ou nos demais pontos citados
  - Checkbox de seleção em massa em InventarioCiclico.tsx continua readOnly, sem onChange funcional
- **Evidência no HEAD:**
  - src/pages/Posicoes.tsx:352-367 — `<Card onClick={() => setSelectedPosicao(pos)}>` sem role/tabIndex; div do checkbox em :361-367 com onClick próprio, toggleSelection chamado só ali
  - src/pages/InventarioCiclico.tsx:163-177 — checkbox com `readOnly` (não onChange), div pai com `opacity-0 ... group-hover:opacity-100` (invisível fora do hover)
  - grep -rn 'role="button"' src/ ainda retorna só 1 ocorrência em Posicoes.tsx (nenhuma nova adicionada nos pontos citados)

### F158. F158 - Affordances só por hover sem focus-within (remover foto obrigatória, menu kanban, excluir notificação)

- **Fonte:** `docs/qa/03-ACHADOS.md:1597` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum par focus-within:/focus-visible: foi adicionado às 20 classes group-hover:opacity-100 remanescentes
  - Nenhuma classe focus-within:opacity-100 ou focus:opacity-100 existe no repo
- **Evidência no HEAD:**
  - src/features/quality/components/FotosLoteObrigatorias.tsx:211 — `opacity-0 transition-opacity group-hover:opacity-100` idêntico ao citado, sem focus-within
  - grep -rn 'group-hover:opacity-100' --include=*.tsx src/ \| wc -l = 20 (próximo das 22 citadas)
  - grep -rn 'focus-within:opacity-100\|focus:opacity-100' --include=*.tsx src/ = nenhuma ocorrência no repo

### F307. F307 — 122 campos usam placeholder como único rótulo

- **Fonte:** `docs/qa/03-ACHADOS.md:3135` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - CustomersPage.tsx e WarehousesPage.tsx NÃO são mais exemplos válidos do gap (já têm aria-label) — a lacuna real está em outros arquivos como ProdutoFormDialog.tsx, BoxForm.tsx, PortaPaleteForm.tsx, LocationPicker.tsx, GlobalSearchDialog.tsx, Spotlight.tsx, EstoqueToolbar.tsx, DivergenciasFiltros.tsx, ResultadoInspecaoCard.tsx, EndereçamentoAutomatico.tsx
- **Evidência no HEAD:**
  - commit be7378b 'fix(a11y): rotulo associado em todos os campos (E-172) (#246)' — 116 arquivos alterados, inclui `src/components/trocas-page/NovoRegistroDialog.tsx`, `src/components/kpis-page/KPIMetaDialog.tsx`, `src/pages/AjustesEstoque.tsx`, `src/components/governanca/OcorrenciasTab.tsx`, `src/components/governanca/CustodiaTab.tsx`
  - src/components/trocas-page/NovoRegistroDialog.tsx:119-194 — agora tem `<Label htmlFor="pedido">`/`id="pedido"` etc. (9 Labels) para os 8 campos citados no achado
  - src/components/kpis-page/KPIMetaDialog.tsx:60-125 — 6 `<Label htmlFor>` cobrindo os 6 campos citados

### F309. F309 — Alvo de toque abaixo do mínimo (Button icon 40px, overrides 24-32px, .touch-friendly 44px)

- **Fonte:** `docs/qa/03-ACHADOS.md:3167` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Ajustar button.tsx size=icon e .touch-friendly para 48px, e remover overrides h-6 em ações destrutivas, continua tudo pendente
- **Evidência no HEAD:**
  - src/components/ui/button.tsx:24 — `icon: "h-10 w-10"` continua 40×40px
  - src/index.css:346-349 — `@utility touch-friendly { min-height: 44px; min-width: 44px; }` continua 44px, não os 48px exigidos pela skill
  - `grep touch-friendly --include=*.tsx src/ \| wc -l` = 7 (mesmo número do achado)

### F310. F310 — Infraestrutura de acessibilidade pronta e nunca ligada (SkipLinks, FocusTrap etc.)

- **Fonte:** `docs/qa/03-ACHADOS.md:3176` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Segundo skip link ('Pular para navegação', #main-nav) é link morto — nenhum elemento com esse id existe
  - FocusTrap, FocusScope, LiveRegion, Announce e VisuallyHidden continuam sem nenhum uso real fora de a11y/; modal.tsx continua sem role/aria-modal/foco gerenciado
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:7,76 — `import { SkipLinks } from "@/components/a11y/SkipLinks"` e `<SkipLinks />` agora montado como filho do AppLayout
  - src/components/layout/AppLayout.tsx:97-99 — `<main id="main-content" tabIndex={-1} ...>` recebe o foco do skip link
  - git log: commit be8351c 'fix: skip link vira o primeiro foco e move o foco para o conteudo (E-173) (#237)'

### F311. F311 — Gate de acessibilidade cobre poucas rotas, excluía /auth/login por contraste, e não barra PR

- **Fonte:** `docs/qa/03-ACHADOS.md:3185` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - /auth/forgot-password continua fora de PUBLIC_ROUTES mesmo com contraste já corrigido no código
  - Nenhuma rota autenticada entra na suíte de a11y
  - test.skip silencioso pode mascarar rota fora do ar
  - a11y-smoke.spec.ts não corre em nenhum workflow de CI hoje
- **Evidência no HEAD:**
  - tests/e2e/a11y-smoke.spec.ts:21 — PUBLIC_ROUTES = ["/", "/auth", "/auth/login"] (3 rotas; /auth/login voltou após correção de contraste, comentário nas linhas 8-15 cita a E-170)
  - tests/e2e/a11y-smoke.spec.ts:26 (aprox.) — `if (!resp \|\| resp.status() >= 400) test.skip(...)` ainda presente
  - .github/workflows/qa.yml:119 — só roda `tests/e2e/routes-smoke.spec.ts`; a11y-smoke.spec.ts não aparece em nenhum workflow nem em package.json

### F312. F312 — Bottom nav fixa cobre o fim do conteúdo no mobile (main sem padding-bottom)

- **Fonte:** `docs/qa/03-ACHADOS.md:3194` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Correção sugerida (pb no <main> do AppLayout) não foi aplicada
  - Compensação continua resolvida página a página (pb-24/pb-32 avulsos), não no layout
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:97-104 — <main> continua só com `relative z-10 flex-1 overflow-x-hidden transition-all duration-300 ease-in-out focus:outline-hidden` + mainPadding, sem padding-bottom
  - src/components/layout/AppLayout.tsx:65 — mainPadding = `sidebarCollapsed ? "lg:pl-[70px]" : "lg:pl-[280px]"` (só horizontal)
  - src/components/organisms/layout/MobileNavigation.tsx:81 — nav ainda `fixed right-0 bottom-0 left-0 z-40 px-4 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden`, com conteúdo `h-16` (linha 85)

### F413. F413 — Grids de 3 a 8 colunas sem breakpoint responsivo

- **Fonte:** `docs/qa/03-ACHADOS.md:4308` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos locais citados recebeu grid-cols-1 + breakpoint; achado continua com 43 ocorrências (uma a mais)
- **Evidência no HEAD:**
  - grep -rnE 'className="[^"]_\bgrid-cols-[3-9]\b' --include=_.tsx src/ \| grep -vE 'grid-cols-1\|sm:grid-cols\|md:grid-cols\|lg:grid-cols' \| wc -l = 43 (era 42)
  - src/components/produtos/ProdutoFormDialog.tsx:158 — ainda `grid grid-cols-3 gap-3` dentro de diálogo, sem breakpoint
  - src/components/trocas-page/DetalheRegistroDialog.tsx:127 — ainda `grid grid-cols-3 gap-2` (linha mudou de 124→127 mas classe igual)
