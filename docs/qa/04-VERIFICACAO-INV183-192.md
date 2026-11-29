# 04 — Verificação pontual INV#183–INV#192

> Confirmação no HEAD `37217c6` (28/11/2026) dos itens INV#183 a INV#192 listados em
> `docs/qa/01-INVENTARIO.md:563-597`. Método: leitura direta dos arquivos citados
> (`grep -n`, `sed -n`, `git log -S`) nesta árvore — nada concluído pelo nome do arquivo.
> Critério "implementado"/"parcial"/"não implementado" aplicado como **defeito corrigido ou não**,
> já que os 10 itens são achados de QA (padrão de código, não feature pendente).

## INV#183 — `movimentacaoService.ts`: `rastreamento_historico` com join triplo + count exact + offset

- **Status:** não corrigido (padrão continua).
- **Evidência:** `src/services/movimentacaoService.ts:16-24` — `select` com join em `produtos`,
  `lotes` e `profiles:operador_id`, `{ count: "exact" }`; linha 31 usa `.range(from, to)` (offset).
- **Lacuna:** nenhuma mudança de paginação (keyset) ou separação do join; segue 1 query cara por
  página de movimentações.

## INV#184 — `productService.ts`: `getHistory` sem limite

- **Status:** não corrigido (defeito continua).
- **Evidência:** `src/services/productService.ts:111-123` — `getHistory` faz
  `.from("rastreamento_historico").select("*").eq("produto_id", produtoId).order(...)` sem
  `.limit()` nem `.range()`.
- **Lacuna:** histórico de um produto com muito movimento retorna sem paginação.

## INV#185 — `batchService`, `notificacaoService`, `analyticsService`, `gamificacaoService`, `relatorioService`, `locationService` sem importador fora de `src/services` (código morto)

- **Status:** não corrigido (código morto continua).
- **Evidência:** os 6 arquivos existem em `src/services/*.ts`; `grep -rn "\b<nome>\b" src` só retorna
  a própria definição e o `export * from "./<nome>"` em `src/services/index.ts:4,9,11,13,21`. Nenhum
  import fora de `src/services/`.
- **Lacuna:** nenhum dos 6 foi removido, usado ou marcado como deprecated desde o inventário.

## INV#186 — `src/hooks/useGovernanca.ts` sem consumidor

- **Status:** afirmação não confere mais — hoje **tem 3 consumidores**.
- **Evidência:** `src/hooks/useGovernanca.ts` é importado por `src/components/governanca/OcorrenciasTab.tsx:22`,
  `CheckpointsTab.tsx:22` e `CustodiaTab.tsx:22`; os três são renderizados em
  `src/pages/Governanca.tsx:4-6,47-53`, que é o arquivo carregado pela rota `/governanca` (protegida).
  Os `.limit(200)`/`.limit(500)` apontados no inventário (linhas 19, 90, 134, 149, 188) continuam lá.
- **Lacuna:** nenhuma — o achado original ("sem consumidor") está desatualizado; o hook está em uso
  real hoje.

## INV#187 — `npm run build` aborta sem `.env` no guard de `vite.config.ts:46-54`

- **Status:** confirmado, inalterado.
- **Evidência:** `vite.config.ts:46-54` — `if (command === "build" && (!process.env.VITE_SUPABASE_URL || !process.env.VITE_SUPABASE_ANON_KEY)) throw new Error(...)`. Não há `.env` na raiz do repo
  (`test -f .env` → ausente).
- **Lacuna:** nenhuma; guard proposital, comportamento documentado confere.

## INV#188 — `VirtualList`/`VirtualGrid` sem consumidor

- **Status:** não corrigido (código morto continua).
- **Evidência:** `src/components/data/VirtualList.tsx` e `src/components/data/VirtualGrid.tsx` sem
  nenhum import fora deles mesmos (`grep -rn "data/VirtualList\|data/VirtualGrid"` só acha as próprias
  definições). O único consumidor de virtualização vivo é `EstoqueVirtualList.tsx` (componente
  diferente, usado em `src/features/inventory/pages/EstoquePage.tsx:31`), que não importa esses dois
  arquivos.
