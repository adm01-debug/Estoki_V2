# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — performance-front

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 10         | 1                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F069. F069 — vendor-recharts/vendor-motion forçam React inteiro no caminho crítico de toda navegação

- **Fonte:** `docs/qa/03-ACHADOS.md:722` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As duas linhas de manualChunks continuam separando recharts/d3- e framer-motion em chunks próprios buscados independente da rota visitada, via prefetch incondicional
- **Evidência no HEAD:**
  - vite.config.ts:176-186: `manualChunks(id)` ainda tem `if (id.includes('recharts') \|\| id.includes('d3-')) return 'vendor-recharts'; if (id.includes('framer-motion')) return 'vendor-motion';` — exatamente o código apontado como causa raiz no achado
  - nenhuma remoção dessas duas linhas foi encontrada; o comentário acima delas (linhas ~178-180) ainda justifica a existência dos chunks nomeados

### F243. F243 — Service worker pré-cacheia o app inteiro (globPatterns sem globIgnores)

- **Fonte:** `docs/qa/03-ACHADOS.md:2531` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum globIgnores para excluir chunks de exceljs/jspdf/html2canvas/recharts/useScanner do precache eager do SW
- **Evidência no HEAD:**
  - vite.config.ts:83-85 — bloco workbox com `globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"]` e sem qualquer `globIgnores`
  - grep -n globIgnores vite.config.ts → nenhum resultado

### F244. F244 — Kanban de lotes sem memo/virtualização, framer-motion layout em até 500 cards

- **Fonte:** `docs/qa/03-ACHADOS.md:2541` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - LoteCard não é memoizado e ainda usa prop `layout`
  - onClick recriado por render sem useCallback
  - refetch realtime sem debounce, refetchInterval redundante
- **Evidência no HEAD:**
  - src/components/kanban/useKanbanData.ts:23 `.limit(500)`; :32 `refetchInterval: 30000`; :37-41 canal postgres_changes event:'*' em `lotes` chamando `refetch()` sem debounce
  - src/components/kanban/KanbanColumn.tsx:29-37 `<AnimatePresence mode="popLayout">` + `.map` recriando `onClick={() => onLoteClick(lote)}` por card
  - src/components/kanban/LoteCard.tsx:19-26 `<motion.div layout initial animate exit>`

### F245. F245 — EstoquePage refaz busca de 1000 posições a cada evento realtime sem debounce

- **Fonte:** `docs/qa/03-ACHADOS.md:2551` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum agrupamento/debounce das invalidações por janela de tempo
  - limit default ainda em 1000 sem paginação server-side
- **Evidência no HEAD:**
  - src/services/inventoryService.ts:10-27 `async getAll(limit = 1000)` com select aninhado (saldos:estoque_posicao(...produto:produtos(...), lote:lotes(...)))
  - src/features/inventory/hooks/useEstoque.ts:27-45 canal `inventory-changes-...` com dois `.on('postgres_changes', {event:'*', ...})` (posicoes_estoque e estoque_posicao) chamando `queryClient.invalidateQueries({queryKey:['estoque-posicoes']})` direto, sem debounce/throttle

### F380. F380 — Chunk de entrada a 97% do budget do size-limit

- **Fonte:** `docs/qa/03-ACHADOS.md:3968` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - PerformanceHUD ainda não é lazy
  - Locales en/es ainda eager no entry
  - Medição real do bundle não executável neste ambiente (não tentado nesta sessão, mas nada indica que tenha sido resolvido)
- **Evidência no HEAD:**
  - src/hooks/use-toast.ts:1-28: `useToast()` agora é um shim que delega para `sonner` (`import { toast as sonnerToast } from "sonner"`), comentário explícito 'o app usa sonner'
  - src/components/common/AppProviders.tsx:12,58: só `<Sonner/>` é montado; busca por `<Toaster` (radix) e `from "@/components/ui/toaster"` em src/ não retornou nenhum resultado — o duplo sistema de toast citado no achado já não existe
  - src/components/layout/AppLayout.tsx:21: `import { PerformanceHUD } from "../telemetry/PerformanceHUD";` — ainda importado de forma estática (eager), ao contrário de `OnboardingTour` (linha 8-10) que já é `lazy()`

### F381. F381 — lodash completo (190 KB) e d3 inteiro viajam no caminho crítico por causa do recharts 2.x

- **Fonte:** `docs/qa/03-ACHADOS.md:3978` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem bump recharts 2.x→3.x; nenhuma remoção de alias relacionado
- **Evidência no HEAD:**
  - package.json:163 ainda "recharts": "^2.15.4" (não foi bump para 3.x, que removeria a dependência de lodash)
  - package.json:144 "lodash-es": "^4.17.21" continua presente; grep -rn "lodash-es" src retorna zero ocorrências — nenhum import real
  - vite.config.ts:184 ainda agrupa recharts/d3 no chunk vendor-recharts (`if (id.includes("recharts") \|\| id.includes("d3-")) return "vendor-recharts";`), confirmando que o chunk pesado continua montado como descrito

