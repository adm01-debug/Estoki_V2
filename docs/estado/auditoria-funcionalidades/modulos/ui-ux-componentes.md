# UI/UX e componentes

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 46            | 26       | 17                | 1                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Animações Spring @react-spring/web ^9.7.0

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:124` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dependência declarada mas sem nenhum import em src/ — continua código morto
  - Versão real ainda diverge da documentada
- **Evidência no HEAD:**
  - package.json:107 "@react-spring/web": "^10.0.3" (ainda diverge da versão ^9.7.0 do doc)
  - grep -rln '@react-spring/web' src/ -> vazio (0 arquivos)
  - git log --all -S '@react-spring/web' -- src/ -> nenhum commit introduziu import em src/

### M2. Arquivo de configuração tailwind.config.ts

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:1083` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - O artefato tailwind.config.ts citado por documentação legada não existe mais; a função equivalente foi preservada em src/index.css (@theme), então não houve perda de funcionalidade, só do arquivo específico
- **Evidência no HEAD:**
  - `ls tailwind.config.ts` falha: arquivo não existe mais no HEAD
  - `git log --oneline -- tailwind.config.ts` mostra o último commit que o tocou como 16c31ba, que migrou o projeto para Tailwind 4 (package.json:217 "tailwindcss": "^4.3.5")
  - src/index.css:1 @import "tailwindcss"; :30 @theme { ... } e :95-129/:574-594 @keyframes — a configuração (tokens, keyframes, animation) foi movida para dentro do CSS, modelo CSS-first do Tailwind v4

### M3. Biblioteca next-themes (temas)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:806` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Dependência next-themes como tal não existe (mas a funcionalidade de tema claro/escuro existe por implementação própria, então o gap é só o nome da lib citada no doc)
- **Evidência no HEAD:**
  - grep 'next-themes' em package.json: sem resultado; nenhum import de 'next-themes' em src/
  - Tema continua via implementação própria: src/contexts/ThemeContext.tsx (ThemeProvider com localStorage) ainda em uso por src/components/common/AppProviders.tsx

### M4. Modal LGPD

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:125` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum componente de consentimento/LGPD existe em src
- **Evidência no HEAD:**
  - grep -rliE 'lgpd\|cookieconsent\|consentmodal\|consent' em src (todo o diretório, não só .tsx) no HEAD atual não retorna nenhum arquivo

### M5. Métrica: 273+ stories Storybook

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:170` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Zero stories no repo, contra as 273+ declaradas no doc histórico
  - Config do Storybook inexistente; dependências em majors incompatíveis
- **Evidência no HEAD:**
  - find . -iname '*.stories.tsx' (fora node_modules) continua retornando 0 resultados no HEAD atual
  - .storybook/ continua inexistente
  - package.json:186-187 @storybook/addon-essentials ^8.6.14 e @storybook/react ^10.6.0 continuam em majors incompatíveis; :202 chromatic ^18.2.0 sem stories para publicar

### M6. Portal do titular LGPD

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:143,152` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem rota/página de portal do titular
  - Sem edges data-export/data-erase dedicadas ao titular; export-data é genérico, não filtra pelo solicitante
  - Sem tabela/migration para registrar pedidos (acesso, exportação, exclusão) nem rotina de anonimização
- **Evidência no HEAD:**
  - grep -rli 'lgpd' em src e supabase/functions: nenhum resultado; só aparece em docs (docs/qa/03-ACHADOS.md, docs/SOC2_GAP_ANALYSIS.md, docs/PLANO_MELHORIAS_2026.md)
  - grep -rli 'titular' em src/migrations/functions: nenhum resultado
  - supabase/functions/export-data/index.ts:13-22,25-30 continua sendo exportador genérico de qualquer tabela da ALLOWED_TABLES (produtos, lotes, posicoes_estoque etc.), sem filtro por titular/usuário, e sem a edge data-erase

### M7. Radix Toast

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:81` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - @radix-ui/react-toast permanece como dependência morta em package.json:102
- **Evidência no HEAD:**
  - git log --follow -- src/components/ui/toast.tsx mostra remoção em c81721e 'refactor: uma unica regiao de toast via sonner (E-177) (#244)'
  - git show c81721e --stat: deleted src/components/ui/toast.tsx (122 linhas) e src/components/ui/toaster.tsx (31 linhas); AppProviders.tsx perde o <Toaster/> do Radix
  - grep -rln '@radix-ui/react-toast' src supabase → nenhum resultado: a dependência ainda está em package.json:102 ("@radix-ui/react-toast": "^1.3.1") mas não é mais importada por nenhum arquivo

