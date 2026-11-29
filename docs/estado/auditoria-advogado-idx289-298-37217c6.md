# Auditoria "advogado da implementação" — HEAD 37217c6 (28/11/2026) — idx 289-298 (U-100 a U-109)

Lente adversarial sobre 10 achados de acessibilidade de navegação (U-100 a U-109) marcados pela análise
automática como `parcial`/`nao_implementado`. Cada item foi reaberto no HEAD `37217c6` pedido pela
tarefa, buscando nomes alternativos, `features/` vs `pages/`, hooks e CSS global antes de confirmar.
Critério "implementado" (AGENTS.md): integração ponta a ponta, sem mock/hardcode/TODO.

**Resultado: nenhum dos 10 vereditos foi derrubado** — todos mantidos como propostos pela análise
automática.

## idx 289 — U-100 Foco visível em todo alvo de navegação

**Veredito: não implementado** (mantido)

- `src/components/layout/sidebar/SidebarNavButton.tsx:33-39` — `className` do botão (colapsado e
  expandido) não tem `focus-visible:ring*`.
- `src/components/organisms/layout/MobileNavigation.tsx:94` (botão Hub), `:107` (botão Voltar) e
  `:157-168` (FAB central) — os três `motion.button` também não têm `focus-visible:ring*`.

Lacuna: igual à apontada — falta `focus-visible:ring-2 focus-visible:ring-ring
focus-visible:ring-offset-2` nesses 4 botões.

## idx 290 — U-101 Foco não fica escondido sob o header sticky

**Veredito: não implementado** (mantido)

- `src/components/organisms/layout/Header.tsx:48` — `<header className="sticky top-0 z-50 ...">`.
- `src/components/common/Breadcrumbs.tsx:140` — `motion.nav` com `"sticky top-16 z-30 ..."`; é o
  arquivo real carregado (`src/components/layout/AppLayout.tsx:6` importa de
  `@/components/common/Breadcrumbs`, confirmado também em `src/components/layout/PageHeader.tsx:1`,
  `src/components/templates/BasePageTemplate.tsx:4` e `src/components/layout/header/Header.tsx:5`).
- `grep -rn "scroll-mt\|scroll-margin-top" src/` — nenhuma ocorrência no repo inteiro.

Lacuna: igual à apontada — nenhum `scroll-mt-*`/`scroll-margin-top` em `<main>` nem em containers de
lista; foco em item no topo fica atrás de header (h-16) + breadcrumb sticky.

## idx 291 — U-102 Stepper com semântica de navegação

**Veredito: parcial** (mantido)

- `src/components/navigation/Stepper.tsx:15-20` — já é `<button type="button" ...
  aria-current={i===current?"step":undefined} className="... focus-visible:ring-2
  focus-visible:ring-ring focus-visible:ring-offset-2 ...">` (confirmado também o `focus-visible`
  citado no idx 289, aqui já presente). `git log --follow -- src/components/navigation/Stepper.tsx`
  mostra o commit `3c6fb78` ("feat(a11y): teclado, foco visivel e atalhos (E-176) (#247)") como autor
  da mudança.
- `src/components/navigation/Stepper.tsx:12` — continua `<div className="flex w-full items-center">`
  com `React.Fragment` (linha 14), não `<ol>/<li>`.
- `src/components/common/StepProgress.tsx:36` — ainda `<div key={step.id} className="flex flex-1
  flex-col items-center">`, sem `button`/`aria-current`/`role`.
- `src/components/molecules/navigation/PersistentStepper.tsx:41` — ainda `<div key={step.id}
  className="group flex flex-1 items-center gap-2 ...">`, com `onClick` num `motion.div` (linha 46),
  não `button`, sem `aria-current`/`role`/`tabIndex`.

Lacuna: igual à apontada — `Stepper.tsx` corrigido (botão + `aria-current` + foco visível), mas sem
`<ol>/<li>`; `StepProgress.tsx` e `PersistentStepper.tsx` não receberam o mesmo tratamento.

## idx 292 — U-103 Progresso do fluxo anunciado como texto

**Veredito: não implementado** (mantido)

- `src/components/common/StepProgress.tsx:17-66` — sem `sr-only`, sem `role="progressbar"`/
  `aria-valuenow` na trilha (linhas 20-29: `<div className="absolute top-5 ...">` com `motion.div` de
  largura animada, sem atributos ARIA).
- `src/components/molecules/navigation/PersistentStepper.tsx:19-94` — mesma ausência; nenhum texto
  `sr-only` do tipo "Etapa X de Y".

Lacuna: igual à apontada.

## idx 293 — U-104 Breadcrumb como lista ordenada

**Veredito: não implementado** (mantido)

- `src/components/common/Breadcrumbs.tsx:133-192` (o arquivo real, ver idx 290) — continua
  `motion.nav` > `<div>` (linha 150) > `motion.span` (linha 152), sem `<ol>/<li>`.
