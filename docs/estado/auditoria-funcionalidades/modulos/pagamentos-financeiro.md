# Pagamentos e financeiro

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 0             | 6        | 0                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Rate limiter compartilhado aplicado em boleto-generate, create-payment-intent e pix-generate

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:11` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Sem chamador no repo (src/, migrations, outras edges, CI, e2e) — rate limit protege função que não é invocada
  - Bug do fallback 'anon' não corrigido: trim() sempre string, nunca cai no ?? "anon"
  - Nenhuma das três usa withLogging
  - Deploy efetivo em produção NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/functions/boleto-generate/index.ts:6,38-39 importa rateLimit/rateLimitResponse/RateLimitPresets e chama antes do try, com key 'boleto-generate'
  - supabase/functions/create-payment-intent/index.ts:4,7-8 mesmo padrão, key 'create-payment-intent'
  - supabase/functions/pix-generate/index.ts:5 importa o mesmo rate limiter

### M2. Rate limiting em pagamentos

- **Fonte:** `README.md:74 \| README_PT.md:74` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - payment-create continua sem rate limit
  - Limitador continua em memória por instância, não global
  - Nenhuma das 4 funções tem chamador em src/
- **Evidência no HEAD:**
  - supabase/functions/_shared/rate-limit.ts:1-8 ainda documentado como 'Per-instance in-memory sliding-window limiter' (soft limit, não distribuído) — inalterado
  - grep 'rateLimit' em supabase/functions/payment-create/index.ts: zero resultados — ainda sem rate limit
  - boleto-generate/index.ts:41 e pix-generate/index.ts:49 continuam usando rateLimit (preset payment/pix/boleto)

### M3. boleto-generate usa boletos inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:141` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela boletos continua inexistente: insert sempre falha
  - Sem withLogging
  - Sem chamador
  - Ainda usa service_role sem validar JWT de entrada
- **Evidência no HEAD:**
  - supabase/functions/boleto-generate/index.ts:65 .from('boletos').insert(...) — ainda presente, idêntico ao achado antigo
  - grep 'CREATE TABLE._boletos' em supabase/migrations/_.sql: zero resultados
  - grep 'withLogging' em index.ts: zero resultados

### M4. invoice-generate usa invoices inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:162` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela invoices inexistente
  - Zod importado mas nunca usado
  - Sem withLogging, sem rate limit, sem chamador
- **Evidência no HEAD:**
  - supabase/functions/invoice-generate/index.ts:45 .from('invoices').insert(...) — inalterado
  - grep 'CREATE TABLE._invoices' em supabase/migrations/_.sql: zero resultados
  - Arquivo importa GenericPayloadSchema/validateInput mas nunca os chama — segue lendo 'invoice: InvoiceRequest = await req.json()' direto, sem Zod real

### M5. payment-create usa payments inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:168` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela payments inexistente
  - Sem rate limit, sem withLogging, Zod não aplicado
  - Sem chamador
- **Evidência no HEAD:**
  - supabase/functions/payment-create/index.ts:40 .from('payments').insert(...) — inalterado
  - grep 'CREATE TABLE._payments' em supabase/migrations/_.sql: zero resultados
  - grep 'rateLimit' em index.ts: zero resultados (sem rate limit)

### M6. pix-generate usa pix_payments inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:172` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela pix_payments inexistente
  - Sem withLogging
  - Sem chamador
  - service_role sem validar JWT de entrada
- **Evidência no HEAD:**
  - supabase/functions/pix-generate/index.ts:84 .from('pix_payments').insert(...) — inalterado
  - grep 'CREATE TABLE._pix_payments' em supabase/migrations/_.sql: zero resultados
  - index.ts:49 rateLimit presente, :59 validateInput(PixGenerateSchema) presente, mas withLogging ausente (grep sem resultado)