### M8. Sem barrel index.ts em src/pages

- **Fonte:** `docs/estado/EVIDENCIAS.md:292-293` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **Evidência no HEAD:**
  - find src/pages -maxdepth 1 -name 'index.ts' no HEAD atual: nenhum resultado — a afirmação de ausência continua correta

### M9. Stories Storybook (LoadingSpinner, SearchCommand, SelectField, StatCard, TextareaField, UserMenu)

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:124,132,136,146` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma story criada para nenhum dos componentes citados
  - SearchCommand citado no doc nunca existiu no código
- **Evidência no HEAD:**
  - git ls-files \| grep -iE 'stories\|storybook' no HEAD atual: vazio — nenhum arquivo _.stories._ no repo
  - SearchCommand continua inexistente em src (grep vazio)
  - vitest.config.ts:20 continua limitando cobertura a src/services/**, src/features/**/services/** e src/lib/**, fora componentes

### M10. Storybook: script npm run storybook e stories de ErrorBoundary e FormField

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:124,132,194-198` · **Declarado:** concluido/planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma story criada
  - Sem diretório .storybook/
  - Dependências em majors incompatíveis não resolvidas
  - Storybook/Chromatic continuam sem integração em .github/workflows (não reverificado neste item, mas nenhuma config local existe para isso rodar)
- **Evidência no HEAD:**
  - package.json:26-27 ainda declara "storybook": "storybook dev -p 6006" e "build-storybook": "storybook build"
  - package.json:186-187 ainda declara @storybook/addon-essentials ^8.6.14 e @storybook/react ^10.6.0 (majors divergentes)
  - `ls .storybook` → No such file or directory (ainda sem config)

### M11. Teste Navigation Tour

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:96` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Componente src/components/navigation/Tour.tsx continua inexistente
  - Nenhum teste para qualquer variante de Tour/OnboardingTour
- **Evidência no HEAD:**
  - Busquei Tour.tsx/Tour.test.tsx em src/components/navigation/ e em todo src: find -iname 'Tour.*' não retorna nenhum componente ou teste chamado Tour
  - Agora existem DUAS implementações distintas de OnboardingTour (não 'Tour'): src/components/onboarding/OnboardingTour.tsx (já existia) e src/components/common/OnboardingTour.tsx (nova, usada em src/components/layout/AppLayout.tsx), com props e lógica diferentes — nenhuma das duas tem arquivo .test.tsx (find -iname '_OnboardingTour_' só lista os 2 .tsx)

### M12. Teste UI stat-card

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:109` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo stat-card.test.tsx continua ausente
- **Evidência no HEAD:**
  - src/components/ui/stat-card.tsx existe (find)
  - find -iname 'stat-card*.test._' e grep por 'stat-card\|StatCard' em arquivos *.test.*/_.spec.* de src e tests: zero resultados