### F382. F382 — html5-qrcode em import estático (1.2 MB raw) e três bibliotecas de leitura de código no projeto

- **Fonte:** `docs/qa/03-ACHADOS.md:3988` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - QRScanner.tsx não convertido para dynamic import
  - jsqr não removido do package.json
  - Libs de scanner (html5-qrcode vs @zxing/library) não unificadas
- **Evidência no HEAD:**
  - src/components/scanner/QRScanner.tsx:2 ainda `import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";` — import estático no topo do módulo
  - src/components/scanner/BarcodeScanner.tsx:57 ainda faz `const { BrowserMultiFormatReader } = await import("@zxing/library")` — padrão dinâmico não replicado no QRScanner
  - package.json:141 `"jsqr": "^1.4.0"` continua presente; grep -rn "jsqr" em src/supabase/functions/scripts/tests retorna só o package.json — zero referências de código

### F383. F383 — 15 dependências instaladas e nunca importadas somam ~40 MB em node_modules, incluindo pdf-lib com 24 MB

- **Fonte:** `docs/qa/03-ACHADOS.md:3998` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma PR chore(deps) removendo as dependências não usadas foi aplicada
  - @capacitor/core (decisão do dono sobre o PoC) continua sem resolução
- **Evidência no HEAD:**
  - package.json ainda lista todas as 16 dependências citadas: lodash-es:144, @react-pdf/renderer:106, leaflet:143, react-leaflet:160, jsqr:141, ky:142, lz-string:146, immer:135, @react-spring/web:107, serialize-javascript:164, react-hot-toast:158, @capacitor/core:72, dayjs:126, pdf-lib:149, axios:121, yup:174
  - Nenhuma delas foi removida do package.json — grep confirma presença exata com as mesmas versões citadas no achado

### F384. F384 — Lista virtualizada de estoque recebe array nova a cada render por filter() inline duplicado

- **Fonte:** `docs/qa/03-ACHADOS.md:4008` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - useMemo para a lista 'ocupadas' não extraído
  - onSelect não envolvido em useCallback
- **Evidência no HEAD:**
  - src/features/inventory/pages/EstoquePage.tsx:521-522 ainda `{filteredPositions.filter((p: PosicaoEstoque) => p.status === "ocupado").length === 0 ? (`
  - src/features/inventory/pages/EstoquePage.tsx:529-531 ainda `positions={filteredPositions.filter((p: PosicaoEstoque) => p.status === "ocupado")}` — mesmo filtro repetido, sem useMemo
  - src/features/inventory/pages/EstoquePage.tsx:532-535 `onSelect={(p) => {...}}` continua inline, sem useCallback

### F424. F424 — framer-motion eager em dezenas de arquivos incluindo o AppLayout

- **Fonte:** `docs/qa/03-ACHADOS.md:4431` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma migração para CSS/Tailwind nas animações do AppLayout ou cards de lista identificada
- **Evidência no HEAD:**
  - `grep -rlE "^\s*import .* from ['\"]framer-motion" src` retorna 100 arquivos no HEAD (era 99)
  - src/components/layout/AppLayout.tsx:14: `import { motion, AnimatePresence } from "framer-motion";` ainda presente, sem dynamic import

### F425. F425 — jspdf arrasta canvg + core-js para chunk de export de PDF

- **Fonte:** `docs/qa/03-ACHADOS.md:4441` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - confirmar com npm run build + visualizer se o chunk de export de PDF ainda arrasta canvg/core-js
- **Evidência no HEAD:**
  - package.json:139 ainda declara "jspdf": "4.2.1" (mesma versão do achado)
  - não há pasta dist/ no checkout (`ls dist/assets/` falha) — a composição dos chunks (canvg/core-js dentro do bundle gerado) depende de rodar o build, que não foi executado nesta auditoria

### F426. F426 — ChartContainer recria o context e a tag <style> a cada render

- **Fonte:** `docs/qa/03-ACHADOS.md:4451` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - aplicar useMemo no value do ChartContext.Provider (chart.tsx:46) e memoizar ChartStyle/sua string CSS
- **Evidência no HEAD:**
  - src/components/ui/chart.tsx:45: `<ChartContext.Provider value={{ config }}>` — objeto literal novo em cada render, sem useMemo
  - src/components/ui/chart.tsx:63-80 (`ChartStyle`): continua recalculando `Object.entries(THEMES).map(...)` sobre todo o colorConfig a cada render, sem React.memo nem useMemo
