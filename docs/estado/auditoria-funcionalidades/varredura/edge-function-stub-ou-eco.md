# Edge Functions stub (só ecoam a entrada)

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 30 vieram da varredura de 20/11 e foram reconferidos no HEAD; 2 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 32.

### V1. Edge merge-pdfs não mescla PDF: grava registro 'pending' e devolve URL example.com

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O comentário admite que o merge real exigiria uma biblioteca. A função só soma tamanhos, insere em merged_documents com status 'pending' (tabela sem CREATE em migrations) e devolve download_url para storage.example.com. Nenhum chamador em src.
- **O que falta:**
  - Continua sem lib de merge real de PDF
  - Continua sem tabela merged_documents criada em supabase/migrations/ (não verificado no banco)
  - Continua sem chamador em src/ ou outra edge function
- **Evidência no HEAD:**
  - supabase/functions/merge-pdfs/index.ts: comentário 'Nota: Para merge real seria necessário biblioteca PDF especializada' e 'Simular merge concatenando headers' (bloco acima de 'const mergedSize = pdfBuffers.reduce(...)')
  - supabase/functions/merge-pdfs/index.ts: await supabase.from("merged_documents").insert({ ... status: "pending" ... })
  - supabase/functions/merge-pdfs/index.ts: download_url: `https://storage.example.com/merged/${mergeId}/${outputFilename}`

### V2. Edges de contagem/inventário são eco e tabelas inventory_counts* sem consumidor

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** inventory-count, cycle-count, inventory-reconcile e inventory-batch-adjust só ecoam o payload ({success, function, ...v.data}) sem tocar no banco. As tabelas inventory_counts e inventory_count_items, criadas em migration, não têm leitor nem gravador.
- **O que falta:**
  - As 4 edge functions continuam sem acesso ao banco (apenas eco do payload validado)
  - Tabelas inventory_counts/inventory_count_items permanecem sem leitor ou gravador em todo o repo
- **Evidência no HEAD:**
  - supabase/functions/inventory-count/index.ts:8-29 — ainda só valida e retorna {success, function:'inventory-count', ...v.data}, sem tocar supabase.from(...)
  - supabase/functions/cycle-count/index.ts:8-29 — mesmo padrão eco
  - supabase/functions/inventory-reconcile/index.ts:8-29 — mesmo padrão eco

### V3. NF-e: cancelamento, carta de correção, distribuição e manifestação são eco e não têm UI

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** nfe-cancel, nfe-correct, nfe-distribution e nfe-manifest só retornam timestamp + entrada, sem SEFAZ e sem gravação. Não há tela ou botão para essas operações. A importação de NF-e na UI é feita no cliente (parseNFXML) e grava direto em nfe_documents.
- **O que falta:**
  - As 4 operações fiscais seguem como eco, sem integração com a SEFAZ, sem persistência e sem tela
- **Evidência no HEAD:**
  - supabase/functions/nfe-cancel/index.ts:17-24 - retorna {success, function, timestamp, ...v.data}, sem SEFAZ e sem gravação
  - supabase/functions/nfe-correct/index.ts:17-24 - mesmo eco
  - supabase/functions/nfe-distribution/index.ts:17-24 - mesmo eco

### V4. NF-e: nenhuma comunicação com SEFAZ; nfe-cancel/correct/distribution/manifest são eco

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Não há cliente SEFAZ, certificado ou webservice em supabase/functions nem em src. nfe-cancel, nfe-correct, nfe-distribution e nfe-manifest devolvem o input com success:true. O circuit breaker 'SEFAZ' e envConfig.integrations.nfe.certificatePath existem sem uso.
- **O que falta:**
  - Nenhum cliente SEFAZ/certificado A1 implementado
  - Variável de certificado continua em VITE_* (pública), inviável para armazenar certificado real
- **Evidência no HEAD:**
  - supabase/functions/nfe-cancel/index.ts:17-23, nfe-correct/index.ts:17-23, nfe-distribution/index.ts:17-23, nfe-manifest/index.ts:17-23 — todas devolvem {success:true, function:'<nome>', timestamp, ...v.data}, 29 linhas, nenhuma chamada de rede
  - grep -rn 'sefaz\|certificado\|pfx\|webservice' supabase/functions src: nenhuma ocorrência de cliente SEFAZ; src/lib/circuit-breaker.ts continua sendo o único hit do termo 'SEFAZ'
  - src/config/environment.ts ainda expõe nfe.certificatePath como variável VITE_* (pública)