### M13. Testes Display (AvatarGroup, Blockquote, Clock, CodeBlock, CompanyCard, Counter)

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:78-79` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste criado para os 6 componentes de display
- **Evidência no HEAD:**
  - src/components/display/**tests** continua inexistente no HEAD atual
  - find/grep por _.test._/_.spec._ de AvatarGroup, Blockquote, Clock, CodeBlock, CompanyCard, Counter em src e tests: nenhum resultado para nenhum dos 6

### M14. Testes Forms: SwitchCard, TextareaCounter, WeekPicker, YearPicker

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:104-105` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste criado para os 4 componentes
- **Evidência no HEAD:**
  - src/components/forms/SwitchCard.tsx, TextareaCounter.tsx, WeekPicker.tsx, YearPicker.tsx continuam existindo (ls confirmado)
  - find por SwitchCard.test._, TextareaCounter.test._, WeekPicker.test._, YearPicker.test._ em src e tests: nenhum resultado para nenhum dos 4
  - src/components/forms/**tests** só contém RichTextEditor.test.tsx e field-labels.dom.test.tsx, nenhum dos 4 nem MonthPicker/RadioGroup/Rating citados na mesma lacuna antiga

### M15. Testes Kanban: KanbanCard, KanbanColumn

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:88` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum teste criado para KanbanCard nem KanbanColumn
- **Evidência no HEAD:**
  - src/components/kanban/KanbanCard.tsx e KanbanColumn.tsx existem; diretório sem **tests** (ls src/components/kanban confirmado — contém só KanbanCard.tsx, KanbanColumn.tsx, LoteCard.tsx, LoteDetailDialog.tsx, constants.ts, types.ts, useKanbanData.ts)
  - grep -rlE 'KanbanCard\|KanbanColumn' em arquivos _.test._/_.spec._ de src e tests: nenhum resultado

### M16. Testes UI status-badge, tabs-custom, tooltip-icon

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:109` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum .test.tsx para status-badge, tabs-custom nem tooltip-icon
- **Evidência no HEAD:**
  - Componentes continuam existindo: src/components/ui/status-badge.tsx, tabs-custom.tsx, tooltip-icon.tsx (find)
  - grep -rlE 'status-badge\|StatusBadge\|tabs-custom\|TabsCustom\|tooltip-icon\|TooltipIcon' em _.test._/_.spec._ de src/tests: zero resultados — nenhum teste criado para os três

### M17. Testes withLoading.test.tsx e withErrorHandler.test.tsx

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:53-54` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Os 5 testes de HOC declarados no doc (withLoading, withErrorHandler, withAuth, withAnalytics, index.test.ts) continuam todos ausentes
- **Evidência no HEAD:**
  - src/hoc/ ainda só tem index.ts, withAnalytics.tsx, withAuth.tsx, withErrorHandler.tsx, withLoading.tsx (ls) — sem pasta **tests** (ls src/hoc/**tests** falha)
  - find src -iname 'withAuth*' -o -iname 'withAnalytics*' confirma que só existem os .tsx, sem .test
  - grep por 'src/hoc'/'@/hoc'/import relativo de withLoading/withErrorHandler em arquivos _.test._/_.spec._: zero resultados

### M18. Atomic Design (Atoms/Molecules/Organisms)

- **Fonte:** `.lovable/plan.md:16,41` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Camada atoms inexistente
  - molecules/organisms somam 5 arquivos contra dezenas de pastas por domínio — 'strictly followed' (.lovable/plan.md:41) continua falso
- **Evidência no HEAD:**
  - src/components/atoms não existe (ls falha) no HEAD atual
  - src/components/molecules/navigation: só PersistentStepper.tsx e BackButton.tsx
  - src/components/organisms/layout: só Header.tsx, MobileNavigation.tsx, Sidebar.tsx

### M19. Biblioteca @tiptap/extension-placeholder

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:805` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Pacote documentado (@tiptap/extension-placeholder) continua inexistente; é @tiptap/extensions quem fornece Placeholder
  - RichTextEditor (ambos) continuam sem consumidor em tela/rota — só exercitados em src/components/forms/**tests**/RichTextEditor.test.tsx
- **Evidência no HEAD:**
  - package.json:112-116 mostra @tiptap/core, @tiptap/extensions, @tiptap/pm, @tiptap/react, @tiptap/starter-kit todos em 3.31.3; não existe @tiptap/extension-placeholder como pacote separado (o nome documentado não existe; Placeholder vem de @tiptap/extensions)
  - src/components/ui/editor/RichTextEditor.tsx:1-20 importa Placeholder de @tiptap/extensions (confirmado no arquivo atual)
  - grep -rn RichTextEditor src (excluindo **tests**) só retorna src/components/forms/index.ts:34 (reexport) e as próprias definições dos dois RichTextEditor — nenhuma página/rota em src/pages ou src/features importa RichTextEditor

### M20. Biblioteca embla-carousel-react (carousel)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:802` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Componente Carousel continua código morto, sem nenhuma tela ou feature consumindo
- **Evidência no HEAD:**
  - package.json:129 "embla-carousel-react": "^8.6.0"
  - src/components/ui/carousel.tsx é o único arquivo que usa embla-carousel-react
  - grep -rln Carousel src --include=_.tsx --include=_.ts excluindo ui/carousel.tsx retornou vazio: 0 consumidores