- **Lacuna:** nenhum uso novo; seguem mortos.

## INV#189 — Libs duplicadas (sonner+radix toast; date-fns+dayjs; @zxing/library+html5-qrcode+jsqr)

- **Status:** parcialmente corrigido.
- **Evidência:**
  - **sonner + radix toast/useToast — CORRIGIDO.** `src/components/ui/use-toast.ts` hoje é só
    `export { useToast, toast, dismiss } from "@/hooks/use-toast"`; `src/hooks/use-toast.ts` é um shim
    que chama `sonnerToast` (sem `<Toaster/>` radix montado). `AppProviders.tsx` (agora em
    `src/components/common/AppProviders.tsx`, não mais em `src/components/AppProviders.tsx`) só monta
    `<Sonner />` (linha 58). Commit `c81721e` — "refactor: uma única região de toast via sonner (E-177)
    (#244)", 24/11/2026 00:11, **depois** do commit do inventário (`e06ce70`, 23/11/2026 06:52).
  - **date-fns + dayjs — não é duplicação real hoje.** `dayjs` está em `package.json:126` mas
    `grep -rn "dayjs" src` não acha nenhum import em `src/` (só aparece em `scripts/ai-context/gerar.mjs`,
    fora do app). `date-fns` continua em uso.
  - **@zxing/library + html5-qrcode + jsqr — reduzido, não eliminado.** `jsqr` está em
    `package.json:141` mas sem nenhum import em `src/` (dependência morta). `@zxing/library` é usado em
    `src/components/scanner/BarcodeScanner.tsx:57` e `html5-qrcode` em
    `src/components/scanner/QRScanner.tsx:2` — dois componentes de scanner distintos ainda usam duas
    libs diferentes para a mesma função.
- **Lacuna:** remover `dayjs` e `jsqr` do `package.json` (dependências mortas); unificar
  `BarcodeScanner`/`QRScanner` numa só lib.

## INV#190 — `src/components/ui/modal.tsx`: modal artesanal sem `role=dialog`/`aria-modal`/focus trap; 0 imports

- **Status:** confirmado, inalterado (defeito continua, em código morto).
- **Evidência:** `grep -n "role=\|aria-modal\|focus" src/components/ui/modal.tsx` não retorna nada;
  `grep -rn "ui/modal"` fora do próprio arquivo não retorna nada (0 imports).
- **Lacuna:** nenhuma mudança; arquivo morto e sem acessibilidade caso volte a ser usado.

## INV#191 — `src/components/ui/sidebar.tsx`: `SheetContent` sem `SheetTitle` (linha 186); 0 imports

- **Status:** confirmado, inalterado (defeito continua, em código morto).
- **Evidência:** `SheetContent` em `src/components/ui/sidebar.tsx:186-195`; `grep -n "SheetTitle"
  src/components/ui/sidebar.tsx` não retorna nada no arquivo de 734 linhas; `grep -rn "ui/sidebar"`
  fora do próprio arquivo não retorna nada (0 imports).
- **Lacuna:** nenhuma mudança; arquivo morto.

## INV#192 — `src/components/ui/command.tsx`: `CommandDialog` usa `DialogContent` sem `DialogTitle` (linha 29); VIVO via `GlobalSearchDialog`

- **Status:** **corrigido.**
- **Evidência:** `src/components/ui/command.tsx:29` hoje é
  `<DialogTitle className="sr-only">Comandos</DialogTitle>` dentro do `DialogContent` do
  `CommandDialog`. Commit `0d2823f` — "fix: dialogos com titulo acessivel e descricao (E-174) (#239)",
  23/11/2026 23:56, **depois** do commit do inventário (`e06ce70`, 23/11/2026 06:52). Consumo
  confirmado: `src/components/common/GlobalSearchDialog.tsx:25-33,153,321` importa `CommandDialog` de
  `@/components/ui/command` e o renderiza.
- **Lacuna:** nenhuma.