- `src/components/layout/Breadcrumbs.tsx` existe com `<ol><li>`/`aria-current="page"`, mas
  `grep -rn "import.*Breadcrumbs" src/` mostra que só `@/components/common/Breadcrumbs` é importado em
  todo o repo (`BasePageTemplate.tsx`, `PageHeader.tsx`, `layout/header/Header.tsx`, `AppLayout.tsx`) —
  `layout/Breadcrumbs.tsx` é código morto, sem nenhum importador.
- `src/components/ui/breadcrumb.tsx:60` tem `aria-current` só no componente genérico shadcn, que
  também não é usado por `common/Breadcrumbs.tsx`.

Lacuna: igual à apontada, mais a nota de código morto acima.

## idx 294 — U-105 Separador de breadcrumb escondido do leitor

**Veredito: não implementado** (mantido)

- `src/components/common/Breadcrumbs.tsx:158` — `<ChevronRight className="h-3 w-3 shrink-0 ...">` sem
  `aria-hidden`.
- `src/components/common/Breadcrumbs.tsx:167` — `<Home className="h-3.5 w-3.5 ...">` sem
  `aria-hidden`; o `<Link>` (linha 161-166) tem `title="Página Inicial"` mas nenhum `sr-only` "Início".

Lacuna: igual à apontada.

## idx 295 — U-106 Navegação sobrevive a 200% de zoom

**Veredito: não implementado** (mantido)

- `src/components/layout/AppLayout.tsx:64-65` — `sidebarWidth = sidebarCollapsed ? "w-[70px]" :
  "w-[280px]"` e `mainPadding = ... "lg:pl-[280px]"` — em `px` fixo via arbitrary value, não `rem`.
- `src/components/layout/sidebar/SidebarNavButton.tsx:68` — `<span className="truncate text-sm
  ...">{item.label}</span>`; `grep -n "line-clamp" SidebarNavButton.tsx` — nenhuma ocorrência.
- `src/components/organisms/layout/MobileNavigation.tsx:85` — `<div className="relative mx-auto flex
  h-16 max-w-md items-center justify-between px-1">` — ainda `max-w-md`.

Lacuna: igual à apontada.

## idx 296 — U-107 Tamanho de fonte ajustável pelo usuário

**Veredito: não implementado** (mantido)

- `src/pages/Configuracoes.tsx` — confirmado carregado pela rota (`src/routes/featureRoutes.tsx`);
  `grep -n "font|texto|tamanho|escala"` só acha `font-medium` decorativo (linhas 129 e 133), nenhum
  seletor de escala de texto.
- `src/components/theme/ThemeToggle.tsx` existe (tema claro/escuro), mas nenhum controle de tipografia
  em nenhuma página.
- `grep -rn "data-font-scale|font-scale" src/` — nenhuma ocorrência em todo o repo.

Lacuna: igual à apontada.

## idx 297 — U-108 Modo alto contraste para a navegação

**Veredito: não implementado** (mantido)

- `src/components/layout/sidebar/SidebarNavButton.tsx:38` — estado inativo ainda
  `text-sidebar-foreground/60`.
- `src/components/common/Breadcrumbs.tsx:158` — chevron com `text-muted-foreground/30` (opacidade
  fraca no separador).
- `grep -rn "data-contrast" src/` — nenhuma ocorrência.

Lacuna: igual à apontada.

## idx 298 — U-109 forced-colors respeitado nos indicadores

**Veredito: não implementado** (mantido)

- `src/components/layout/sidebar/SidebarNavButton.tsx:44-48` — indicador ativo é `motion.div` com
  `bg-primary` (só cor de fundo), sem fallback de borda/outline.
- `src/components/common/Breadcrumbs.tsx:183` — realce do crumb atual usa `border-primary/10
  bg-primary/5`, sem `border`/`outline` com contraste garantido.
- `grep -rn "forced-colors" src/` — nenhuma ocorrência em todo o repo (`src/index.css` incluso).

Lacuna: igual à apontada.

---

Metodologia: todos os arquivos acima foram reabertos no checkout do HEAD `37217c6` pedido pela tarefa
(leitura direta com `Read`/`Grep`, não memória do relatório anterior). Para idx 291 confirmei a origem
da correção parcial do `Stepper.tsx` com `git log --follow`. Nenhuma tabela, edge function ou migration
está envolvida nestes 10 itens — são componentes de UI puros, então não há chamador de backend a
verificar. Este arquivo foi comitado a partir de um worktree isolado criado de `origin/main`
(`3660a60`, mais novo que o `37217c6` auditado — `origin/main` avançou durante a sessão); isso não
afeta os vereditos porque nenhum dos arquivos citados (`SidebarNavButton.tsx`, `MobileNavigation.tsx`,
`Header.tsx`, `Breadcrumbs.tsx`, `Stepper.tsx`, `StepProgress.tsx`, `PersistentStepper.tsx`,
`AppLayout.tsx`, `Configuracoes.tsx`) mudou entre `37217c6` e `3660a60` (`git diff 37217c6 3660a60 --
<arquivo>` vazio para todos, conferido com `git diff 37217c6 origin/main -- <arquivos>`).
