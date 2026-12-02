# Plano de 200 etapas (navegação e usabilidade) — 5 · Testes e validação de navegação (U-151 a U-170)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 3        | 17         | 0                |

Etapas de `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md` cuja ação ou aceite **não** está implementada no HEAD.

### U-151. U-151 · Teste unitário do Voltar com e sem histórico

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:432` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum teste unitário cobre os 3 caminhos de BackButton.tsx
  - não existe hook dedicado useBackNavigation — lógica fica inline no componente
- **Evidência no HEAD:**
  - src/components/molecules/navigation/BackButton.tsx:29-49 — lógica real de 3 caminhos (idx>0, rota-pai, fallback) existe, mas não há hook `useBackNavigation`; a lógica fica inline no próprio componente.
  - Busquei `find src -iname '*useBackNavigation*'` — nenhum arquivo.
  - Busquei `find src -ipath '*__tests__*' -iname '*back*'` — nenhum teste; listagem completa de `__tests__` do repo (grep acima) não tem nenhum arquivo de BackButton.

### U-152. U-152 · Teste do breadcrumb para rota :id

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:434` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum teste renderiza /recebimento/abc-123 e verifica a trilha Início › Recebimento › <título> ou o fallback 'Detalhes'
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:100-103 — regra real: `if (segment.length > 20 && !routeLabels[accumulatedPath]) label = 'Detalhes'`.
  - Existem dois arquivos `Breadcrumbs.tsx` (`src/components/common/` e `src/components/layout/`); nenhum tem pasta `__tests__`.
  - Listagem completa de `__tests__` do repo (via find) não contém nenhum `Breadcrumbs*.test.tsx`.

### U-153. U-153 · E2E: Voltar em cada fluxo multi-etapa

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:436` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - falta cenário de voltar dentro de um fluxo multi-etapa (ex.: /recebimento/conferencia/:id com 2 etapas internas), hoje só há goBack entre rotas distintas
- **Evidência no HEAD:**
  - tests/e2e/wms-flow.spec.ts:139-156 — existe teste `goBack`, mas é navegação entre PÁGINAS (`/picking` → `/expedicao` → `page.goBack()` → assere URL `/picking`), não etapas dentro de um formulário/wizard.
  - `grep -rn goBack tests/e2e/` só retorna essa única ocorrência, em `wms-flow.spec.ts:156`.
  - Não há nenhum spec navegando em `/recebimento/conferencia/:id`, avançando 2 etapas e dando `goBack()` duas vezes.

### U-154. U-154 · E2E: alteração não salva bloqueia a saída

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:438` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum spec E2E preenche um formulário, navega para outro item de menu e verifica o diálogo de confirmação de saída (LeaveGuard/UnsavedChangesDialog)
- **Evidência no HEAD:**
  - src/components/common/LeaveGuard.tsx existe e é usado em `FormularioTriagem.tsx`, `ConferenciaRecebimento.tsx` e `Configuracoes.tsx` (grep confirmado).
  - `grep -rln 'LeaveGuard\|Sair sem salvar\|UnsavedChanges' tests/e2e/` — nenhum resultado em `tests/e2e/`.

### U-155. U-155 · E2E: nenhuma rota do menu dá 404

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:440` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta arquivo que derive ROUTES do menu/sidebar em tempo de teste, para não divergir manualmente.
- **Evidência no HEAD:**
  - tests/e2e/routes-smoke.spec.ts:11-46 — comentário próprio diz 'Lista derivada de src/routes/*.tsx + src/App.tsx' e o array `ROUTES` é hardcoded manualmente, exatamente como o item descreve como problema.
  - `find src -iname 'routeMeta*'` — nenhum arquivo `routeMeta.ts` existe no repo.
  - `grep -n 'sidebarNavData\|routeMeta' tests/e2e/routes-smoke.spec.ts` — zero ocorrências.

### U-156. U-156 · E2E: deep link autenticado volta ao destino após login

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:442` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta cenário: acessar rota protegida com parâmetro (ex. /recebimento/conferencia/:id) sem sessão → login → assert URL final igual à original.
- **Evidência no HEAD:**
  - tests/e2e/auth-navigation.spec.ts:4-11 — testa só que `/dashboard` sem sessão redireciona para `/auth`; não testa o retorno à URL original após logar.
  - Lido o arquivo completo (69 linhas): os 4 testes existentes são redirect-para-login, login/logout via sidebar, bloqueio de rotas protegidas e persistência de sessão após reload — nenhum reproduz abrir `/recebimento/conferencia/:id` sem sessão, logar, e assertar URL final igual à pedida.

### U-157. U-157 · E2E: estado de aba e filtro sobrevive a reload

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:444` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum spec seleciona aba em /recebimento, recarrega e verifica que a aba/filtro é restaurada da URL.
- **Evidência no HEAD:**
  - src/features/receiving/pages/RecebimentoPage.tsx:8,77 — usa `useSearchParams` (estado de aba/filtro potencialmente na URL), mas isso é a implementação, não o teste.
  - `grep -rln 'page.reload' tests/e2e/` só encontra `auth-navigation.spec.ts` (persistência de SESSÃO) e `auth-flow.spec.ts` — nenhum reload em `/recebimento` testando aba ativa.

### U-158. U-158 · E2E mobile: swipe-back e bottom nav

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:446` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum spec usa page.touchscreen ou simula swipe-from-edge sobre useSwipeBack.ts nos projetos Mobile Chrome/Mobile Safari.
  - Nenhum spec testa toque nos itens da bottom nav sob o projeto mobile.
