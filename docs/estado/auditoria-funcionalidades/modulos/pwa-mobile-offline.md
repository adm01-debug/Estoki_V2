# PWA, mobile e offline

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 17            | 8        | 10                | 1                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Bibliotecas workbox-precaching / workbox-routing / workbox-window

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:776-778` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - As três libs continuam dependências mortas, sem nenhum import em src/ ou public/
- **Evidência no HEAD:**
  - package.json:171-173 — workbox-precaching ^7.4.1, workbox-routing ^7.0.0, workbox-window ^7.0.0 ainda em dependencies
  - grep 'workbox-precaching\|workbox-routing\|workbox-window\|precacheAndRoute\|registerRoute\|new Workbox\|virtual:pwa' em src/ e public/: 0 ocorrências
  - vite.config.ts:80-82 — comentário explícito 'Manifest único... Desligado aqui para não gerar /manifest.webmanifest divergente', sem relação com workbox-window

### M2. Hook useBattery (status de bateria)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:785` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma tela consome o hook; nenhum indicador de bateria na UI
- **Evidência no HEAD:**
  - src/hooks/useBattery.ts existe
  - grep 'hooks/useBattery\|useBattery(' em src/ fora do próprio arquivo: 0 ocorrências

### M3. Hook useCamera (acesso à câmera)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:787` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Hook continua código morto; acesso à câmera permanece duplicado inline nos componentes que precisam dele
- **Evidência no HEAD:**
  - src/hooks/useCamera.ts existe
  - grep 'hooks/useCamera\|useCamera(' em src/ fora do próprio arquivo: 0 ocorrências (BarcodeScanner.tsx e PhotoCapture.tsx não aparecem chamando o hook)

### M4. Hook useCompass (bússola)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:788` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma tela usa o hook
- **Evidência no HEAD:**
  - src/hooks/useCompass.ts existe
  - grep 'hooks/useCompass\|useCompass(' em src/ fora do próprio arquivo: 0 ocorrências

### M5. Hook useDeviceOrientation

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:789` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum componente importa o hook
- **Evidência no HEAD:**
  - src/hooks/useDeviceOrientationHook.ts existe (nome do arquivo ainda diverge do nome do hook)
  - grep 'hooks/useDeviceOrientationHook\|useDeviceOrientation(' em src/ fora do próprio arquivo: 0 ocorrências

### M6. Publicação App Store (P1)

- **Fonte:** `.qa-report/simulacao-preventiva.md:23` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Faltam projeto Xcode, bundle id próprio, assinatura/credenciais Apple e pipeline de release — nada disso foi criado nos 224 commits
- **Evidência no HEAD:**
  - ls ios → 'No such file or directory': projeto Xcode continua inexistente
  - capacitor.config.ts:4-10 — ainda é a config PoC (appId/appName do Lovable, server.url de sandbox com cleartext: true)
  - find . -iname '_fastlane_' e ls .github/workflows (ver mapa de workflows no scratchpad) sem pipeline mobile dedicado

### M7. Story BottomNavigation

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:146` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum arquivo .stories.* existe no repo; Storybook não tem configuração nem pode rodar com majors incompatíveis
- **Evidência no HEAD:**
  - find . -iname '_.stories._' (excluindo node_modules) → nenhum resultado em todo o repo
  - Componente existe como src/components/mobile/BottomNav.tsx (não 'BottomNavigation')
  - ls .storybook → 'No such file or directory'

### M8. Story OnlineIndicator

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:124` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Story não existe; Storybook continua sem configuração
- **Evidência no HEAD:**
  - src/components/common/OnlineIndicator.tsx existe (exportado em src/components/common/index.ts), mas find . -iname '_.stories._' não acha nenhum OnlineIndicator.stories.tsx nem qualquer story
  - ls .storybook → 'No such file or directory'

### M9. Teste offlineWorker.test.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:61` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nem src/workers/offlineWorker.ts nem o teste existem; o diretório src/workers não existe
- **Evidência no HEAD:**
  - ls src/workers → 'No such file or directory'
  - find . -iname '_offlineWorker_' (excluindo node_modules) → nenhum resultado, nem fonte nem teste

