# Plano de 190 etapas (front-end e contratos) — F10 · Performance, segurança do front, arquitetura e limpeza (E-186 → E-190)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 3        | 2          | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-186. E-186 Tipos do banco e services apontando para tabelas inexistentes

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:489` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 11 casts 'as unknown as SupabaseFrom'/'supabase as any' continuam no código — confirmado, contagem exata
  - stockService.ts continua com read-modify-write manual em vez da RPC move_stock já existente em migrations — confirmado
- **Evidência no HEAD:**
  - src/integrations/supabase/types.ts (modificado 28/11, data do HEAD) agora contém suppliers/reorder_suggestions/stock_alerts (grep -c = 7, antes era 0) e a RPC get_multi_warehouse_dashboard em types.ts:5532 — tipos regenerados
  - src/services/stockService.ts:3-4 ainda define 'type SupabaseFrom = (table:string)=>any' e 'const from = (table)=>(supabase.from as unknown as SupabaseFrom)(table)' — cast não removido
  - src/services/stockService.ts:34,59 ainda lê/escreve em from("products") com read-modify-write não atômico (não usa a RPC move_stock)

### E-187. E-187 Cabeçalhos de segurança, CSP, cache do PWA e segredos no bundle

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:491` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das ações do E-187 foi aplicada: headers no vercel.json, remoção de unsafe-eval, exclusão de auth/v1 do cache PWA, remoção das VITE_* sensíveis, validação de upload, bucket privado com createSignedUrl, noopener nos window.open
- **Evidência no HEAD:**
  - vercel.json (conteúdo completo) só tem framework/buildCommand/outputDirectory/installCommand/rewrites — nenhum bloco 'headers'
  - index.html:42-43 CSP continua via <meta> com 'unsafe-inline' 'unsafe-eval' e cdn.gpteng.co; index.html:47 HSTS também via <meta http-equiv> (sem efeito real, como o achado descreve)
  - vite.config.ts:91-116 runtimeCaching ainda usa handler NetworkFirst para urlPattern https://._\.supabase\.co/._ genérico — não exclui auth/v1 nem usa NetworkOnly em rest/v1

### E-188. E-188 Autorização de rotas e fonte da sessão

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:493` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma rota gerencial/ajuste citada ganhou ProtectedRoute por papel
  - getSession() não foi trocado por getUser() em middleware/index.ts nem useAuthorization.ts
  - src/guards/, src/hoc/, src/config/menu.ts e SimpleSidebar.tsx continuam sem nenhum importador em todo o src/ — código morto confirmado, não só presente
- **Evidência no HEAD:**
  - src/routes/featureRoutes.tsx:116-145 — rotas 'dashboard-gerencial' e 'configuracoes' sem ProtectedRoute envolvendo o Route (só RouteErrorBoundary/Suspense)
  - src/routes/wmsRoutes.tsx:265-293 — rotas 'ajustes', 'romaneios', 'expedicao' também sem ProtectedRoute
  - src/middleware/index.ts:7,14 e src/hooks/useAuthorization.ts:14 continuam usando supabase.auth.getSession() (não getUser())

### E-189. E-189 Camada de dados e performance do front

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:495` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - AppLayout continua import estático em App.tsx:6
  - HelmetProvider duplicado (main.tsx + AppProviders.tsx) não foi resolvido
  - WMSStatusBadge.tsx:22 ainda invalida o cache inteiro sem filtro
  - src/lib/queryKeys.ts (factory) não existe
  - Produtos.tsx e Movimentacao.tsx continuam sem virtualização
  - framer-motion presente em 101 arquivos, não reduzido
- **Evidência no HEAD:**
  - git log -S → commit 6fe1756 'chore: remove QueryClient duplicado, webVitals morto e useHead redundante (E-189 lote A) (#263)'
  - find src -iname queryClient.ts -path _lib_ → não existe mais (QueryClient morto removido)
  - find src -iname web-vitals.ts -o -iname webVitals.ts → só web-vitals.ts (o duplicado webVitals.ts foi removido)

### E-190. E-190 Limpeza de código morto e dívida de tipos

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:497` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - src/plugins/** e src/hoc/** (código morto) não foram removidos
  - useClickAway/useClickOutside não consolidados
  - no-explicit-any continua 'warn'
  - Arquivos grandes (sidebar.tsx 734, DashboardTriador.tsx 661, Relatorios.tsx 649) não foram quebrados
  - console.* ainda em 99 pontos
- **Evidência no HEAD:**
  - git log -S → commit b8e48ff 'chore: remove duplicatas mortas e barrels sem importador (E-190 lote A) (#268)'
  - find src/hooks -type f → 274 arquivos (reduziu de 285, mas ainda muito acima do razoável)
  - find src -iname index.ts -path _hooks_ e -path _lib_ (nível raiz) → não encontrados — barrels hooks/index.ts e lib/index.ts removidos
