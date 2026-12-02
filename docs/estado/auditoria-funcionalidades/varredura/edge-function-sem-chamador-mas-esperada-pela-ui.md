# Edge Functions sem chamador esperadas pela UI

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 6 vieram da varredura de 20/11 e foram reconferidos no HEAD; 5 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 11.

### V1. Pagamentos (Stripe, PIX, boleto, payment, invoice) sem UI, tabelas inexistentes e sem checagem de usuário

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Não há tela de cobrança no src (grep stripe/pix/boleto vazio). pix-generate, boleto-generate, payment-create e invoice-generate gravam em pix_payments, boletos, payments e invoices, nenhuma criada em migration. pix-generate usa chave fallback fixa 'estoki@empresa.com.br'. create-payment-intent e create-subscription chamam Stripe com STRIPE_SECRET_KEY sem validar Authorization (só rate limit). boleto devolve pdf_url '/api/boleto/<id>/pdf', que não existe.
- **O que falta:**
  - Nenhuma tela de cobrança em src/ chama essas edges
  - Tabelas pix_payments, boletos, payments, invoices não existem em nenhuma migration
  - pix-generate mantém chave PIX fallback fixa (index.ts:69)
  - boleto devolve pdf_url para rota inexistente (index.ts:89); invoice-generate devolve URL example.com (index.ts:71)
  - create-payment-intent e create-subscription chamam Stripe sem validar usuário/role (só rate limit); verify_jwt padrão aceita a anon key pública do bundle
- **Evidência no HEAD:**
  - supabase/functions/pix-generate/index.ts:69 ainda faz `Deno.env.get("PIX_KEY") \|\| "estoki@empresa.com.br"` e :84 grava em .from("pix_payments")
  - supabase/functions/boleto-generate/index.ts:65 .from("boletos") e :89 pdf_url `/api/boleto/${boletoId}/pdf`
  - supabase/functions/payment-create/index.ts:40 .from("payments"); supabase/functions/invoice-generate/index.ts:45 .from("invoices") e :71 pdf_url `https://invoices.example.com/...` (placeholder)

### V2. 13 wrappers report-* e a função reports sem nenhum chamador em todo o repositório

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** report-custom, report-daily, report-export-excel, report-export-pdf, report-inventory, report-inventory-accuracy, report-monthly, report-picking-performance, report-receiving, report-shipping, report-supplier-performance, report-turnover, report-weekly (todos corrigidos nos commits 602f804/52fe7d7 para delegar via fetch a reports) e a própria reports não têm nenhum chamador: não aparecem em src/ (grep pelos 13 nomes e por 'functions/v1/reports' não encontra nada), não são chamados por nenhuma ou
- **O que falta:**
  - Ligar a tela /relatorios (ou RelatoriosAgendados) a essas edges, ou documentar que são só infraestrutura para uso futuro — hoje é código morto de ponta a ponta
- **Evidência no HEAD:**
  - supabase/functions/report-daily/index.ts:33-39 (fetch para functions/v1/reports)
  - grep -rn "report-export-pdf\\|report-custom\\|report-daily\\|..." src/ → nenhuma ocorrência (fora de i18n)
  - grep -rn "functions/v1/reports" src/ → nenhuma ocorrência

### V3. Cotação de frete e etiqueta de transportadora sem tela

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Não há UI que chame carrier-quote, carrier-quote-correios, carrier-label, shipping-label ou calculate-shipping. carrier-label grava em shipping_labels e carrier-track lê shipments, tabelas sem migration. carrier-book e carrier-cancel são eco.
- **O que falta:**
  - carrier-quote, carrier-quote-correios, carrier-label, shipping-label, calculate-shipping, carrier-book, carrier-cancel continuam sem UI/chamador
  - Tabela shipping_labels ainda inexistente em migrations