### M10. Teste syncWorker.test.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:60` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nem src/workers/syncWorker.ts nem o teste existem
- **Evidência no HEAD:**
  - ls src/workers → 'No such file or directory'
  - find . -iname '_syncWorker_' (excluindo node_modules) → nenhum resultado

### M11. App mobile PWA (instalável, service worker, modo offline)

- **Fonte:** `docs/ROADMAP.md:12` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - offline.html é precacheado mas nunca usado como fallback de navegação (navigateFallback aponta para /index.html)
  - Instalabilidade e funcionamento do SW em produção seguem não verificáveis estaticamente (dependem do host de deploy, que AGENTS.md marca como NÃO VERIFICADO)
- **Evidência no HEAD:**
  - vite.config.ts:73-126 — VitePWA ativo só em production, registerType autoUpdate, filename sw.js
  - vite.config.ts:80-82 — manifest:false com comentário explícito 'Manifest único: public/manifest.json ... Desligado aqui para não gerar /manifest.webmanifest divergente' (commit 349d2fc 'chore(seo): manifest único...')
  - index.html:60 — único <link rel="manifest" href="/manifest.json">, sem referência a manifest.webmanifest

### M12. App nativo iOS/Android via Capacitor + fluxo local de build nativo (cap add/sync/run)

- **Fonte:** `docs/ROADMAP.md:32; docs/PLANO_MELHORIAS_2026.md:26` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Pastas ios/ e android/ continuam ausentes
  - Nenhum script cap:* no package.json
  - capacitor.config.ts continua com config de PoC (URL do sandbox Lovable, cleartext e allowMixedContent true)
- **Evidência no HEAD:**
  - ls ios android — nenhuma das pastas existe no HEAD atual
  - grep '"cap' package.json — nenhum script cap:* definido
  - capacitor.config.ts:4-9 — appId app.lovable.d9a2e2d9..., appName 'cart-bloom-connect', server.url ainda do sandbox lovableproject.com, cleartext: true

### M13. Capacitor 8 com shells iOS/Android; capacitor.config.ts é PoC

- **Fonte:** `README.md:37 \| docs/agentes/deploy.md:98-100` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Diretórios ios/ e android/ continuam ausentes, ao contrário do que README.md:37 afirma
  - Config de produção não foi trocada: appId/appName/server.url seguem sendo os de PoC do Lovable
- **Evidência no HEAD:**
  - ls ios android → 'No such file or directory' nos dois: projetos nativos continuam inexistentes
  - capacitor.config.ts:4-5 — appId 'app.lovable.d9a2e2d9b9d442789f8735b47b961e34', appName 'cart-bloom-connect' (herdados do Lovable, não do Estoki)
  - capacitor.config.ts:7-10 — server.url ainda aponta para o sandbox lovableproject.com com cleartext: true

### M14. Feature flag offlineMode (VITE_ENABLE_OFFLINE_MODE) default false

- **Fonte:** `docs/estado/EVIDENCIAS.md:461-471` · **Declarado:** dado como parcial · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - As duas definições de offlineMode continuam divergentes e nenhuma delas é lida fora dos próprios arquivos de config
- **Evidência no HEAD:**
  - src/config/environment.ts:61 — offlineMode: import.meta.env.VITE_ENABLE_OFFLINE_MODE === 'true' (false sem a env)
  - src/config/feature-flags.tsx:14,48,71,94 — define outra flag offlineMode: true, fixa, em conflito com a de environment.ts
  - grep -rn 'features\.offlineMode\|flags\.offlineMode\|\.offlineMode\b' src \| grep -v 'feature-flags.tsx\|environment.ts' → vazio: nenhum consumidor de nenhuma das duas

### M15. Feature flag pwa (VITE_ENABLE_PWA) default false