### V5. Terceira implementação, src/hooks/useFeatureFlag.ts: stub sem fonte de dados e sem uso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O objeto flags é literal vazio, então o hook sempre devolve defaultValue. Nenhum arquivo o importa.
- **O que falta:**
  - Hook sempre devolve defaultValue (objeto flags nunca é populado)
  - Continua sem nenhum chamador em src
- **Evidência no HEAD:**
  - src/hooks/useFeatureFlag.ts:1-7: const flags: Record<string, boolean> = {}; (objeto literal vazio) idêntico ao achado antigo
  - grep -rln 'hooks/useFeatureFlag' src: nenhum resultado (sem importador)

### V6. Webhooks de entrada (stripe-webhook, webhook-receiver, carrier-webhooks, shipping-track-webhook) são eco, sem assinatura e inalcançáveis por terceiros

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** stripe-webhook não verifica stripe-signature e só ecoa o corpo. webhook-receiver, carrier-webhooks e shipping-track-webhook idem. Com verify_jwt padrão (só migrate-helper tem false), provedores externos sem JWT Supabase receberiam 401 no gateway, então os webhooks não funcionam nem como receptores.
- **O que falta:**
  - Nenhuma das quatro verifica assinatura do provedor (stripe-signature/HMAC)
  - Nenhuma persiste o evento nem altera estado (pagamento, rastreio, envio)
  - Sem verify_jwt=false no config.toml, provedores externos levam 401 no gateway (NÃO VERIFICADO com request real)
  - carrier-webhooks exige sessão de usuário, incompatível com chamada de transportadora
- **Evidência no HEAD:**
  - supabase/functions/stripe-webhook/index.ts:10-23 lê o corpo, valida GenericPayloadSchema e devolve `{success, function, timestamp, ...v.data}`; nenhuma leitura de stripe-signature; o client service_role criado em :13-16 não é usado
  - supabase/functions/webhook-receiver/index.ts:17-23 e supabase/functions/shipping-track-webhook/index.ts:17-23 mesmo eco
  - supabase/functions/carrier-webhooks/index.ts:19-27 exige usuário Supabase (auth.getUser) — transportadora externa nunca terá; :37-42 só ecoa validation.data

### V7. alert-monitor é stub de eco e sem disparo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Comentário '// alert-monitor implementation' e retorno do payload; nenhuma regra avaliada, nenhum agendamento.
- **O que falta:**
  - Nenhuma regra de alerta avaliada; sem agendamento; sem chamador
- **Evidência no HEAD:**
  - supabase/functions/alert-monitor/index.ts:1-36 — ainda tem o comentário '// alert-monitor implementation' (linha 20) e devolve só o payload validado; nenhuma regra avaliada
  - grep -rn 'alert-monitor' src/ supabase/migrations/ *.yml → nenhum chamador real (só o próprio contract.test.ts, que testa schema)

### V8. alert-productivity / alert-quality / alert-sla-breach são stubs de eco e sem disparo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Os três exigem JWT de usuário (getUser) — incompatível com execução agendada — e só devolvem o body validado. Nenhum alerta de produtividade, qualidade ou SLA é gerado.
- **O que falta:**
  - Exigem JWT de usuário (incompatível com cron); continuam só devolvendo o body validado, sem gerar nenhum alerta de produtividade/qualidade/SLA
- **Evidência no HEAD:**
  - supabase/functions/alert-productivity/index.ts:13-27 (ainda ANON_KEY + getUser, 401 sem usuário), :38-43 (eco do body)
  - supabase/functions/alert-quality/index.ts:13-27,38-43 — idêntico padrão
  - supabase/functions/alert-sla-breach/index.ts:13-27,38-43 — idêntico padrão

### V9. alert-productivity, alert-quality, alert-sla-breach e alert-monitor são eco

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Os três alert-* têm corpo idêntico (diff só no nome do schema): autenticam, validam e retornam {success, function, data: body}. alert-monitor retorna ...v.data. Nenhum calcula alerta. Sem chamador.
- **O que falta:**
  - Nenhuma das 4 funções calcula alerta nem tem chamador
  - alert-monitor saiu de produção só segundo o JSON de decisão; o fonte continua no repo