- **Evidência no HEAD:**
  - grep -rn "carrier-quote\|carrier-quote-correios\|carrier-label\|shipping-label\|calculate-shipping\|carrier-book\|carrier-cancel" src/ → nenhum chamador em nenhum caso
  - supabase/functions/carrier-label/index.ts:26 .from("shipping_labels")
  - grep -rln "shipping_labels" supabase/migrations/*.sql → sem resultado (tabela ainda não existe)

### V4. Funções OpenAI (ai-classify/completion/embedding/summarize/translate) sem chamador, sem checagem de chave e modelo escolhido pelo cliente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Chamam api.openai.com com OPENAI_API_KEY, mas não verificam a chave nem response.ok (devolvem 200 com embedding/response undefined); model e maxTokens vêm do body (custo controlado pelo chamador); sem rate limit; nenhum chamador em src. Não há tabela vetorial (pgvector) para os embeddings.
- **O que falta:**
  - Nenhuma das 5 funções verifica OPENAI_API_KEY ausente nem response.ok
  - model/maxTokens livres em ai-completion e ai-embedding (custo controlado pelo chamador)
  - Sem chamador em src
  - Sem tabela vetorial para embeddings
- **Evidência no HEAD:**
  - supabase/functions/ai-embedding/index.ts:15 const { text, model = 'text-embedding-ada-002' } = v.data
  - supabase/functions/ai-embedding/index.ts:25-29 return embedding sem checar response.ok nem Deno.env.get('OPENAI_API_KEY')
  - supabase/functions/ai-completion/index.ts:15 model = 'gpt-3.5-turbo', maxTokens = 1000 vindos do body (livre)

### V5. Marketplaces reais (Mercado Livre, Amazon, iFood, Rappi) sem nenhum chamador nem agendamento

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** As funções fazem fetch real às APIs, mas chamada_em é 0 em src, migrations, outras edges e CI; não há cron. ROADMAP lista a integração como não feita.
- **O que falta:**
  - O caller é só o botão manual 'Testar conexão' (ações de leitura/teste); sync_products/sync_inventory/update_stock continuam sem chamador algum
  - Sem cron.schedule nem pg_net para rodar sincronização periódica
  - Credenciais ficam só em useState do componente (IntegrationsPage.tsx:88), sem persistência nem renovação de token entre sessões
  - Feature flag integration.mercado_livre continua morta (nunca lida em src/)
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:25-85 lista as 6 integrações (SAP/TOTVS/Amazon/ML/iFood/Rappi) com formulário de credenciais
  - src/pages/admin/IntegrationsPage.tsx:94-139 handleTest() chama supabase.functions.invoke(def.fn, {body}) com a action de teste (list_catalog_items/list_items/get_merchants/get_stores) — chamador real agora existe, rota /admin/integracoes (base_fatos_head.md:14)
  - base_fatos_head.md:185-190 integration-amazon/ifood/mercado-livre/rappi/sap/totvs agora têm 'src: 1, ci_config: 1' (antes 0 chamadores)

### V6. auth-verify-email implementa verifyOtp real, mas a tela de verificação de email não a chama

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** auth-verify-email (corrigida no commit 602f804) chama supabase.auth.verifyOtp com o token recebido e devolve 422 em token inválido — lógica correta. Mas src/pages/auth/VerifyEmail.tsx (a página da rota /auth/verify-email) é só uma tela estática de 'verifique seu email': não lê token da URL, não chama supabase.auth.verifyOtp nem invoca a edge. Nenhum outro arquivo em src/ referencia auth-verify-email.
- **O que falta:**
  - VerifyEmail.tsx precisa ler o token_hash da URL e chamar supabase.auth.verifyOtp (ou a edge) para o fluxo de confirmação de email funcionar de ponta a ponta
- **Evidência no HEAD:**
  - supabase/functions/auth-verify-email/index.ts:26-29 (supabase.auth.verifyOtp)
  - src/pages/auth/VerifyEmail.tsx:1-37 (sem leitura de token, sem chamada à edge ou ao client auth)
  - grep -rn "auth-verify-email" src/ → nenhuma ocorrência

### V7. cancel-order com guarda de estado real, mas a tela de pedidos nunca chama a edge

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** cancel-order (supabase/functions/cancel-order/index.ts:21-72) lê orders, bloqueia cancelamento quando status já é 'enviado'/'cancelado' e grava observações com motivo/autor — lógica real e tabela correta (orders existe em supabase/migrations). Mas o fluxo de cancelamento do kanban em produção não passa por ela: OrdersPage.tsx:134 chama orderService.updateStatus(id, status) (src/services/orderService.ts:78-82), que faz supabase.from('orders').update({status}) direto, sem checar estados finais nem
- **O que falta:**
  - OrdersPage precisa chamar a edge cancel-order (ou orderService precisa replicar a guarda de estado final + log de motivo) para a regra valer em produção
- **Evidência no HEAD:**
  - supabase/functions/cancel-order/index.ts:21 (const FINAIS = new Set(["enviado","cancelado"]))
  - supabase/functions/cancel-order/index.ts:50-58 (bloqueio de recancelamento)
  - src/pages/orders/OrdersPage.tsx:134 (orderService.updateStatus(id, status))

### V8. generate-pick-list e generate-putaway-list sem UI; pick-list depende de location_stock inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Gerar lista de separação/armazenagem é fluxo central de WMS, mas nenhuma tela chama as edges e nenhum arquivo do src (fora types.ts) lê pick_orders/putaway_orders. generate-pick-list lê location_stock, que não existe em migration nem em types.ts, e falharia.
- **O que falta:**
  - Nenhuma tela/hook chama as duas edges
  - location_stock não existe em migration: generate-pick-list e stockService.ts:74-85 falhariam
  - Nenhum código do src lê pick_orders/putaway_orders
- **Evidência no HEAD:**
  - supabase/functions/generate-pick-list/index.ts:26 .from("location_stock") e :55 insert em pick_orders
  - supabase/functions/generate-putaway-list/index.ts:20,29 .from("locations") e :41 insert em putaway_orders
  - grep location_stock em supabase/migrations => 0; em src => src/services/stockService.ts:74,81,85 e types.ts

### V9. notify-slack e notify-user com lógica real, mas sem nenhum chamador no repositório

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** As duas edges foram corrigidas de verdade (notify-user grava em notificacoes, a tabela real lida por src/services/notificacaoService.ts; notify-slack posta no SLACK_WEBHOOK_URL). Nenhuma outra edge function do repositório as chama (grep em supabase/functions/*/index.ts não encontra 'notify-slack' nem 'notify-user' fora dos próprios arquivos) e nenhuma tela em src/ as invoca. Nenhum alerta (alert-stock-low, alert-pending-orders, alert-expiration) dispara notificação ao usuário ou ao Slack depois
- **O que falta:**
  - Ligar notify-user/notify-slack a algum fluxo real (ex.: chamar notify-user ao final de alert-stock-low/alert-pending-orders, ou da UI ao criar pedido/triagem)