- **Evidência no HEAD:**
  - playwright.config.ts:52-59 — já existem projetos mobile `Mobile Chrome`/`Mobile Safari` com `devices['Pixel 5']` e `devices['iPhone 12']` (não exatamente 'Pixel 7', mas equivalente).
  - src/hooks/useSwipeBack.ts:1-44 — implementação real existe (swipe de borda esquerda ≤30px, delta>80px navega -1).
  - `grep -rln 'swipe\|touchscreen\|Pixel' tests/e2e/` — zero ocorrências dentro de `tests/e2e/`, só no `playwright.config.ts`.

### U-159. U-159 · a11y-smoke cobre as telas de navegação

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:448` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Adicionar '/triagem' e '/recebimento/conferencia/:id' (rota existente conforme base_fatos_head.md linha 81) a PRIVATE_ROUTES.
- **Evidência no HEAD:**
  - tests/e2e/a11y-smoke.spec.ts:9-14,21 — comentário diz explicitamente que `/auth/login` 'voltou a ser auditada depois do ajuste de contraste da E-170' e `PUBLIC_ROUTES = ['/', '/auth', '/auth/login']`: a exclusão por contraste já foi removida (parte do pedido do item já feita).
  - tests/e2e/a11y-private.spec.ts:43-60 — existe um segundo sweep de a11y cobrindo rotas privadas, incluindo `/recebimento` e `/picking`, com gate duro de marcação e burndown de contraste.
  - `PRIVATE_ROUTES` (a11y-private.spec.ts:43-60) NÃO inclui `/triagem` nem `/recebimento/conferencia/:id`.

### U-160. U-160 · Teste de foco após troca de rota

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:450` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta spec que navegue pelo menu e assira document.activeElement dentro de #main-content.
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:98 — existe `id="main-content"` (o alvo de foco existe na marcação).
  - `grep -rln activeElement tests/e2e/ src` só retorna arquivos de implementação (`FocusTrap.tsx`, `useFocusReturn.ts`, `useTrapFocus.ts`, `a11y.ts`, `accessibility.ts`, `Sidebar.tsx`, `SidebarContent.tsx`) — nenhum em `tests/e2e/`.

### U-161. U-161 Teste de ordem de tabulação do shell

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:452` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar spec com 5 Tabs sucessivos a partir do body e assert da sequência completa do shell.
- **Evidência no HEAD:**
  - tests/e2e/a11y-smoke.spec.ts:54-66: único teste de Tab existente aperta Tab 1x e verifica foco no skip link → Enter → foco em #main-content; não há spec que pressione Tab 5 vezes a partir do body nem assertiva da sequência skip link → header → menu → conteúdo
  - busca por 'Tab.*Tab' e 'press("Tab")' em tests/: só esse arquivo tem Tab, nenhum outro spec de ordem de tabulação

### U-162. U-162 Guard de CI contra window.confirm e <a href> interno

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:454` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar regras no-restricted-globals para window.confirm e no-restricted-syntax para JSXAttribute href="/...".
- **Evidência no HEAD:**
  - eslint.config.js:1-51: arquivo completo lido, não existe regra 'no-restricted-globals' para confirm nem 'no-restricted-syntax' para JSXAttribute href interno
  - grep por 'no-restricted-globals\|no-restricted-syntax\|confirm' em eslint.config.js: 0 ocorrências

### U-163. U-163 Guard de CI contra <AppLayout> aninhado

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:456` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar regra no-restricted-imports bloqueando import de AppLayout fora dos arquivos permitidos.
- **Evidência no HEAD:**
  - eslint.config.js:1-51: arquivo completo lido, não existe regra 'no-restricted-imports' restringindo AppLayout fora de src/App.tsx ou src/components/layout
  - grep por 'no-restricted-imports\|AppLayout' em eslint.config.js: 0 ocorrências

### U-164. U-164 Telemetria de navegação ligada

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:460` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Chamar lib/init::initializeApp a partir de main.tsx (ou emitir page_view em useEffect de location.pathname em AppLayout.tsx) e remover o monkey-patch de history.pushState em analytics.ts:226-230.
- **Evidência no HEAD:**
  - src/config/analytics.ts:212-231: initPerformanceTracking() ainda faz monkey-patch de history.pushState (linhas 226-230) chamando analytics.pageView
  - src/lib/init.ts:38: initPerformanceTracking() só é chamado dentro de initializeApp() deste arquivo
  - src/main.tsx (lido completo): não importa initializeApp de '@/lib/init' nem de '@/config' — grep por 'init\|initializeApp' retorna só initSentry/initWebVitals, nenhuma chamada a lib/init

