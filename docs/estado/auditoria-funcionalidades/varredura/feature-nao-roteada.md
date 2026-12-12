# Páginas em src/features não roteadas

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 14 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 14.

### V0. REVISAO 12/12/2026 - a cotacao de frete agora tem tela (a V1 abaixo esta desatualizada)

- `src/pages/IntegracaoTransportadoras.tsx:3,316` importa e renderiza `CotarFreteForm`;
- `src/features/shipping/services/cotacaoFreteService.ts:35-41` chama a edge `carrier-quote-correios` e valida a resposta com Zod;
- `src/features/shipping/components/CotacaoResultado.tsx:11-16` mostra `Alert variant="destructive"` de cotacao simulada quando `mode === "simulated"` - o preco/prazo fabricado nao e apresentado como real;
- `src/features/shipping/components/__tests__/CotarFreteForm.test.tsx` cobre o fluxo.

O que continua valido da V1: as edges `carrier-quote` (`index.ts:24-32`, preco por multiplicador fixo) e
`carrier-quote-jadlog` (`:31-32`, prazo por `Math.random`) seguem **sem chamador**. Elas sao a divida,
nao a tela.

---

### V1. Cotação de frete sem UI e com preço/prazo inventados (carrier-quote, carrier-quote-jadlog, carrier-quote-correios fallback)

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** A tela de transportadoras só tem abas 'Rastrear Código' e 'Romaneios'; não há cotação. As três edges de cotação não têm chamador. carrier-quote calcula preço por multiplicador fixo por transportadora; carrier-quote-jadlog sorteia prazo com Math.random; carrier-quote-correios cai em modo 'simulated' com prazo aleatório sem credenciais.
- **O que falta:**
  - Nenhuma tela de cotação
  - As três edges sem chamador
  - Preço/prazo fabricados (fórmula fixa e Math.random) fora do caminho real Correios com credenciais
- **Evidência no HEAD:**
  - src/pages/IntegracaoTransportadoras.tsx:206-207: só abas 'Rastrear Código' e 'Romaneios em Trânsito'
  - supabase/functions/carrier-quote/index.ts:24-32: preço por fórmula e multiplicadores fixos, prazos fixos
  - supabase/functions/carrier-quote-jadlog/index.ts:31-32: prazo com Math.random

### V2. Não existe tela para transferência entre posições

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** useMovimentacoes.transferir e a RPC transferir_estoque não têm chamador em telas. /movimentacao tem só a aba 'historico' e /inventory/movements é outra listagem só leitura.
- **O que falta:**
  - Nenhuma tela chama useMovimentacoes().transferir nem invoca a edge function inventory-transfer
  - Movimentacao.tsx continua com grid-cols-3 e só a aba 'Histórico' implementada
- **Evidência no HEAD:**
  - src/pages/Movimentacao.tsx:170-181 <TabsList className="grid w-full grid-cols-3"> continua com só 1 <TabsTrigger value="historico">
  - grep -rn "\.transferir\(" em src (fora de useMovimentacoes.ts) não encontra chamador
  - supabase/functions/inventory-transfer/index.ts chama a RPC transferir_estoque, mas grep -rln "inventory-transfer" em src/ não encontra nenhum chamador — e esse arquivo já existia no commit da auditoria (1412962), isto é, já era conhecido e continua sem uso

### V3. Packing não tem tela, rota nem tabela

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Não há rota de packing. O componente PackingSlip não é importado em lugar nenhum. As edges packing-* não têm chamador: packing-confirm, cancel, repack e split são eco, e packing-start grava em 'packings', que não existe em migration. A flag 'packing: true' não é lida.
- **O que falta:**
  - sem rota/tela de packing
  - tabela packings inexistente em migrations
  - edges packing-* sem chamador
- **Evidência no HEAD:**
  - grep -rn "packing" src/routes/ src/App.tsx → sem resultado (nenhuma rota)
  - grep -rln "PackingSlip" src/ → só o próprio arquivo src/components/wms/PackingSlip.tsx (sem importador)
  - supabase/functions/packing-start/index.ts:36 .from("packings")