### M21. Biblioteca input-otp (OTP input)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:809` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - InputOTP continua sem nenhuma tela que o use
- **Evidência no HEAD:**
  - package.json:136 ainda declara "input-otp": "^1.5.0" (doc diz ^1.4.2)
  - src/components/ui/input-otp.tsx:2 ainda importa de 'input-otp'
  - grep -rlE "ui/input-otp['\"]" src, excluindo o próprio wrapper: 0 resultados — ainda código morto

### M22. Biblioteca react-resizable-panels

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:810` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Componente resizable.tsx continua sem nenhuma tela que o use
- **Evidência no HEAD:**
  - package.json:161 ainda declara "react-resizable-panels": "^2.1.9"
  - src/components/ui/resizable.tsx:2 ainda importa de 'react-resizable-panels'
  - grep de 'ui/resizable' e 'react-resizable-panels' em src fora de components/ui: 0 resultados — continua código morto

### M23. Biblioteca vaul (drawer/sheet)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:807` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Drawer continua sem nenhuma tela que o use
- **Evidência no HEAD:**
  - package.json:168 ainda declara "vaul": "^1.1.2" (doc diz ^0.9.9)
  - src/components/ui/drawer.tsx:2 ainda importa Drawer de 'vaul'
  - grep de 'ui/drawer' e 'from "vaul"' fora de components/ui: 0 resultados — continua código morto

### M24. Bibliotecas @tiptap/react e @tiptap/starter-kit (rich text editor)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:803-804` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Editor rico continua fora da UI (sem consumidor em pages/features)
  - Versão real (3.31.3) ainda diverge da documentada (^2.1.0)
- **Evidência no HEAD:**
  - package.json:115-116 "@tiptap/react": "3.31.3" e "@tiptap/starter-kit": "3.31.3" (ainda não ^2.1.0 como a doc histórica afirma)
  - src/components/forms/index.ts:34 reexporta RichTextEditor
  - grep -rln RichTextEditor src/pages src/features retornou vazio — nenhuma tela monta o editor

### M25. Command Palette CMD+K consolidada

- **Fonte:** `.lovable/plan.md:20` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - 'Ações de sistema' continuam sendo apenas navegação para rotas, mesma limitação antiga
- **Evidência no HEAD:**
  - src/components/common/GlobalSearch.tsx:29 if (e.key === "k" && (e.metaKey \|\| e.ctrlKey))
  - src/components/common/GlobalSearch.tsx:8 lazy import de GlobalSearchDialog
  - src/components/common/GlobalSearchDialog.tsx: busca no banco em produtos/lotes/posicoes_estoque, todas com .limit(3)

### M26. Component Library Base Radix UI (shadcn/ui)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:57` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - components.json aponta para tailwind.config.ts, que não existe mais desde o commit 16c31ba (25/11/2026) — regressão introduzida pela migração do Tailwind v4, ainda não corrigida em components.json no HEAD
  - 5 componentes base do radix/shadcn (input-otp, resizable, drawer, aspect-ratio, context-menu) continuam sem uso real em src/ — lacuna antiga, inalterada
- **Evidência no HEAD:**
  - src/components/ui/ continua com os componentes Radix em uso (dialog, avatar, checkbox, alert-dialog, accordion etc. todos com múltiplos importadores)
  - components.json:7 ainda declara "config": "tailwind.config.ts", mas esse arquivo NÃO existe mais no HEAD (removido no commit 16c31ba 'migra tailwind 3.4.17 para 4.3.5 via codemod oficial #298') — `find . -maxdepth 1 -iname tailwind.config*` não retorna nada; a config agora é CSS-first em src/index.css (@theme, @import "tailwindcss")
  - input-otp, resizable, drawer, aspect-ratio, context-menu continuam sem importador em src/ (grep -rl não retornou nada), mesma lacuna antiga

### M27. Engine de haptics

- **Fonte:** `.lovable/plan.md:25,40` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem @capacitor/haptics (não funciona via Web Vibration API em todo contexto nativo)
  - Picking, expedição e trocas continuam sem uso de haptics
  - useVibration.ts e useAppLayoutState.ts continuam fora da engine única em haptics.ts
- **Evidência no HEAD:**
  - src/utils/haptics.ts:9-40 ainda só usa Web Vibration API; package.json:71-73 só @capacitor/core, android, ios (sem @capacitor/haptics)
  - grep -l 'haptics.(light\|medium\|success\|error)' agora retorna 15 arquivos, incluindo src/features/inventory/pages/EstoquePage.tsx (estoque passou a ter haptics, o que não acontecia na auditoria antiga)
  - src/hooks/useVibration.ts:6,10-12 e src/hooks/useAppLayoutState.ts:30 continuam chamando navigator.vibrate() direto, por fora de src/utils/haptics.ts — engine ainda não unificada