- **Evidência no HEAD:**
  - supabase/functions/alert-productivity/index.ts:37-46 - result = {success, function, data: body, timestamp}, sem nenhum cálculo
  - diff entre alert-productivity e alert-quality/alert-sla-breach: só mudam as linhas 5, 30 (schema) e 40 (string function)
  - supabase/functions/alert-monitor/index.ts:16-28 - client service_role não usado, comentário '// alert-monitor implementation' e retorno ...v.data

### V10. auth-social-login é eco; login social real usa lovable.auth.signInWithOAuth

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O botão Google do Login usa o SDK Lovable. A edge auth-social-login só devolve a entrada e não tem chamador.
- **O que falta:**
  - Continua sendo um eco que ecoa a entrada, sem chamador, e segue publicado
- **Evidência no HEAD:**
  - supabase/functions/auth-social-login/index.ts:13-24 - cria um client service_role que não é usado e devolve {success, function, timestamp, ...v.data}
  - src/pages/auth/Login.tsx:55 e src/pages/Auth.tsx:62 - o botão Google usa lovable.auth.signInWithOAuth
  - src/integrations/lovable/index.ts:14-15 - wrapper do SDK Lovable

### V11. carrier-book, carrier-cancel, carrier-rates-cache, carrier-webhooks são stubs que só devolvem a entrada

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** As quatro funções autenticam, validam com Zod e retornam {success:true, function, data: <entrada>} sem chamar transportadora nem gravar nada. Sem chamador no repo. Reservar coleta, cancelar envio e receber webhook de transportadora não existem de fato.
- **O que falta:**
  - Chamar API real de transportadora / gravar estado
  - Chamador na UI ou webhook configurado
  - Sem I/O algum: retorno success é eco
- **Evidência no HEAD:**
  - supabase/functions/carrier-book/index.ts:37-42: result = {success:true, function, data: v.data}
  - supabase/functions/carrier-cancel/index.ts:37-42: idem
  - supabase/functions/carrier-rates-cache/index.ts:37-42: idem

### V12. carrier-book, carrier-cancel, carrier-webhooks e carrier-rates-cache são ecos autenticados

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** As quatro funções são idênticas exceto pelo schema Zod: validam JWT e devolvem {success:true, function, data}. Nada é reservado, cancelado, cacheado ou recebido de transportadora. carrier-book tem contract test que valida só o schema.
- **O que falta:**
  - Implementação real de booking/cancelamento/webhook/cache de transportadora (nenhuma das 4 funções foi alterada)
- **Evidência no HEAD:**
  - supabase/functions/carrier-book/index.ts:34-39 result = {success:true, function:'carrier-book', data:v.data, timestamp}
  - supabase/functions/carrier-cancel/index.ts, carrier-webhooks/index.ts, carrier-rates-cache/index.ts: corpo idêntico, só muda o schema Zod e o nome da função no retorno
  - supabase/functions/carrier-book/contract.test.ts existe mas só valida schema (não testa booking real)

### V13. cte-import (CT-e) é eco

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** cte-import tem o template de 29 linhas; não faz parse de XML de CT-e nem persiste. Existe a interface CTe em src/types/integrations.ts sem tabela correspondente.
- **O que falta:**
  - Nenhum parser de XML de CT-e
  - Nenhuma persistência
  - Schema genérico, não valida estrutura de CT-e