### V4. SDK de plugins (src/plugins) nunca montado pelo app

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** sdk.ts descreve plugins que registram menu, rotas, widgets e handlers de eventos; registry.ts (PluginRegistry.register) e example-plugin.ts existem, mas nenhum arquivo fora de src/plugins importa registry/sdk — só o teste src/plugins/**tests**. Rotas/menus de plugin não são montados.
- **O que falta:**
  - Nenhuma rota, menu ou handler de evento monta PluginRegistry/sdk; rotas/menus de plugin continuam não montados
- **Evidência no HEAD:**
  - src/plugins/sdk.ts, registry.ts, example-plugin.ts continuam existindo
  - grep -rln 'plugins/registry\|plugins/sdk\|from "@/plugins' src (fora de src/plugins/) → vazio: só src/plugins/**tests** referencia o módulo

### V5. nav, routes e widgets de plugins nunca são renderizados

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O SDK declara nav, routes e widgets 'montados no shell autenticado', mas nenhum arquivo em src/routes, no menu ou no dashboard lê pluginRegistry.active().
- **O que falta:**
  - Nenhum consumidor de pluginRegistry.active() no shell/menu/dashboard
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:5-7,21-39,62-64 — contrato de nav/routes/widgets inalterado
  - grep 'pluginRegistry' em src/routes e src/config: nenhum resultado

### V6. /admin/integracoes é página placeholder enquanto 7 integrações reais (ML, Amazon, iFood, Rappi, SAP, TOTVS, Correios) não têm chamador

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A rota admin/integracoes carrega IntegrationsPage, que renderiza só o texto 'Conteúdo da página IntegrationsPage'. As edges integration-mercado-livre/amazon/ifood/rappi/sap/totvs/correios exigem credenciais no corpo da requisição (ex.: credentials.access_token), então precisam de uma UI para cadastrar credenciais e disparar ações. Nenhuma existe. Todas gravam log em integration_logs, tabela que não existe em migration nem em types.ts.
- **O que falta:**
  - Credenciais não persistem (nem secret nem tabela): integração não roda fora do teste manual na tela
  - Sem sincronização/importação real, apenas teste de conexão (list com limit 1)
  - integration-correios fica fora da tela e continua sem chamador
  - Policy integration_logs_read_authenticated usa USING (true)
- **Evidência no HEAD:**
  - src/routes/adminRoutes.tsx:135-141: admin/integracoes -> IntegrationsPage (admin)
  - src/pages/admin/IntegrationsPage.tsx:25-79: define SAP, TOTVS, Amazon, Mercado Livre, iFood, Rappi com fn integration-*
  - src/pages/admin/IntegrationsPage.tsx:94-139: handleTest monta credentials/config e invoca a edge, trata error e mostra resultado

### V7. 2FA: usuário ativa MFA em /seguranca mas o login nunca exige o segundo fator; rota /2fa e auth-2fa-* sem uso

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** MFASettings permite cadastrar TOTP via supabase.auth.mfa (cliente). Porém Login navega direto para '/' após senha/Google, nada chama needsMFAVerification/getAuthenticatorAssuranceLevel e nenhum código navega para /2fa. Resultado: quem ativou 2FA continua entrando só com senha. As edges auth-2fa-setup/verify duplicam o fluxo no servidor e não têm chamador.
- **O que falta:**
  - Após senha/Google, checar AAL e redirecionar para /2fa quando nextLevel = aal2
  - ProtectedRoute não bloqueia sessão aal1 de usuário com fator cadastrado
  - auth-2fa-setup/verify duplicadas e órfãs
- **Evidência no HEAD:**
  - src/pages/Seguranca.tsx:9 e :75 (MFASettings renderizado)
  - src/pages/auth/Login.tsx:47 e :61: navigate('/') após login
  - src/pages/Auth.tsx:54 e :69: navigate('/') após login

### V8. 5 rotas admin roteadas e protegidas, mas ausentes do sidebar admin e sem link: telemetria, saude-backend, auditoria-critica, circuit-breakers, api

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** sidebarAdminItems lista 6 itens; /admin/telemetria, /admin/saude-backend, /admin/auditoria-critica, /admin/circuit-breakers e /admin/api não aparecem em nenhum menu ou navigate. AGENTS.md cita o painel /admin/saude-backend como observabilidade oficial, mas o admin não o encontra na UI.
- **O que falta:**
  - Adicionar os 5 itens (telemetria, saude-backend, auditoria-critica, circuit-breakers, api) em sidebarAdminItems
- **Evidência no HEAD:**
  - src/routes/adminRoutes.tsx:27 `admin/saude-backend`, :39 `admin/circuit-breakers`, :51 `admin/api`, :123 `admin/auditoria-critica`, :183 `admin/telemetria` — todas roteadas
  - src/components/layout/sidebar/sidebarNavData.ts:162-172 — sidebarAdminItems agora tem 9 itens (usuarios, roles, configuracoes, auditoria, integracoes, automacoes, simulacao, observabilidade, funcionalidades), nenhum dos 5 acima

### V9. Cache offline do Modo Offline não é lido por nenhuma tela operacional

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** ModoOffline baixa produtos, posições, lotes e tarefas para wms-cache-*, mas só a própria página lê essas chaves. Estoque, picking, recebimento e outras telas não usam o cache quando estão offline. O select também é feito sem .limit().
- **O que falta:**
  - Estoque, picking, recebimento e demais telas operacionais continuam sem usar o cache quando offline
- **Evidência no HEAD:**
  - src/pages/ModoOffline.tsx:43-77 — define as 4 tabelas cacheadas (produtos, posicoes_estoque, lotes, tarefas)
  - src/pages/ModoOffline.tsx:111 — `await supabase.from(table.table).select(table.select)` continua sem `.limit()`
  - Grep por 'getCachedData\|wms-cache-' em src/: só aparece em src/pages/ModoOffline.tsx e src/hooks/useOfflineCache.ts — nenhuma tela de estoque, picking ou recebimento lê o cache

### V10. Fornecedores sem cadastro: só texto livre em lotes.fornecedor

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Não há tabela de fornecedores em migration (as edges usam 'suppliers', que não existe). As telas /fornecedores e /fornecedores-avancado derivam dados de lotes.fornecedor (texto) e fornecedor_scores. SuppliersPage e SupplierDetailPage são placeholders de 15 linhas não roteados.
- **O que falta:**
  - UI de fornecedores (FornecedoresAvancado, RelatorioFornecedores) continua sem usar a tabela suppliers; deriva de lotes/eventos_triagem/fornecedor_scores
  - Nenhuma tela permite cadastrar/editar fornecedor na tabela suppliers
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:19-27,92,96-97 CREATE TABLE public.suppliers (com ENABLE RLS e GRANT) — a tabela que antes não existia agora existe, criada pelo commit 79577c0 (#138)
  - supabase/functions/batch-import/index.ts:205-210 agora consulta essa tabela suppliers real (antes apontava para tabela inexistente)
  - src/services/fornecedorScoreService.ts:70,79,164,190 e src/hooks/useFornecedores.ts continuam derivando de lotes/eventos_triagem/fornecedor_scores — a UI de fornecedores (FornecedoresAvancado, RelatorioFornecedores) NÃO usa a nova tabela suppliers; continua sem cadastro de fornecedor pela UI

### V11. Rota /ajustes (AjustesEstoque) sem entrada de menu nem link

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Ajustes de estoque estão roteados mas nenhum item de sidebar ou navigate leva à tela; a única ocorrência da string é o path de SEO dentro da própria página.
- **O que falta:**
  - Adicionar item /ajustes ao grupo Movimentação em sidebarNavData.ts
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:266 — `path="ajustes"`
  - src/components/layout/sidebar/sidebarNavData.ts:100-113 — grupo "Movimentação" (9 itens: /movimentacao, /armazenamento, /picking, /putaway, /ondas, /recebimento, /expedicao, /transportadoras, /enderecamento) continua sem /ajustes
  - grep -rn '"/ajustes"' src --include=_.tsx --include=_.ts → única ocorrência é src/pages/AjustesEstoque.tsx:177 (prop SEO), nenhum link/navigate

### V12. Rota /conferencia existe mas nenhum menu ou link leva até ela; item 'Conferência' do sidebar aponta para /recebimento

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A tela ConferenciaRecebimento só é alcançável digitando a URL. No sidebar vivo o item 'Conferência' repete o path /recebimento (mesmo de 'Receber'), e o único navigate interno usa o caminho quebrado /recebimento/conferencia/:id.
- **O que falta:**
  - sidebarNavData.ts:111 ainda leva o item de menu 'Conferencia' para /recebimento (a lista), nunca para ConferenciaRecebimento; acesso por menu a tela de conferencia continua inexistente.
- **Evidência no HEAD:**
  - src/components/layout/sidebar/sidebarNavData.ts:60 — `{ path: "/recebimento", ..., label: "Receber" }` e :111 — `{ path: "/recebimento", icon: Scan, label: "Conferência" }` — ainda duplicados, ambos apontando para /recebimento (não para a tela de conferência)
  - src/features/receiving/pages/RecebimentoPage.tsx:434 — `navigate(`/recebimento/conferencia/${item.id}`)` já não cai mais em 404: a rota `recebimento/conferencia/:id` existe (src/routes/wmsRoutes.tsx:122) desde o PR #195
  - grep -rn '"/conferencia"' src (fora de routes) → só rótulo residual em src/components/common/Breadcrumbs.tsx:32 ('/conferencia': 'Conferência'); não há mais rota bare `path="conferencia"` em wmsRoutes.tsx — a página de conferência hoje só é alcançada via /recebimento/:id ou /recebimento/conferencia/:id (parametrizadas), nunca pelo item de menu 'Conferência'

### V13. Rotas /triador e /formulario-triagem sem nenhuma entrada de menu ou link na UI

- **Hoje (37217c6):** **PARCIAL** · confiança media
- **Problema:** DashboardTriador e FormularioTriagem estão roteados mas nada (sidebar, cards, navigate, Link) aponta para eles; só acessíveis por URL manual. Os fluxos que deveriam levar lá usam /triagem/:id (inexistente).
- **O que falta:**
  - DashboardTriador (/triador) continua sem qualquer link/menu/navigate no codigo - so acessivel por URL manual.
  - A rota bare /formulario-triagem (sem :id) tambem continua sem link direto; o componente FormularioTriagem so e alcancado via /triagem/:id.
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:310 — `path="triador"` e :320 — `path="formulario-triagem"` continuam roteadas
  - grep -rn '"/triador"' src (fora de routes) → nenhum resultado: /triador continua sem qualquer link, navigate ou item de sidebar apontando para ele
  - grep -rn '"/formulario-triagem"' src (fora de routes) → nenhum resultado: o caminho bare também não tem link direto

### V14. agv-dispatch e tabelas agv_devices/agv_missions prontos, com RLS, sem nenhuma UI

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A migration cria agv_devices e agv_missions com RLS e policies, e agv-dispatch aloca AGV e cria missão. Nenhuma rota, tela, hook ou chamada no src usa AGV (grep 'agv' só em types.ts). Backend pronto sem UI.
- **O que falta:**
  - Nenhuma rota, tela, hook ou service no src usa AGV
  - agv-dispatch sem chamador (nem cron, nem workflow, nem outra edge)
- **Evidência no HEAD:**
  - supabase/migrations/20260723153520_cbc1631c-2a8f-43fe-832b-18563a710c15.sql:35 CREATE TABLE agv_missions, :59 GRANT, :61 ENABLE RLS, :63-66 policies
  - supabase/functions/agv-dispatch/index.ts existe; lógica em supabase/functions/_shared/agv.ts com teste _shared/agv_test.ts
  - grep -rli agv src => só src/integrations/supabase/types.ts