- **Fonte:** `docs/estado/EVIDENCIAS.md:461-471` · **Declarado:** dado como parcial · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - A flag features.pwa existe mas nenhuma linha do código a lê; mudar VITE_ENABLE_PWA não altera nada em runtime
- **Evidência no HEAD:**
  - src/config/environment.ts:60 — pwa: import.meta.env.VITE_ENABLE_PWA === 'true'
  - grep -rn '\.pwa\b' src --include=_.ts --include=_.tsx \| grep -v environment.ts → vazio: nenhum consumidor da flag
  - O PWA real continua decidido por mode === 'production' em vite.config.ts:73, não pela flag

### M16. Fila offline

- **Fonte:** `README.md:27 \| README_PT.md:27` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continuam três filas paralelas (offlineQueue.ts, useOffline.ts, useOfflineCache.ts) e duas (offlineQueue, useOffline) seguem mortas, sem nenhum chamador
  - queueOfflineOp nunca é chamado por nenhuma tela/fluxo de negócio — a fila de useOfflineCache nunca recebe itens
  - syncPendingOps ainda não captura erro do Postgrest (RLS/validação) porque as chamadas supabase não usam .throwOnError(); uma operação rejeitada continua sendo descartada da fila sem aviso nem retry, apesar do try/catch adicionado
- **Evidência no HEAD:**
  - src/lib/offlineQueue.ts:1-51 — fila em localStorage; grep -rln 'offlineQueue' src → só o próprio arquivo: continua código morto, sem nenhum importador
  - src/hooks/useOffline.ts:1-55 (queueAction/syncActions) — grep -rln 'useOffline\b' src, excluindo o próprio arquivo e useOfflineCache → vazio: também sem nenhum chamador
  - src/hooks/useOfflineCache.ts:47-55 queueOfflineOp — grep -rn 'queueOfflineOp' src → só aparece na própria definição/retorno do hook (linhas 47,80); nenhum outro arquivo chama

### M17. Hook useNetworkStatus (status de rede)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:786` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Hook com o nome useNetworkStatus continua não existindo; equivalente é useOnlineStatus
  - useOffline.ts continua código morto, sem nenhum importador
- **Evidência no HEAD:**
  - grep 'useNetworkStatus' em src/: zero ocorrências — nome citado na doc continua não existindo
  - src/hooks/useOnlineStatus.ts existe (equivalente real)
  - src/components/layout/header/Header.tsx:12,41 — usa useOnlineStatus

### M18. Ícones PWA 192/512 maskable + apple-touch 180

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:19` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - apple-touch-icon continua apontando para favicon.ico — iOS não recebe o ícone 180 correto mesmo com o arquivo já presente no repo
- **Evidência no HEAD:**
  - vite.config.ts:82 `manifest: false` no VitePWA, com comentário 'Manifest único: public/manifest.json ... Desligado aqui para não gerar /manifest.webmanifest divergente' — resolve a divergência de dois manifests
  - git log -S 'Manifest único' -- vite.config.ts: commit 349d2fc 'chore(seo): manifest único, robots/sitemap só com rotas públicas e og:image própria (E-184) (#255)'
  - public/manifest.json:14-32 continua com ícones 192/512 any+maskable

### M19. Build Vite + PWA com 231 assets precached

- **Fonte:** `.qa-report/simulacao-preventiva.md:12` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Para confirmar a contagem é preciso rodar npm run build (não permitido nesta tarefa e a contagem varia a cada build)
- **Evidência no HEAD:**
  - vite.config.ts:73-74 — VitePWA só é ativado com mode === 'production'; globPatterns agora na linha 85 (antes citado como linha 116 — número de linha mudou, mecanismo é o mesmo)
  - package.json:169 — vite-plugin-pwa agora é '2.0.0' (era '0.19.8' na auditoria antiga: houve bump major, sem relação com a contagem de assets)
  - Não existe dist/ no checkout (ls dist → No such file or directory); a contagem de 231 assets continua só em .qa-report/simulacao-preventiva.md:14, sem log de build anexado