- **Evidência no HEAD:**
  - supabase/functions/notify-user/index.ts:42-54 (insert em notificacoes, correto)
  - supabase/functions/notify-slack/index.ts:48-56 (fetch no webhook, correto)
  - grep -rln "notify-slack\\|notify-user" supabase/functions/*/index.ts → só os próprios arquivos

### V10. print-label e upload-image corrigidos para as tabelas/bucket certos, mas as telas que motivaram a correção não os chamam

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** print-label (commit 602f804) lê produtos/posicoes_estoque corretamente; upload-image (commit 37217c6) usa o bucket triagem-fotos citando literalmente 'src/hooks/useTriagemFotos.ts' como motivo da correção. Nenhuma das duas é chamada: a tela /etiquetas (src/pages/Etiquetas.tsx) gera o PDF client-side via generateLotePDF/generateEntregaPDF (src/components/etiquetas/pdfGenerators) sem invocar print-label; useTriagemFotos.ts faz upload direto com supabase.storage.from("triagem-fotos").upload(...) (l
- **O que falta:**
  - Decidir se print-label/upload-image devem substituir a geração/upload client-side (centralizando regra/limites no servidor) ou remover as edges órfãs
- **Evidência no HEAD:**
  - supabase/functions/print-label/index.ts:9-13 (comentário cita o catálogo real, mas sem chamador)
  - src/pages/Etiquetas.tsx:48,242 (generateLotePDF/generateEntregaPDF, geração local)
  - supabase/functions/upload-image/index.ts:9-11 (comentário cita useTriagemFotos.ts como motivo)

### V11. metrics (endpoint Prometheus) sem consumidor: nenhum scraper configurado e o painel usa backend-health

- **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **Problema:** /admin/saude-backend (BackendHealthPage) chama backend-health, não metrics. Não há configuração Prometheus/Grafana no repo, fora docs e .env.example. O mesmo problema de verify_jwt com METRICS_TOKEN se aplica.
- **O que falta:**
  - No repo não há consumidor de metrics; um scraper externo ao repo não foi verificado
  - Bearer METRICS_TOKEN provavelmente barrado pelo gateway antes de a função rodar; não verificado com request real
- **Evidência no HEAD:**
  - src/pages/admin/BackendHealthPage.tsx:127 - o painel /admin/saude-backend chama backend-health, não metrics
  - supabase/functions/metrics/index.ts:1-7 (scrape Prometheus com Bearer METRICS_TOKEN) e :40 (comparação com METRICS_TOKEN)
  - grep de 'functions/v1/metrics' e de invoke('metrics') em src, supabase e .github: zero