### M28. ErrorBoundary na camada de UI e erro de leitura via toast

- **Fonte:** `docs/ARCHITECTURE.md:14,57,97` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Erros de leitura (useQuery) ainda não têm handler global (sem QueryCache onError nem throwOnError)
- **Evidência no HEAD:**
  - src/lib/mutationCache.ts:6-13 agora cria MutationCache global com onError que dispara toast.error para qualquer mutação sem onError próprio, plugado em src/components/common/AppProviders.tsx:4,28 (queryClient new QueryClient({ mutationCache, ... }))
  - Mas não há QueryCache(...) em lugar nenhum do repo (grep sem resultado) nem throwOnError nas defaultOptions.queries de AppProviders.tsx:29-37 — erro de leitura (useQuery sem onError) ainda não vira toast nem aciona ErrorBoundary
  - src/lib/queryClient.ts continua sem nenhum importador fora de teste (src/lib/**tests**/cache-unico.test.ts) — ainda código morto

### M29. Identidade visual 'ESTOKI WAREHOUSE PROMO BRINDES'

- **Fonte:** `.lovable/plan.md:30` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - public/manifest.json continua com nome 'ESTOKI WMS', diferente de 'ESTOKI WAREHOUSE PROMO BRINDES' do index.html
  - Telas de auth misturam 'PROMO BRINDES' (header) com 'ESTOKI WAREHOUSE' (rodapé) na mesma página
- **Evidência no HEAD:**
  - index.html:8-9 ainda 'ESTOKI WAREHOUSE PROMO BRINDES'; public/manifest.json:2-3 ainda 'ESTOKI WMS - Sistema de Gestão de Estoque'/'ESTOKI' — descompasso continua
  - src/components/auth/BrandingContent.tsx:35, src/pages/auth/Login.tsx:96, src/pages/Auth.tsx:141 ainda 'PROMO BRINDES'; src/components/organisms/layout/Header.tsx:88 'Promo Brindes'; src/components/common/ShortcutsHUD.tsx:115 'PROMO BRINDES INTELLIGENCE'; src/components/common/OnboardingTour.tsx:18 'Bem-vindo ao PROMO BRINDES!'
  - vite.config.ts agora usa manifest:false no VitePWA (deixou de declarar nome próprio divergente), mas isso só removeu uma terceira fonte — a divergência entre index.html e public/manifest.json persiste

### M30. Listas de alta densidade com content-visibility e lazy-loading

- **Fonte:** `.lovable/plan.md:31` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Picking e expedição continuam sem content-visibility ou virtualização
  - Apenas 4 imagens lazy no app todo
- **Evidência no HEAD:**
  - src/index.css:172-174 .content-visibility-auto e :359-362 .content-auto continuam definidos
  - Uso de content-visibility-auto continua restrito a 3 telas: src/features/quality/components/triagem-page/TriagemListItem.tsx, src/features/receiving/pages/RecebimentoPage.tsx, src/features/dashboard/pages/DashboardPage.tsx
  - Lista de estoque usa virtualização (agora em src/features/inventory/components/estoque-page/EstoqueVirtualList.tsx, com useVirtualizer — arquivo mudou de pasta mas continua existindo e não usa content-visibility)

### M31. Radix Aspect Ratio ^1.1.7

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:60` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Wrapper Radix AspectRatio continua sem importador fora do próprio arquivo
- **Evidência no HEAD:**
  - package.json:81 ainda declara "@radix-ui/react-aspect-ratio": "^1.2.0" (doc diz ^1.1.7)
  - src/components/ui/aspect-ratio.tsx:1 ainda importa AspectRatioPrimitive
  - grep de 'ui/aspect-ratio' e 'react-aspect-ratio' fora de components/ui: 0 resultados — wrapper Radix continua código morto

### M32. Radix Context Menu ^2.2.15

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:64` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Wrapper Radix ContextMenu continua sem importador fora do próprio arquivo
- **Evidência no HEAD:**
  - package.json:85 ainda declara "@radix-ui/react-context-menu": "^2.4.1" (doc diz ^2.2.15)
  - src/components/ui/context-menu.tsx:2 ainda importa ContextMenuPrimitive
  - grep de 'ui/context-menu' e 'react-context-menu' fora de components/ui: 0 resultados — wrapper Radix continua código morto

