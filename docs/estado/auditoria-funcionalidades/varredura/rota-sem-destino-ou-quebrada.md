# Rotas quebradas ou sem destino

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 18 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 7.

### V1. /formulario-triagem sem :id fica em spinner infinito

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **Desfecho:** ENCERRADO (ja estava na main): `FormularioTriagem.tsx:137-140` zera `loadingTriagem` quando nao ha `:id` e `wmsRoutes.tsx:348` redireciona `/formulario-triagem` para `/triagem`.
- **Problema:** loadingTriagem inicia true e carregarTriagem retorna antes de setLoadingTriagem(false) quando id é undefined (rota 'formulario-triagem' não tem parâmetro). A tela renderiza Loader2 para sempre.
- **O que falta:**
  - A tentativa de correção F033 (commit fa53520) virou código morto: nunca é alcançada por causa da ordem dos early-returns (loadingTriagem é checado antes de !id, e loadingTriagem nunca é zerado no caminho sem id)
  - Na prática o spinner infinito em /formulario-triagem continua idêntico ao achado original
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:65 loadingTriagem ainda useState(true)
  - src/features/quality/pages/FormularioTriagem.tsx:90 useEffect: if (!id) return; ainda sai sem chamar setLoadingTriagem(false)
  - src/features/quality/pages/FormularioTriagem.tsx:249-257 if (loadingTriagem \|\| triagensLoading) retorna o spinner — essa checagem vem ANTES do novo bloco if (!id)

### V2. Breadcrumb gera link para /admin (segmento intermediário) que não tem rota

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** CORRIGIDO em 07/12: `src/routes/adminRoutes.tsx` ganhou `<Route path="admin" element={<Navigate to="/admin/usuarios" replace />} />` - o crumb "Administracao" e a URL digitada `/admin` deixam de cair no 404.
- **Problema:** Breadcrumbs monta href acumulado por segmento; em /admin/usuarios, /admin/roles etc. o crumb 'Administração' vira link para /admin, caminho sem rota (adminRoutes só define admin/<sub>). Clique leva ao 404.
- **O que falta:**
  - Não há rota index para /admin nem checagem no Breadcrumbs antes de gerar o href; o defeito descrito continua idêntico
- **Evidência no HEAD:**
  - src/components/common/Breadcrumbs.tsx:94-108 — `accumulatedPath += `/${segment}`` e `href: isLast ? undefined : accumulatedPath` continuam incondicionais, sem checar se a rota intermediária existe
  - src/routes/adminRoutes.tsx:27-183 (grep `path="admin...` e `path="admin"`) — só rotas `admin/<sub>`, nenhum `path="admin"` (index) existe; confirmado também ausência em src/App.tsx e nos demais arquivos de rotas
  - em /admin/usuarios (ou qualquer admin/<sub>) o crumb 'Administração' ainda vira link para /admin, que não tem Route

### V3. Specs E2E testam /wms/inventory, rota que não existe, e passam por regex de URL

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** CORRIGIDO em 07/12: os specs passaram a usar `/inventory` (rota real) e `/configuracoes` no lugar de `/settings`, que nao tem rota.
- **Problema:** auth-flow e auth-navigation navegam para /wms/inventory e verificam só que a URL contém 'inventory'. A rota real é /inventory: wmsRoutes monta path="inventory" sob "/". /wms/inventory cai no NotFound e mantém a URL, então o assert passa sem a página carregar. auth-navigation também testa /admin e /settings, que não estão no inventário de rotas.
- **Evidência no HEAD:**
  - tests/e2e/auth-flow.spec.ts:12-13 `page.goto("/wms/inventory")` seguido de `expect(page).toHaveURL(/inventory/)`
  - tests/e2e/auth-navigation.spec.ts:48 `protectedRoutes = ["/admin", "/settings", "/wms/inventory"]`; :60-61 e :67 goto('/wms/inventory') + toHaveURL(/.*inventory/)
  - src/routes/wmsRoutes.tsx:350 `path="inventory"` — a rota real continua sendo /inventory, não /wms/inventory

### V4. carrier-track documentado como GET com query, mas a função lê corpo JSON

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** CORRIGIDO em 07/12: GET converte `?codigo=&transportadora=` para o schema e responde como o contrato documenta. Segue PARCIAL: so Correios tem rastreio real; demais transportadoras usam o caminho de indisponivel.
- **Problema:** O spec define GET com ?codigo=&transportadora=. A função faz req.json() e espera tracking_number/carrier, então um GET sem corpo cai no catch. Sem credenciais dos Correios, a função ainda devolve eventos simulados fixos.
- **O que falta:**
  - Mesmas de antes: nenhuma transportadora além de 'correios' tem busca real, mesmo com credenciais
