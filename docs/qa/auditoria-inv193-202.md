# Auditoria INV#193–INV#202 (docs/qa/01-INVENTARIO.md) contra HEAD 37217c6

Verificação linha a linha, no checkout atual (`git rev-parse HEAD` = `37217c6`), dos achados de QA
listados em `docs/qa/01-INVENTARIO.md:601-619`. Critério de "implementado" = defeito corrigido no
código; "parcial" = corrigido em parte; "não implementado" = defeito continua. `mudou=novo` em todos
(primeira verificação destes itens).

## INV#193 — Header/MobileNavigation duplicados mortos em `src/components/layout/`

**Status: não implementado.**
`src/components/layout/AppLayout.tsx:19,21` importa `Header` e `MobileNavigation` de
`@/components/organisms/layout/{Header,MobileNavigation}.tsx` — não dos arquivos homônimos em
`src/components/layout/`. `src/components/layout/Header.tsx` e `MobileNavigation.tsx` continuam
existindo e só são re-exportados pelo barrel `src/components/layout/index.ts:1`, que por sua vez não
tem nenhum importador em `src/` (`grep -rn 'from "@/components/layout"' src` vazio). Duplicata morta
confirmada, sem commit que a remova.

## INV#194 — 6 componentes de `src/components/a11y/` com 0 imports

**Status: parcial.** 1 de 6 passou a ser usado; os outros 5 continuam com 0 imports.