- **Evidência no HEAD:**
  - supabase/functions/cte-import/index.ts:1-29 mesmo template de 29 linhas: {success:true, function:'cte-import', timestamp, ...v.data}, usa GenericPayloadSchema (aceita qualquer payload)
  - grep -rln 'cte' supabase/migrations/*.sql: nenhuma migration cria tabela de CT-e
  - src/types/integrations.ts ainda define a interface CTe sem tabela correspondente

### V14. cte-import é eco e o tipo CTe no front não é usado

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** cte-import só retorna a entrada. src/types/integrations.ts declara CTe, CarrierQuote e WebhookPayload, mas nenhum arquivo importa esse módulo.
- **O que falta:**
  - A edge segue como eco no repo (supabase/functions/cte-import/) e src/types/integrations.ts segue como código morto
  - A remoção de produção consta só no JSON de decisão; não foi conferida
- **Evidência no HEAD:**
  - supabase/functions/cte-import/index.ts:17-24 - retorna {success, function, timestamp, ...v.data}
  - src/types/integrations.ts:16-24 - interface CTe ainda declarada
  - grep -rn 'types/integrations' src: zero imports

### V15. export-pdf, export-products, generate-barcode e generate-sku são eco; a exportação real é feita no cliente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** As quatro só retornam timestamp + entrada. Relatórios e exportações usam jsPDF/ExcelJS no navegador, e as etiquetas usam a lib qrcode no cliente. As edges não entregam nada.
- **O que falta:**
  - As quatro edges não geram PDF, exportação, código de barras nem SKU
  - Sem chamador; ou implementar ou remover (código morto)
- **Evidência no HEAD:**
  - supabase/functions/export-pdf/index.ts:16-23 devolve `{success, function:"export-pdf", timestamp, ...v.data}` (28 linhas)
  - supabase/functions/export-products/index.ts:16-23, generate-barcode/index.ts:16-23 e generate-sku/index.ts:16-23 mesmo eco
  - grep dos 4 nomes em src, supabase/migrations, .github e outras edges => 0 chamadores (só report-export-pdf, função diferente)

### V16. integration-accounting, -ecommerce, -erp, -marketplace são stubs que retornam {ok:true}

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Corpo inteiro cria client service_role e retorna {ok:true, fn:<nome>} sem ler entrada nem chamar nada. Sem chamador.
- **O que falta:**
  - Sem validação, sem sessão, sem I/O: criam client service_role e não usam
  - Sem chamador; candidatas a remoção ou implementação
- **Evidência no HEAD:**
  - supabase/functions/integration-accounting/index.ts:11: return {ok:true, fn:'integration-accounting'} sem ler req
  - supabase/functions/integration-ecommerce/index.ts:11: idem
  - supabase/functions/integration-erp/index.ts:11: idem

### V17. integration-accounting, integration-ecommerce, integration-erp e integration-marketplace continuam stub puro dentro do escopo

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **NÃO IMPLEMENTADO**
- **Problema:** As quatro só tocaram o arquivo dentro do escopo por um ajuste de typecheck (ex.: integration-accounting no commit cbcf2bd/3b8fbde trocou e.message por String((e as Error)?.message ?? e)); nenhuma ganhou lógica de negócio. Cada uma tem 20 linhas e só devolve { ok: true, fn: "<nome>" } — nenhum .from/.rpc, nenhuma integração real — ao contrário das integrações-irmãs do mesmo período (integration-amazon, integration-ifood, integration-mercado-livre, integration-rappi, integration-sap, integration-t
- **O que falta:**
  - Implementar as quatro como foi feito para integration-amazon/ifood/mercado-livre/rappi/sap/totvs, ou removê-las se não há plano de integração real
- **Evidência no HEAD:**
  - supabase/functions/integration-accounting/index.ts:4-20 (stub: retorna só {ok:true, fn:...})
  - git diff 1412962 HEAD -- supabase/functions/integration-accounting/index.ts (única mudança é o cast de erro)
  - grep -rln "integration-accounting\\|integration-ecommerce\\|integration-erp\\|integration-marketplace" src/ supabase/migrations/_.sql .github/workflows/_.yml → nenhum resultado

### V18. integration-erp, -ecommerce, -marketplace e -accounting são stubs de 20 linhas

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Retornam apenas {ok:true, fn:'<nome>'}; criam client service_role não usado. integration-erp é a 'porta de entrada' ERP genérica pedida na lente.
- **O que falta:**
  - Nenhuma validação Zod nem withLogging
  - Sem chamador em src, outras edges, migrations ou CI
- **Evidência no HEAD:**
  - supabase/functions/integration-erp/index.ts:11 return new Response(JSON.stringify({ ok: true, fn: 'integration-erp' })) — 20 linhas, cliente service_role criado e não usado
  - supabase/functions/integration-ecommerce/index.ts, integration-marketplace/index.ts, integration-accounting/index.ts — mesmo template, 20 linhas cada
  - git show 3b8fbde -- supabase/functions/integration-erp/index.ts: único diff desde então é troca de `e.message` por `String((e as Error)?.message ?? e)` (fix de typecheck), corpo funcional idêntico

### V19. inventory-snapshot é stub de eco e sem disparo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Função que pressupõe foto periódica do inventário só ecoa o payload; sem agendamento.
- **O que falta:**
  - Nenhuma foto de inventário é gerada; sem cron; sem chamador
- **Evidência no HEAD:**
  - supabase/functions/inventory-snapshot/index.ts:1-29 — mesma estrutura do stub de eco (valida com Zod, cria client, devolve `...v.data`)
  - grep -rn 'inventory-snapshot' src/ supabase/migrations/ *.yml → nenhum chamador real

### V20. schedule-task é stub de eco: não existe API de agendamento

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Idêntico ao stub; não persiste nada (nem em job_queue.scheduled_at). Sem chamador.
- **O que falta:**
  - Não persiste nada; sem cron.schedule; sem chamador
- **Evidência no HEAD:**
  - supabase/functions/schedule-task/index.ts:1-29 (idêntico a scheduler-cleanup/index.ts:1-29)
  - grep -rn 'schedule-task' src/ supabase/migrations/ → nenhuma ocorrência real de chamador

### V21. scheduler-cleanup é stub de eco e sem disparo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Cria client service_role e só devolve {success:true, function, timestamp, ...payload}. Nenhum agendamento ou chamador.
- **O que falta:**
  - Nenhuma lógica de limpeza real; nenhum agendador ou chamador.
- **Evidência no HEAD:**
  - supabase/functions/scheduler-cleanup/index.ts:1-29 (ainda só valida payload genérico e devolve {success:true, function:'scheduler-cleanup', timestamp, ...payload}; cliente service_role criado e nunca usado)
  - git log --oneline -- supabase/functions/scheduler-cleanup/index.ts → só 1 commit (bump de dependência @tanstack/react-query, irrelevante ao arquivo)
  - grep -rln 'scheduler-cleanup' .github/workflows/_.yml supabase/migrations/_.sql → vazio (sem cron/workflow)

### V22. scheduler-cleanup, scheduler-daily-tasks, scheduler-sync são eco e não há agendador

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** As funções só retornam timestamp + entrada. Não há cron.schedule em migrations nem workflow chamando funções.
- **O que falta:**
  - As três seguem como eco, sem lógica e sem agendamento
  - A parte 'não há cron.schedule em migrations' do achado antigo não vale mais no geral, mas continua valendo para estas três funções
- **Evidência no HEAD:**
  - supabase/functions/scheduler-cleanup/index.ts:13-24 - client service_role não usado e retorno {success, function, timestamp, ...v.data}
  - supabase/functions/scheduler-daily-tasks/index.ts:13-24 - mesmo eco
  - supabase/functions/scheduler-sync/index.ts:13-24 - mesmo eco

### V23. scheduler-daily-tasks é stub de eco e sem disparo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Arquivo idêntico ao stub de scheduler-cleanup (diff só no nome). Nenhuma tarefa diária é executada; nenhum cron/workflow/chamador.
- **O que falta:**
  - Nenhuma tarefa diária real; nenhum agendador ou chamador.
- **Evidência no HEAD:**
  - supabase/functions/scheduler-daily-tasks/index.ts:1-29 — diff contra scheduler-cleanup/index.ts só na string do nome ('scheduler-daily-tasks')
  - grep -rln 'scheduler-daily-tasks' .github/workflows/_.yml supabase/migrations/_.sql → vazio

### V24. scheduler-reports é stub de eco e sem disparo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Idêntico ao stub; não lê relatorios_agendados nem gera relatório. Nenhum cron/workflow/chamador.
- **O que falta:**
  - Não lê relatorios_agendados nem gera relatório; nenhum agendador ou chamador.
- **Evidência no HEAD:**
  - supabase/functions/scheduler-reports/index.ts:1-29 — diff contra scheduler-cleanup/index.ts só na string do nome ('scheduler-reports')
  - grep -rn 'relatorios_agendados' supabase/functions → não referenciado em scheduler-reports (confirmado: não lê a tabela)
  - grep -rln 'scheduler-reports' .github/workflows/_.yml supabase/migrations/_.sql → vazio

### V25. scheduler-sync é stub de eco e sem disparo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Idêntico ao stub; nenhuma sincronização periódica com integrações acontece.
- **O que falta:**
  - Nenhuma lógica de sincronização; sem cron.schedule; sem chamador em src/ ou migrations
- **Evidência no HEAD:**
  - supabase/functions/scheduler-sync/index.ts:1-29 (idêntico a scheduler-cleanup/index.ts:1-29, só muda a string 'function' na linha 20)
  - grep -rn 'scheduler-sync' src/ supabase/migrations/ → nenhuma ocorrência (só arquivos de inventário/doc)

### V26. Notificações externas (e-mail, SMS, WhatsApp, push, Slack, usuário) só fingem enviar

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** notification-email/push/sms/whatsapp retornam {ok:true}. send-push/sms/whatsapp, push-notification, notify-slack e notify-user ecoam a entrada. send-email só faz console.log e responde 'Email queued' sem fila nem provedor. O único envio real é send-email-alert (Resend). Nenhuma dessas funções tem chamador.
- **O que falta:**
  - SMS, WhatsApp e push (notification-sms/whatsapp/push, send-sms/whatsapp/push, push-notification) seguem stub/eco sem integração real
  - send-email continua fingindo enfileirar (console.log + resposta fixa)
  - notification-email, notify-slack e notify-user, agora com envio real, não têm nenhum chamador (src, edge, cron, workflow) e não constam na lista de deploy padrão
  - Deploy e configuração de RESEND_API_KEY/SLACK_WEBHOOK_URL em produção: NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/functions/notification-email/index.ts:20 exigirSessao, :29-31 lê RESEND_API_KEY (503 se ausente), :40 fetch real para api.resend.com, :55-58 trata recusa (502) — envio real
  - supabase/functions/notify-slack/index.ts:24 exigirSessao, :37 SLACK_WEBHOOK_URL, :48 fetch real ao webhook, :57-61 trata erro — envio real
  - supabase/functions/notify-user/index.ts:26 exigirSessao, :42-55 insert real em public.notificacoes

### V27. Stripe: create-payment-intent/customer/subscription reais, mas sem auth de papel, sem persistência e stripe-webhook é eco

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** As três funções chamam a API Stripe com STRIPE_SECRET_KEY, porém não gravam nada no banco e não há frontend Stripe (sem @stripe/* em package.json, sem 'stripe' em src). stripe-webhook é o template de 29 linhas: não verifica assinatura nem atualiza status de pagamento.
- **O que falta:**
  - stripe-webhook não verifica assinatura nem persiste status
  - create-payment-intent/create-customer/create-subscription não gravam nada no banco
  - Sem checagem de papel/autenticação antes de cobrar
- **Evidência no HEAD:**
  - supabase/functions/create-payment-intent/index.ts:18 stripe.paymentIntents.create(...) com STRIPE_SECRET_KEY, sem checagem de papel/auth
  - supabase/functions/create-payment-intent/index.ts:25-28 retorna clientSecret sem gravar no banco
  - supabase/functions/stripe-webhook/index.ts:1-29 ainda o template eco (29 linhas, só valida GenericPayloadSchema e devolve eco, não verifica assinatura Stripe nem atualiza pagamento)

### V28. WhatsApp, SMS, push e Slack: todas as edges são stubs sem provedor

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** send-whatsapp, send-sms, send-push, push-notification e notify-slack usam o template eco de 29 linhas; notification-whatsapp, notification-sms e notification-push o stub de 20 linhas. Não há referência a Twilio, Z-API, Meta Graph, FCM, web-push/VAPID ou hooks.slack em supabase/functions.
- **O que falta:**
  - notify-slack funciona mas sem chamador em src/, outra edge ou migration
  - WhatsApp, SMS e push (send-whatsapp, send-sms, send-push, push-notification, notification-whatsapp, notification-sms, notification-push) continuam 100% stub
- **Evidência no HEAD:**
  - supabase/functions/notify-slack/index.ts:1-69 agora exige sessão (exigirSessao), valida com Zod e faz fetch(webhook, ...) para SLACK_WEBHOOK_URL (ou webhook do body com service_role) — não é mais o template eco de 29 linhas
  - git log --oneline 1412962..HEAD -- '_notify-slack_' → 602f804 (#366)
  - supabase/functions/send-whatsapp/index.ts, send-sms/index.ts, send-push/index.ts, push-notification/index.ts: ainda 29 linhas, template eco (só devolve {success:true, function:..., ...v.data})

### V29. report-daily / report-weekly / report-monthly são stubs e sem disparo

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Os três relatórios periódicos são o mesmo stub de eco; nenhum agendamento ou chamador.
- **O que falta:**
  - sem cron.schedule ou entrada de UI que chame qualquer um dos 3
- **Evidência no HEAD:**
  - supabase/functions/report-daily/index.ts:19-55 — agora exige sessão (exigirSessao), valida body com Zod e repassa para a função `reports` com {report:'inventory_summary', params}, lendo o corpo real devolvido (não eco mais)
  - supabase/functions/report-weekly/index.ts e report-monthly/index.ts: mesmo padrão, só muda a janela padrão (7 e 30 dias) e o nome em 'function'
  - supabase/functions/reports/index.ts:27-41,63-110 — `inventory_summary` é um case real implementado (não mock)

### V30. report-export-pdf e report-export-excel aceitam `formato` mas nunca geram PDF/Excel

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** Os dois wrappers validam formato: z.enum(["json","csv","xlsx","pdf"]) e repassam parsed.data (incluindo formato) para a função reports, mas sempre com report:"inventory_summary". Em supabase/functions/reports/index.ts, o campo format só aparece na definição do schema (linha 23) e nunca é lido de novo no arquivo (grep por format/csv/xlsx/pdf/buffer só acha a declaração do schema e dois 'Content-Type: application/json'). Resultado: pedir formato pdf ou xlsx devolve o mesmo JSON de inventory_summar
- **O que falta:**
  - Implementar em reports (ou nos próprios wrappers) a geração real de CSV/XLSX/PDF a partir do formato pedido, hoje só json é de fato produzido
- **Evidência no HEAD:**
  - supabase/functions/report-export-pdf/index.ts:12 (formato: z.enum([...]).optional())
  - supabase/functions/report-export-pdf/index.ts:38 (body sempre report: "inventory_summary")
  - supabase/functions/reports/index.ts:23 (format só na definição do schema)

### V31. send-email apenas loga 'Email queued' sem enviar

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Valida o corpo e faz console.log; não há provedor nem fila. notification-email é stub de 20 linhas.
- **O que falta:**
  - send-email continua sem provedor real (só console.log), e não foi unificado com notification-email/send-email-alert
- **Evidência no HEAD:**
  - supabase/functions/send-email/index.ts:33-37 console.log('Email queued → ...'); return { success: true, message: 'Email queued' } — ainda stub, sem provedor
  - supabase/functions/notification-email/index.ts:40-57 agora faz fetch('https://api.resend.com/emails', ...) com RESEND_API_KEY, checa resposta.ok e propaga erro 502/503 — não é mais o stub de 20 linhas ({ok:true, fn:'notification-email'})
  - git log --oneline 1412962..HEAD -- '_notification-email_' → 602f804 feat(edges): envelope de erro 422 unico + 20 stubs executando regra de negocio real (#366)

### V32. shipping-cancel, shipping-rate, shipping-track-webhook, track-shipment e print-label são template eco

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Todas têm 29 linhas e o mesmo corpo do template (hash 725472 após remover strings): criam client service_role e não o usam, retornando os dados recebidos. shipping-track-webhook seria o receptor de webhook de transportadora.
- **O que falta:**
  - print-label não tem chamador em src/ (código órfão, embora com lógica real)
  - shipping-cancel, shipping-rate, shipping-track-webhook e track-shipment continuam stub de eco sem lógica de negócio
- **Evidência no HEAD:**
  - supabase/functions/print-label/index.ts (113 linhas, antes 29): usa exigirSessao, valida com PrintLabelSchema discriminado, consulta produtos ou posicoes_estoque reais e monta etiqueta — não é mais eco (commit 602f804, PR #366: 'print-label (etiqueta de produtos/posicoes_estoque)')
  - supabase/functions/shipping-cancel/index.ts, shipping-rate/index.ts, shipping-track-webhook/index.ts, track-shipment/index.ts: ainda 29 linhas cada, mesmo template GenericPayloadSchema + eco {success:true,function,...v.data}
  - grep -rln 'shipping-cancel\|shipping-rate\|shipping-track-webhook\|track-shipment\|print-label' em src/: sem resultado (nenhuma das 5 tem chamador)