### M33. Radix Hover Card

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:67` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Wrapper continua código morto, sem nenhum componente ou tela que o use
- **Evidência no HEAD:**
  - package.json:88 ainda declara "@radix-ui/react-hover-card": "^1.2.1" (mesma linha e versão do achado antigo)
  - src/components/ui/hover-card.tsx existe (1239 bytes) e ainda importa HoverCardPrimitive de @radix-ui/react-hover-card
  - grep -rliE "hover-card" em src (fora do próprio arquivo ui/hover-card.tsx) — 0 resultados: wrapper continua sem nenhum importador

### M34. Radix Menubar

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:69` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Wrapper continua código morto
- **Evidência no HEAD:**
  - package.json:90 ainda declara "@radix-ui/react-menubar": "^1.2.1"
  - src/components/ui/menubar.tsx existe (8128 bytes) e ainda importa MenubarPrimitive
  - grep -rliE "menubar" em src (fora do próprio wrapper) — 0 resultados

### M35. Radix Navigation Menu

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:70` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Wrapper continua código morto
- **Evidência no HEAD:**
  - package.json:91 ainda declara "@radix-ui/react-navigation-menu": "^1.4.1"
  - src/components/ui/navigation-menu.tsx existe (5011 bytes) e ainda importa NavigationMenuPrimitive
  - grep -rliE "navigation-menu" em src (fora do próprio wrapper) — 0 resultados

### M36. Radix Toggle Group ^1.1.10

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:83` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Wrapper toggle-group.tsx continua sem nenhum consumidor em tela
  - Versão documentada continua desatualizada
- **Evidência no HEAD:**
  - package.json:104 "@radix-ui/react-toggle-group": "^1.2.1" (ainda acima da versão documentada ^1.1.10)
  - src/components/ui/toggle-group.tsx:2 importa @radix-ui/react-toggle-group
  - grep -rn 'toggle-group\|ToggleGroup' em src excluindo o próprio wrapper: 0 resultados