- `SkipLinks` **agora é usado**: `src/components/layout/AppLayout.tsx:7,76` (`import { SkipLinks } from
"@/components/a11y/SkipLinks"` / `<SkipLinks />`), desde o commit `be8351c` ("fix: skip link vira o
  primeiro foco e move o foco para o conteudo (E-173) #237").
- `FocusTrap`, `FocusScope`, `LiveRegion`, `Announce`, `VisuallyHidden`: 0 importadores em `src/`
  (confirmado por grep; os únicos hits de texto — `useAriaLive.tsx` e `src/lib/a11y.ts` — são falsos
  positivos de substring, não imports do componente).

## INV#195 — `tests/e2e/a11y-smoke.spec.ts` excluia `/auth/login` do axe-core

**Status: implementado.**
`tests/e2e/a11y-smoke.spec.ts:20` hoje tem `PUBLIC_ROUTES = ["/", "/auth", "/auth/login"]` — `/auth/login`
voltou à varredura. O próprio comentario do arquivo (linhas 9–13) documenta o motivo: ajuste de
contraste da E-170 (tokens `text-sidebar-foreground/70..80`, `primary-bright`, `text-primary`
24 90% 37%). Commit: `b2df526` ("fix: contraste WCAG AA nos tokens e nos paineis escuros (E-170) #238").

## INV#196 — Seleção/navegação por `<div onClick>` em Posicoes/InventarioCiclico/Etiquetas/Scanner

**Status: não implementado**, nos 4 arquivos.

- `src/pages/Posicoes.tsx:362-368` — `<div onClick={...}>` para toggle de seleção (checkbox customizado),
  sem `role="button"`/`tabIndex`/`onKeyDown`.
- `src/pages/InventarioCiclico.tsx:163-171` — mesmo padrão.
- `src/pages/Etiquetas.tsx:366-369,392-395` — cards de lote/entrega navegam via `<div onClick>`.
- `src/pages/Scanner.tsx:370-373` — histórico de scan navega via `<div onClick>`.
  Nenhum dos quatro recebeu `role`, `tabIndex` ou handler de teclado.

## INV#197 — Labels sem `htmlFor` em EstoqueConfigCard/AlertasConfigCard/PreferenciasCard

**Status: implementado.**
Todos os `<Label>` ligados a um `<Input>` em `src/components/configuracoes/{EstoqueConfigCard,
AlertasConfigCard,PreferenciasCard}.tsx` têm `htmlFor` casando com o `id` do campo (ex.:
`EstoqueConfigCard.tsx:33` `htmlFor="nivel-minimo-geral"` ↔ `id="nivel-minimo-geral"`). O único `<Label>`
sem `htmlFor` (`AlertasConfigCard.tsx:82`, "Notificações") é um título de grupo, não ligado a um campo
único — os controles do grupo (`Switch`) têm `aria-label` próprio. Commit: `be7378b` ("fix(a11y): rotulo
associado em todos os campos (E-172) #246").

## INV#198 — `CustomersPage.tsx`: 8 Inputs só com placeholder, sem label

**Status: parcial.**
Os 6 `<Input>` do formulário (`src/pages/customers/CustomersPage.tsx:214-269`) e o `<select>` de UF
(linha 252) agora têm `aria-label` igual ao placeholder (ex.: linha 216 `aria-label="Nome"`), adicionado
no commit `6140135` ("feat: cadastros com soft delete, confirmacao e validacao Zod (E-159) #232"). Isso dá
nome acessível para leitor de tela, mas **não há `<Label>` visível** — o texto some ao digitar
(placeholder), o que ainda falha WCAG 3.3.2 para usuário vidente/baixa visão.

## INV#199 — `MFASettings.tsx`: `DialogContent` sem título acessível

**Status: implementado.**
`src/components/security/MFASettings.tsx:222-228` — o `DialogContent` tem `<DialogTitle className="sr-only">
Configurar autenticação em dois fatores</DialogTitle>`. Componente vivo via `src/pages/Seguranca.tsx:9,75`.
Commit: `0d2823f` ("fix: dialogos com titulo acessivel e descricao (E-174) #239").

## INV#200 — 35/101 botões-ícone sem rótulo em `components/data/*` e `components/forms/*`

**Status: implementado** (no recorte citado).
Varredura de `<Button size="icon">` em `src/components/data/*.tsx` e `src/components/forms/*.tsx`:
35 ocorrências, **todas com `aria-label`** hoje (ex.: `src/components/data/Lightbox.tsx:24-28`
`aria-label="Fechar visualizador"`). Commit: `89fe6a6` ("fix: nome acessivel em 98 botoes de icone
(E-171) #241"). Lacuna remanescente fora do recorte citado: varredura em todo `src/` encontra 137
botões `size="icon"`, 24 ainda sem `aria-label` — mas nenhum em `data/` ou `forms/` (ex.:
`src/components/theme/ThemeToggle.tsx:17`, `src/components/common/LanguageSwitcher.tsx:20`,
`src/components/filters/SavedFiltersDropdown.tsx:128`).

## INV#201 — Lightbox/Gallery/ImageZoom/TreeView/Spotlight/TransferList/RichTextEditor/Stepper/ContextMenu com 0 imports

**Status: não implementado.**
Confirmado 0 importadores em `src/` para os 9 componentes (incluindo as duas cópias de
`RichTextEditor.tsx`, em `components/ui/editor/` e `components/forms/`). Os barrels
(`components/forms/index.ts:33` exporta `RichTextEditor`/`TransferList`) também não têm importador
(`grep 'from "@/components/forms"' src` vazio). Biblioteca morta confirmada, sem commit que remova ou
passe a usar.

## INV#202 — 26 scripts legados de banco em `scripts/` sem chamador

**Status: não implementado.**
Os 26 arquivos (17 `seed-*.cjs`, 6 `probe-*.cjs`, `check-eventos-triagem.cjs`, `apply_rls_helper.cjs`,
`test-db-connection.ts`) não aparecem em `package.json` nem em `.github/workflows/*.yml` como chamador
real (os hits de `probe-` em `.github/workflows/diag-producao.yml:65,77,92,111,149` são outros scripts,
`scripts/diag/probe-*.sh`, não os `.cjs` citados). `scripts/automation.config.json` lista cada um deles
com `"kind": "legacy"` e `"reason": "... sem chamador literal no inventário ... O dispatcher não executa
esta operação."` (ex.: linhas 92-98, `apply_rls_helper.cjs`) — ou seja, o próprio inventário de automação
do repo confirma que são execução manual isolada, sem chamador automático.

---

Gerado por subagente de auditoria a partir de `docs/qa/01-INVENTARIO.md:601-619`, checkout em HEAD
`37217c6` (2026-11-28). `origin/main` já avançou para `063b2344` no momento deste commit; os arquivos
aqui citados não foram revalidados contra esse avanço.