### U-165. U-165 KPI taxa de uso do Voltar por tela

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:462` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Instrumentar evento nav_back {from, to, origem} em BackButton.tsx, MobileNavigation.tsx (organisms), useSwipeBack.ts e useAppLayoutState.ts, usando o hook useTelemetry já existente (src/hooks/useTelemetry.ts) em vez de criar pipeline novo
  - Expor o evento no painel /admin/telemetria (src/pages/admin/AdminTelemetriaPage.tsx)
- **Evidência no HEAD:**
  - grep 'nav_back' em src/: 0 ocorrências
  - src/components/molecules/navigation/BackButton.tsx, src/components/layout/MobileNavigation.tsx, src/components/organisms/layout/MobileNavigation.tsx, src/hooks/useSwipeBack.ts, src/hooks/useAppLayoutState.ts existem no repo mas nenhum emite evento nav_back nem referencia painel /admin/telemetria para esse evento

### U-166. U-166 KPI tempo de tarefa por fluxo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:464` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Marcar flow_start/flow_step/flow_finish em triagem (FormularioTriagem.tsx), conferência (ConferenciaRecebimento.tsx) e picking, usando src/hooks/useTelemetry.ts, e calcular p50/p90 por etapa
- **Evidência no HEAD:**
  - grep 'flow_start\|flow_step\|flow_finish' em src/: 0 ocorrências
  - src/features/quality/pages/FormularioTriagem.tsx:84: `const [productivity, setProductivity] = useState({ itemsPerHour: 0, efficiency: 100 })` confirma que o estado é local e descartado, exatamente como o item descreve — nenhum evento de telemetria de tempo de tarefa é emitido

### U-167. U-167 KPI taxa de abandono por etapa

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:466` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Implementar funil flow_step → flow_finish por etapa, com corte por papel/dispositivo; bloqueado por U-166 (idx 355) ainda inexistente
- **Evidência no HEAD:**
  - grep 'flow_step\|flow_finish' em src/: 0 ocorrências (mesma base de evidência de U-166, pois o funil depende dos mesmos eventos)
  - src/features/quality/pages/FormularioTriagem.tsx e src/features/receiving/pages/ConferenciaRecebimento.tsx existem e têm múltiplas etapas de UI, mas nenhum evento de funil é emitido por elas

### U-168. U-168 KPI de navegação perdida: loops e beco sem saída

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:468` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Emitir nav_404 {path} em src/pages/NotFound.tsx:7-10 e nav_route_error {rota, mensagem} em src/components/common/RouteErrorBoundary.tsx, via src/hooks/useTelemetry.ts, com alerta a partir de 10x/dia
- **Evidência no HEAD:**
  - grep 'nav_404\|nav_route_error' em src/: 0 ocorrências
  - src/pages/NotFound.tsx e componente RouteErrorBoundary existem no repo (rota /* -> src/pages/NotFound.tsx confirmada em base_fatos_head.md:5), mas nenhum deles reporta evento de telemetria

### U-169. U-169 Heatmap e gravação de sessão nas 5 telas críticas

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:470` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Avaliar/escolher ferramenta de heatmap self-host e limitar o Sentry Replay (src/lib/sentry.ts:43-48) ou a nova ferramenta às 5 rotas citadas — hoje é all-or-nothing em 10% das sessões de produção
- **Evidência no HEAD:**
  - src/lib/sentry.ts:43-49: Sentry.replayIntegration({ maskAllText: true, blockAllMedia: true }) com replaysSessionSampleRate: 0.1 já existe, mas é global (aplica a toda a app em PROD), sem nenhuma lógica que limite a captura às rotas /recebimento, /triagem, /picking, /estoque, /hub
  - grep 'heatmap' em docs/: só aparece no próprio PLANO_200_ETAPAS_UX_NAVEGACAO.md e em docs/agentes/regras-dominio.md (referência à etapa), sem doc de avaliação de ferramenta de heatmap
  - grep 'heatmap' em src/: ocorrências são todas de um recurso de visualização de ocupação de estoque (OcupacaoToolbar.tsx, RackView.tsx, EstoqueMapaTab.tsx), não relacionadas a heatmap de cliques/UX

### U-170. U-170 A/B test de posição do Voltar

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:472` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar flag em feature_flags para variante de posição do Voltar e lógica de 2 variantes no componente de layout (src/components/organisms/layout/MobileNavigation.tsx), dependente de U-165/U-166 (idx 354/355) ainda inexistentes
- **Evidência no HEAD:**
  - src/lib/featureFlags.ts: serviço genérico de feature flags lido por completo — não há nenhuma flag nomeada para posição do botão Voltar nem lógica de variante header-only vs header+bottom
  - grep 'feature_flags' no repo: tabela existe (supabase/migrations/20251230000002_create_feature_flags_table.sql e 20261130090000_FLAGS_feature_flags.sql) e página admin (src/pages/admin/FeatureFlagsPage.tsx), mas nenhum uso aponta para teste A/B de navegação
  - nenhuma referência a U-166 (nav_back/tempo de tarefa) cruzada com uma flag de variante — a métrica necessária para medir o teste também não existe (ver U-165/U-166)