- **Evidência no HEAD:**
  - public/openapi.json:2835-2863 — /carrier-track ainda é GET com query params `codigo` e `transportadora`
  - supabase/functions/carrier-track/index.ts:15,25 — ainda faz `req.json()` e lê `tracking_number`/`carrier` do corpo
  - supabase/functions/carrier-track/index.ts:34 — condição `(carrier ?? '').toLowerCase() === 'correios' && hasCredentials()` continua; qualquer outra transportadora cai no bloco de eventos simulados fixos (linhas 45-71)

### V5. CSP do index.html bloqueia o Swagger UI do /admin/api

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Desfecho:** ENCERRADO: nao existe mais `Content-Security-Policy` em `index.html`, `vercel.json` ou `public/_headers` (nada bloqueia o CDN) e `ApiPortalPage.tsx` ganhou estado de erro visivel quando o script do Swagger falha.
- **Problema:** ApiPortalPage carrega o CSS e o JS do Swagger de cdn.jsdelivr.net, mas a CSP do index.html não lista jsdelivr em script-src nem em style-src. O navegador bloqueia os dois e o portal fica vazio. A página também não tem estado de erro para falha do CDN.
- **O que falta:**
  - Comportamento real no navegador (bloqueio efetivo) continua não verificado nesta auditoria estática — depende de teste em runtime/produção
- **Evidência no HEAD:**
  - src/pages/admin/ApiPortalPage.tsx:7-8 — SWAGGER_CSS/SWAGGER_JS continuam em https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/...
  - index.html:43 — script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.supabase.co https://cdn.gpteng.co (sem jsdelivr); style-src 'self' 'unsafe-inline' https://fonts.googleapis.com (sem jsdelivr)
  - src/pages/admin/ApiPortalPage.tsx:44-49 — script.onload=boot definido, mas sem onerror para falha de carregamento/CSP

### V6. SEO canonical de 3 páginas aponta para URLs sem rota (/operacional, /kpis, /offline); sitemap publica /kpis

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Desfecho:** CORRIGIDO em 07/12: paths alinhados as rotas reais (`/monitor`, `/kpis-operacionais`, `/modo-offline`); `public/sitemap.xml` ja publica apenas `/` e `/auth`.
- **Problema:** O componente SEO monta `url = BASE_URL + path` para canonical/og:url. OperationalMonitorPage (rota /monitor) declara /operacional, KPIsPage (rota /kpis-operacionais) declara /kpis, ModoOffline (rota /modo-offline) declara /offline. public/sitemap.xml lista https://estoki.app/kpis. Buscadores e compartilhamentos recebem URLs que caem no 404.
- **O que falta:**
  - Os 3 paths passados ao componente SEO (/operacional, /kpis, /offline) continuam divergentes das rotas reais — canonical/og:url aponta para URL que dá 404 em quem seguir o link
- **Evidência no HEAD:**
  - src/features/analytics/pages/OperationalMonitorPage.tsx:370 — ainda `path="/operacional"` (rota real é `monitor`, src/App.tsx:49)
  - src/features/analytics/pages/KPIsPage.tsx:163 — ainda `path="/kpis"` (rota real `kpis-operacionais`, src/routes/analyticsRoutes.tsx:33)
  - src/pages/ModoOffline.tsx:176 — ainda `path="/offline"` (rota real `modo-offline`, src/routes/featureRoutes.tsx:267)

### V7. Scanner leva a /estoque?posicao=, mas EstoquePage ignora o parâmetro

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Desfecho:** CORRIGIDO em 07/12: Scanner manda lote para `/lotes?lote=<id>` e `Lotes.tsx` filtra por `l.id`; `EstoquePage` lia `?posicao=` so no estado inicial e agora aplica tambem com a pagina ja montada.
- **Problema:** Ao ler uma posição, Scanner navega para /estoque?posicao=…; EstoquePage não lê searchParams, então abre a lista sem filtro. Ao ler um lote, navega para /triagem/<lote_id>, rota inexistente e com id de entidade errada.
- **O que falta:**
  - EstoquePage não lê ?posicao=, filtro do scanner por posição não aplica nada
  - Navegação do Scanner por resultado tipo 'lote' manda id de lote para rota que espera id de triagem
- **Evidência no HEAD:**
  - src/pages/Scanner.tsx:81-93 handleNavigate: 'posicao' continua navegando para /estoque?posicao=... ; 'lote'/'triagem' continuam navegando para /triagem/${result.id}
  - grep 'searchParams\|posicao' em src/features/inventory/pages/EstoquePage.tsx: nenhum resultado — página continua sem ler o parâmetro
  - src/routes/wmsRoutes.tsx:106-112 rota 'recebimento/:id' agora existe (carrega ConferenciaRecebimento) — resolve a lacuna antiga de que /recebimento/${id} não tinha rota