### M37. Radix Toggle ^1.1.9

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:82` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Toggle continua sem chegar a nenhuma tela real (só via editor morto)
  - Versão documentada continua desatualizada
- **Evidência no HEAD:**
  - package.json:103 "@radix-ui/react-toggle": "^1.2.1" (ainda acima da documentada ^1.1.9)
  - src/components/ui/toggle.tsx:2 importa @radix-ui/react-toggle
  - Único consumidor real de Toggle fora do wrapper é src/components/ui/editor/RichTextEditor.tsx (grep); esse editor só é importado por src/components/forms/**tests**/RichTextEditor.test.tsx, sem consumidor em tela

### M38. Roteamento: BrowserRouter com flags v7, lazy+Suspense, RouteErrorBoundary, AppLayout

- **Fonte:** `docs/agentes/mapa-repo.md:41-43` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Doc cita flags v7_* que não existem no código; divergência de documentação não corrigida
- **Evidência no HEAD:**
  - src/App.tsx:2 importa BrowserRouter; src/App.tsx:22 abre <BrowserRouter> sem a prop future (confirmado lendo o arquivo atual)
  - grep -rn 'v7_' src: nenhum resultado — as flags v7_startTransition/v7_relativeSplatPath citadas em docs/agentes/mapa-repo.md:41 continuam inexistentes
  - package.json:162 usa react-router-dom ^7.18.5 (v7 nativo, onde essas flags de transição já não se aplicam)

### M39. Stack frontend React 18 + TS 5 strict + Vite 5 + shadcn/ui + TanStack Query

- **Fonte:** `README.md:31 \| README_PT.md:31` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Divergência Vite 5 (doc) vs Vite 6 (package.json) não corrigida em README.md, README_PT.md nem AGENTS.md
- **Evidência no HEAD:**
  - package.json:220 ainda declara "vite": "^6.4.6", enquanto README.md:31, README_PT.md:31 e AGENTS.md:116 continuam afirmando 'Vite 5'
  - package.json tem react ^18.3.1 e typescript ^5.8.3 com strict true em tsconfig.app.json (consistente com a doc)
  - README.md:123/README_PT.md:123 inclusive reconhecem internamente que 'Vitest 5 exige uma API ausente no Vite 5' — confirma a divergência de versão ainda presente

### M40. Testes Navigation: ContextMenu, Navbar, Spotlight, Stepper, Steps, Wizard

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:96` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Faltam testes de ContextMenu.tsx, Navbar.tsx, Spotlight.tsx, Steps.tsx e Wizard.tsx (5 dos 6 componentes do item original)
- **Evidência no HEAD:**
  - src/components/navigation/**tests**/Stepper.keyboard.test.tsx existe (criado no commit 3c6fb78, PR #247 'feat(a11y): teclado, foco visivel e atalhos (E-176)') e testa src/components/navigation/Stepper.tsx
  - find/grep em src e tests por ContextMenu.test, Navbar.test, Spotlight.test, Steps.test, Wizard.test: zero resultados — continuam sem teste

### M41. Testes de componentes Display (Highlight, Kbd, Stat, StatCard, Timeline, UserCard), DnD (DragHandle, Draggable, Droppable, KanbanBoard, Sortable) e Forms (MonthPicker, RadioGroup, Rating)

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:79-104` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - 13 dos 14 componentes continuam sem teste próprio; o teste de KanbanBoard existente é de um componente homônimo em outra pasta (ui/kanban/), não do dnd/KanbanBoard.tsx citado
- **Evidência no HEAD:**
  - src/components/display/**tests** e src/components/dnd/**tests** continuam inexistentes
  - Highlight, Kbd, Stat, StatCard, Timeline, UserCard, DragHandle, Draggable, Droppable, Sortable, MonthPicker, RadioGroup, Rating: find por _.test._/_.spec._ não retornou nenhum arquivo para nenhum dos 13
  - Existe src/components/ui/kanban/**tests**/KanbanBoard.test.tsx, mas ele testa `../KanbanBoard` relativo a src/components/ui/kanban/KanbanBoard.tsx — um componente kanban diferente do src/components/dnd/KanbanBoard.tsx citado neste item (confirmado lendo o import no topo do teste); não cobre o componente do item

### M42. src/components/ com Button.tsx e DataTable.tsx

- **Fonte:** `docs/ARCHITECTURE.md:181` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nomenclatura da doc (Button.tsx, DataTable.tsx) não bate com o código real
  - src/components/data/DataTable.tsx continua sem nenhum importador (código morto)
- **Evidência no HEAD:**
  - src/components/ui/button.tsx existe (minúsculo, padrão shadcn); não há Button.tsx com maiúscula em src
  - src/components/data/DataTable.tsx ainda existe (ls confirmado, 4720 bytes, modificado 28/11)
  - src/components/data/index.ts não existe mais (nem existia barrel reexportando DataTable)

### M43. src/pages com 108 arquivos (53 .tsx raiz + 25 subpastas)

- **Fonte:** `docs/agentes/mapa-repo.md:24` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Números em docs/agentes/mapa-repo.md:24 continuam desatualizados frente ao código (agora ainda mais divergentes, pois o total caiu de 110 para 93)
- **Evidência no HEAD:**
  - find src/pages -type f \| wc -l no HEAD atual = 93 (não 108, como diz docs/agentes/mapa-repo.md:24)
  - ls src/pages/*.tsx \| wc -l = 44 (não 53)
  - ls -d src/pages/*/ \| wc -l = 14 (não 25) — números caíram bastante, provavelmente por remoções de páginas órfãs (ver idx 1040), mas a doc não foi atualizada

### M44. Interface 'certified Elite WMS' (10/10 atingido)

- **Fonte:** `.lovable/plan.md:7,35` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Nenhum critério mensurável ou evidência externa de certificação; depende de avaliação subjetiva, não verificável estaticamente
- **Evidência no HEAD:**
  - .lovable/plan.md:1,7,35 continua com 'ACHIEVED' e 'certified Elite WMS interface', sem métrica, teste ou auditoria de UX associada no repo
  - src/features/shipping/pages/ShippingPage.tsx:155 ainda tem comentário '10/10 Excellence' como autoafirmação no código
  - Subitens do próprio plano (Atomic Design idx 1030, haptics idx 1031, marca idx 1033) continuam parciais, então a base do '10/10' não mudou
