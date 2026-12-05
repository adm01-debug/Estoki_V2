# B1 — Plano de 190 etapas (front-end e contratos) × HEAD `a486f10` (05/12/2026)

## Resumo

**Fontes lidas (por trecho):**
- `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` (190 etapas, linhas 80–497; numeração de linha da etapa = coluna "Fonte")
- `docs/qa/08-MEDICAO-PLANOS-190-E-200.md` (régua de 02/12: tabelas "190 · F2…F10" e "Os 179 fatos que mudaram") — **não mede F0/F1** (as 26 etapas E-001…E-026 não aparecem em nenhuma tabela)
- `docs/estado/auditoria-funcionalidades/planos/p190-f0-*.md` e `p190-f1-*.md` (29/11) — usadas como hipótese para F0/F1; várias já estão desatualizadas
- `[auditoria 261205]/_git-recente.txt` (50 commits, 04–05/12)
- Código no HEAD: `supabase/functions/_shared/{envelope,http,validation,schemas,webhooks,cors,auth,fetch-resiliente,idempotencia,upstream,rate-limit}.ts`, `_shared/testing/*`, os 5 webhooks, as ~18 funções do front, `supabase/config.toml`, `supabase/functions/deno.json`, `.github/workflows/qa.yml`, `scripts/{audit-zod,gen-openapi,codemod-422,gen-contract-test,qa-report}.mjs`, `src/lib/edge/invoke.ts`, rotas (`src/routes/*.tsx`), páginas/hooks/services citados por etapa, `vercel.json`, `nginx.conf`, `Dockerfile`, `index.html`, `package.json`, `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`, `inventario/estado/{banco,edges}.json`, `scripts/edge-functions/decisao-edges.json`
- Memória do usuário (nota `project_bitrix24_saida.md`): Bitrix24 sai do ecossistema → afeta E-047

**Total de itens:** 190 (E-001…E-190)

| Status | Qtde |
| --- | ---: |
| IMPLEMENTADO | 40 |
| PARCIAL | 79 |
| NAO_IMPLEMENTADO | 65 |
| COM_FALHA | 3 |
| OBSOLETO | 3 |
| NAO_VERIFICAVEL | 0 |
| **Total** | **190** |

Por fase: F0 8 IMPL/4 PARC · F1 5 IMPL/8 PARC/1 FALHA · F2 5 PARC/18 NAO/1 FALHA · F3 18 NAO · F4 11 PARC/9 NAO/2 OBS · F5 1 IMPL/21 PARC/6 NAO · F6 17 IMPL/13 PARC/13 NAO/1 OBS · F7 1 IMPL/5 PARC/1 NAO · F8 7 IMPL/4 PARC · F9 1 IMPL/4 PARC · F10 4 PARC/1 FALHA.

**10 lacunas mais graves (por efeito no negócio):**
1. **E-127** — Conferência de recebimento valida item e local sem ler nada: `handleScanItem` só faz `setItemScanned(true)` e o "local" é a primeira posição `livre` do banco (`src/features/receiving/pages/ConferenciaRecebimento.tsx:144-162`); o saldo é gravado nessa posição arbitrária (:206-219). Voz ainda simulada (:242-256).
2. **E-133/E-134** — Laudo de triagem não persiste quantidades/checklist/defeitos (só `resultado`, `observacoes`, `data_fim` — `FormularioTriagem.tsx:282-287`) e triagem nasce sem lote obrigatório (`qualityService.ts:30-31`).
3. **E-128/E-130** — Volumes fabricados (`Math.ceil(q/100)`, `ConferenciaRecebimento.tsx:72-86`) e importação de NF-e não atômica com `xml_content: ""` (`ImportarNFDialog.tsx:83-109`).
4. **E-138/E-139/E-140** — Tela `/estoque` exibe dado inventado: mapa de calor fixo (`MapaCalorOcupacao.tsx:6-11`), alertas de perda fixos (`AlertaPerdaLogistica.tsx:7-15`), "Sugestão IA" que é a primeira rua (`EstoqueMapaTab.tsx:57-65`).
5. **E-187 (COM_FALHA/regressão)** — Nenhum CSP/HSTS em lugar nenhum; `vercel.json` da `main` virou a config da branch `contexto` (`{"ignoreCommand":"exit 0",…}`, sem build/rewrites) pela PR #602, enquanto `index.html:35-40` afirma que os headers "ficam em vercel.json".
6. **E-031** — `carrier-webhooks`, o **único webhook publicado**, ainda exige sessão de usuário e ecoa o payload (`carrier-webhooks/index.ts:15-28,36-41`) — o F665 ("webhooks exigem HMAC", #582) não o tocou.
7. **E-030 (COM_FALHA)** — `stripe-webhook` verifica HMAC nos headers `x-webhook-signature`/`x-webhook-timestamp` (`_shared/webhooks.ts:30-32`), formato que a Stripe não envia (`Stripe-Signature: t=…,v1=…`): todo evento real seria recusado; e segue ecoando o payload (`stripe-webhook/index.ts:48-55`).
8. **E-028** — Tabela `webhook_events` inexistente (grep em `supabase/migrations` → 0): nenhum webhook deduplica, persiste ou reprocessa (bloqueia E-029/033/042/043/055). DDL = dono.
9. **E-021/E-107/E-109** — 23 funções ainda respondem **400 com `error.message`** no `catch` (ex.: `alert-monitor/index.ts:30-32`), apesar do F184/F186; e timeout/erro de terceiro (`ErroExterno` 504/502 de `_shared/fetch-resiliente.ts:51-76`) não é traduzido em nenhum `index.ts` → vira **500** em `erroInterno` (`envelope.ts:154-166`).
10. **E-188/E-168** — Rotas gerenciais sem guarda de papel (`featureRoutes.tsx` 5 de 27 `path=` com `ProtectedRoute`; `wmsRoutes.tsx` 9 de 31) e `SimulationPage` dispara funções não idempotentes em produção sem confirmação (sem `AlertDialog`).

---

## Itens não concluídos

### F0 · Fundação e gates

| ID | Fonte (arquivo:linha) | Item planejado (1 linha) | Camada | Status | Evidência no HEAD (arquivo:linha) | O que falta (concreto, com arquivos) | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-006 | PLANO_190:90 | Padrão `contract_test.ts` + gerador; mover testes de `tests/` | CI | PARCIAL | `scripts/gen-contract-test.mjs` existe; 23 arquivos ainda `*/contract.test.ts` (find); `supabase/functions/tests/{abc-analysis,simulation,webhook-handler}_test.ts` não movidos | Renomear os 23 `contract.test.ts` → `contract_test.ts`; mover/apagar os 3 de `supabase/functions/tests/` | Baixo | N |
| E-007 | PLANO_190:92 | Regenerar `types.ts` e `db:generate` apontar para o projeto linkado | Front-lógica | PARCIAL | `src/integrations/supabase/types.ts` tem `reorder_suggestions` (2 ocorrências); `package.json:39` `db:generate` ainda `--local` | Trocar `package.json:39` para `--linked`/`--project-id` (leitura) | Baixo | N |
| E-008 | PLANO_190:94 | `audit-zod` medir força do schema e status (422/400) com baseline | CI | PARCIAL | Baseline e falha em regressão existem (`scripts/audit-zod.mjs:85-113`, `.zod-audit-baseline.json`); sem coluna de status 422/400; `qa.yml:82-85` `continue-on-error: true` e fora do gate (`qa.yml:205-216`) | Coluna de status de validação no relatório; tornar bloqueante em `qa.yml` (workflow → dono) | Baixo | S |
| E-012 | PLANO_190:102 | Cobertura inclui hooks e sobe +5 pp | CI | PARCIAL | `vitest.config.ts:20` já inclui `src/hooks/**` (mas não `src/features/**/hooks/**`); thresholds seguem 6/8/5/6 (`vitest.config.ts:29-34`) | Incluir `src/features/**/hooks/**`; medir e subir thresholds +5 pp | Baixo | N |

### F1 · Formato único de erro (422)

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-013 | PLANO_190:106 | `_shared/http.ts` com envelope único e helpers por status | Edge | PARCIAL | Envelope real é `{success:false,error,code,details}` + header `x-request-id` (`_shared/envelope.ts:44-81`); códigos sem CONFLICT/TOO_MANY_REQUESTS (`envelope.ts:21-38`); sem `fields[].path/code` | Helpers 409/429 no envelope; decidir e documentar o shape canônico (o plano pedia `{error:{code,message,fields[]},request_id}`) | Médio | N |
| E-014 | PLANO_190:108 | `parseBody/parseQuery/parseMultipart` (400 p/ malformado, 422 p/ schema) | Edge | PARCIAL | `http.ts:28,42,84` existem; `http_test.ts` 13 testes; mas JSON ilegível → **422 INVALID_JSON** (`envelope.ts:185-191`), contra a regra escrita em `http.ts:9` ("400 é requisição malformada"); sem `empty_body` distinto | Alinhar `corpoValidado` a 400 (ou corrigir a doc de `http.ts:9`); caso `empty_body` | Baixo | N |
| E-017 | PLANO_190:114 | 5 webhooks no envelope 422/405/500 | Edge | PARCIAL | Os 5 usam `semValidacao`/`metodoNaoPermitido`/`erroInterno` (ex.: `carrier-webhooks/index.ts:6,12,34,47`); só `webhook-handler` tem contract test (e é o antigo `contract.test.ts`) | Contract tests dos 5 na matriz do E-016 (depende de E-035…E-039) | Médio | N |
| E-018 | PLANO_190:116 | As ~18 funções do front no envelope | Edge | PARCIAL | Todas importam `_shared/envelope.ts`, exceto `health-check`; `send-email-alert/index.ts:30-37` ainda responde **400** `{error:"Validation failed",details}`; `nfe-import/index.ts:70` lança `Error` → 500 (`:125`) para `xml_content` ausente | `send-email-alert` → `parseBody`/422; `health-check` no envelope; `nfe-import` lançar `ErroPublico(422)` | Médio | N |
| E-020 | PLANO_190:120 | Migrar `{error, details}` e `safeParse` diretos | Edge | PARCIAL | 13 `index.ts` ainda montam `{ error, details }` à mão com 400 (ex.: `ai-classification/index.ts:33-37`) | Trocar os 13 por `semValidacao`/`corpoValidado` | Médio | N |
| E-021 | PLANO_190:122 | Exceção interna nunca vira 400 | Edge | PARCIAL | `erroInterno` em 177 funções, mas **23** ainda fazem `catch → status 400` com `error.message` (ex.: `alert-monitor/index.ts:30-32`, `auth-change-password:29`, `pix-generate:117`, `webauthn-register-verify:93`, `payment-create:86`) | Trocar o `catch` das 23 por `erroInterno(req, error, fn)` | Alto | N |
| E-022 | PLANO_190:124 | OpenAPI com schema de erro real + 422 | Doc | COM_FALHA | `scripts/gen-openapi.mjs:36-55` documenta `error:{code,message}` + `fields[]` + `request_id`; a resposta real é `error: string`, `code` no topo, `details` mapa (`envelope.ts:44-49`). 422 em 11/11 paths com body, mas só 11 de 247 paths têm `requestBody` | Gerar o schema a partir de `envelope.ts`; descrever body das funções reais | Médio | N |
| E-024 | PLANO_190:128 | Front sem `functions.invoke` direto; `fields[]` na UI | Front-lógica | PARCIAL | Resta `src/pages/Automacoes.tsx:140` (`supabase.functions.invoke("stock-alert")`); `fieldErrorsToForm` (`src/lib/edge/invoke.ts:112`) não tem nenhum consumidor | Migrar `Automacoes.tsx:140` para `invokeFn`; ligar `fieldErrorsToForm` nos formulários que chamam edge | Baixo | N |
| E-025 | PLANO_190:130 | OpenAPI gerado a partir dos schemas Zod + checagem de drift | CI | PARCIAL | `scripts/gen-openapi.mjs` só injeta 422/ValidationError (cabeçalho :1-20), não lê Zod; não há `_shared/contracts/registry.ts`; nenhum workflow roda `gen-openapi --check` | Registry de contratos + geração via zod-to-openapi; step de drift em `qa.yml` (workflow → dono) | Médio | S |

### F2 · Webhooks

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-027 | PLANO_190:136 | ADR de webhooks | Doc | NAO_IMPLEMENTADO | `docs/adr/` só tem `0001-architecture-overview.md` | `docs/adr/0002-webhooks.md` (entrada × saída, assinatura, idempotência, versão) para aprovação do dono | Médio | S |
| E-028 | PLANO_190:138 | Tabela `webhook_events` (idempotência + auditoria) com RLS | Banco-tabela | NAO_IMPLEMENTADO | `grep -rln webhook_events supabase/migrations` → 0 | Migration com UNIQUE(source, external_id), GRANT→RLS→policy admin | Alto | S |
| E-029 | PLANO_190:140 | `_shared/webhooks.ts`: HMAC constant-time, anti-replay, fail-closed, `recordEvent/markProcessed` | Edge | PARCIAL | HMAC/tempo constante/anti-replay/503 prontos (`_shared/webhooks.ts:49-61,70-76,120-164`; 15 testes em `webhooks_test.ts`); sem `recordEvent/markProcessed` | Funções de persistência sobre `webhook_events` (depende de E-028) | Alto | N |
| E-030 | PLANO_190:142 | `stripe-webhook` com assinatura Stripe, schema e idempotência | Edge | COM_FALHA | Verifica HMAC em `x-webhook-signature`/`x-webhook-timestamp` (`stripe-webhook/index.ts:32-33` + `_shared/webhooks.ts:30-32`) — formato incompatível com `Stripe-Signature: t=…,v1=…`; `GenericPayloadSchema` (:42); ecoa o payload (`...v.data`, :48-55); não publicada (`decisao-edges.json`) | Usar `Stripe.webhooks.constructEventAsync`; `StripeEventSchema`; dedup por `event.id`; resposta `{received:true,id}` | Alto | N |
| E-031 | PLANO_190:144 | `carrier-webhooks` autenticado por segredo da transportadora, persistindo | Edge | NAO_IMPLEMENTADO | Ainda `auth.getUser()` com 401 (`carrier-webhooks/index.ts:15-28`) e eco do payload (:36-41); é a única das 5 publicada (`inventario/estado/banco.json` → `carrier-webhooks` verify_jwt=true) | HMAC por transportadora, schema discriminado, gravar em `webhook_events` e atualizar `shipments` | Alto | N |
| E-032 | PLANO_190:146 | Unificar/remover `webhook-receiver` e `shipping-track-webhook` | Edge | NAO_IMPLEMENTADO | Ambos ganharam HMAC mas seguem ecoando o payload (`webhook-receiver/index.ts:43-54`; idem `shipping-track-webhook`); sem `source`/alias | Decisão do ADR E-027; alias 308 ou remoção | Médio | S |
| E-033 | PLANO_190:148 | `webhook-handler`: fail-closed, 400 JSON inválido, dedup | Edge | PARCIAL | Fail-closed e 400 prontos (`webhook-handler/index.ts:52-70`); insere sempre em `alertas_historico` (:84-90); exige sessão/cron **antes** do HMAC (:31), o que barra emissor externo | Dedup por `external_id`; resposta `{received,duplicate}`; rever `exigirSessaoOuCron` em webhook externo | Médio | N |
| E-034 | PLANO_190:150 | Schemas estritos por webhook em `_shared/contracts/webhooks/` | Edge | NAO_IMPLEMENTADO | `WebhookEventSchema` com `data: z.record` livre (`_shared/schemas.ts:174-177`); `CarrierWebhookSchema` sem enum/strict (:516-523); `_shared/contracts/` não existe | `.strict()`, enums, `datetime()`, regex por webhook | Médio | N |
| E-035 | PLANO_190:152 | Contract tests `carrier-webhooks` | CI | NAO_IMPLEMENTADO | `ls supabase/functions/carrier-webhooks` → só `index.ts` | 10 casos sobre `_shared/testing/contract.ts` | Médio | N |
| E-036 | PLANO_190:154 | Contract tests `stripe-webhook` | CI | NAO_IMPLEMENTADO | sem arquivo de teste na pasta | 11 casos (depende de E-030) | Médio | N |
| E-037 | PLANO_190:156 | Contract tests `webhook-receiver` | CI | NAO_IMPLEMENTADO | sem arquivo de teste | 11 casos (depende de E-032) | Médio | N |
| E-038 | PLANO_190:158 | Contract tests `shipping-track-webhook` | CI | NAO_IMPLEMENTADO | sem arquivo de teste | 10 casos (depende de E-032) | Médio | N |
| E-039 | PLANO_190:160 | Um único contract test do `webhook-handler` | CI | NAO_IMPLEMENTADO | Os 3 antigos continuam: `webhook-handler/contract.test.ts`, `webhook-handler/index.test.ts`, `tests/webhook-handler_test.ts` | `webhook-handler/contract_test.ts` importando `WebhookEventSchema` real; apagar os 3 | Baixo | N |
| E-040 | PLANO_190:162 | Rate limit e limite de payload nos 5 | Edge | PARCIAL | Só `webhook-handler` tem `rateLimit` e 413 (1 MB) (`webhook-handler/index.ts:34-41`) | Aplicar nos outros 4; teto 256 KB; contract de 429/413 | Médio | N |
| E-041 | PLANO_190:164 | `withLogging` + `x-request-id` nos webhooks | Edge | NAO_IMPLEMENTADO | `withLogging` em 0 dos 5 (só 4 funções no repo inteiro usam); `x-request-id` só sai em resposta de erro (`envelope.ts:77`) | Envolver os 5; logar source/external_id/signature_valid com `redact` | Baixo | N |
| E-042 | PLANO_190:166 | Painel admin de eventos de webhook | UI | NAO_IMPLEMENTADO | `src/pages/admin/` sem página de webhooks | Página + rota admin + sidebar + service (depende de E-028) | Médio | N |
| E-043 | PLANO_190:168 | Reprocessamento idempotente (`webhook-replay`) | Edge | NAO_IMPLEMENTADO | `ls supabase/functions/webhook-replay` → inexistente | Função admin que relê `webhook_events` (depende de E-028) | Médio | N |
| E-044 | PLANO_190:170 | `verify_jwt=false` declarado para os webhooks assinados | Infra/Deploy | NAO_IMPLEMENTADO | `supabase/config.toml:18-58` não tem bloco de nenhum dos 5 → herdam JWT da plataforma; emissor externo leva 401 antes do HMAC | Blocos `[functions.<webhook>] verify_jwt=false` só após E-030/E-031 | Alto | S |
| E-045 | PLANO_190:172 | Segredos dos webhooks por ambiente | Segurança | PARCIAL | 503 em segredo ausente implementado (`_shared/webhooks.ts:56-61`); `.env.example` não lista `STRIPE_WEBHOOK_SECRET`/`CARRIER_WEBHOOK_SECRET_*`; `supabase secrets set` não verificável | Listar nomes no `.env.example`; dono definir os segredos | Médio | S |
| E-046 | PLANO_190:174 | Smoke pós-deploy dos webhooks | CI | NAO_IMPLEMENTADO | `scripts/smoke-webhooks.mjs` inexistente | Script com ação `ping` assinada | Baixo | S |
| E-047 | PLANO_190:176 | Tirar Bitrix24 do bundle (cliente morto e `VITE_*`) | Segurança | PARCIAL | URL/token default removidos (`src/config/bitrix24-client.ts:10-13`) e `environment.ts` não lê mais `VITE_BITRIX*`; mas o módulo de 294 linhas segue e é re-exportado (`src/config/index.ts:47`), sem consumidor real | Apagar `bitrix24-client.ts` e o re-export. A parte "integração vira `integration-bitrix`" perdeu sentido: o dono decidiu tirar o Bitrix24 do ecossistema (memória, 28/11) | Baixo | N |
| E-048 | PLANO_190:178 | CORS: webhooks sem CORS; origem desconhecida não refletida | Segurança | NAO_IMPLEMENTADO | `_shared/cors.ts:31` devolve `permitidas[0]` para origem desconhecida; os 5 webhooks continuam com `getCorsHeaders` | Remover CORS dos webhooks; 405 em OPTIONS não-preflight | Baixo | N |
| E-049 | PLANO_190:180 | Documentação por webhook | Doc | NAO_IMPLEMENTADO | `docs/webhooks/` inexistente | `docs/webhooks/<nome>.md` gerado do registry | Baixo | N |
| E-050 | PLANO_190:182 | Métricas Prometheus de webhooks | Edge | NAO_IMPLEMENTADO | `grep webhook _shared/prometheus.ts metrics/index.ts` → 0; `metrics` nem publicada (`banco.json`) | Séries `estoki_webhook_*` | Baixo | N |

### F3 · Versionamento v1/v2

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-051 | PLANO_190:186 | Política de versionamento (ADR) | Doc | NAO_IMPLEMENTADO | `docs/adr/0003-*` inexistente | ADR (header `X-Estoki-Contract-Version`, janela 90 dias) para o dono aprovar | Baixo | S |
| E-052 | PLANO_190:188 | Registry de contratos versionados | Edge | NAO_IMPLEMENTADO | `supabase/functions/_shared/contracts/` não existe; `grep -rl "Contract-Version"` → 0 | `registry.ts` + `resolveVersion` + testes | Médio | N |
| E-053 | PLANO_190:190 | Adaptadores v1→v2 (`upcast`) | Edge | NAO_IMPLEMENTADO | idem (sem registry) | Depende de E-052 | Baixo | N |
| E-054 | PLANO_190:192 | `webhook-handler` v2 | Edge | NAO_IMPLEMENTADO | só `WebhookEventSchema` v1 (`schemas.ts:174`) | Schema v2 + roteamento por versão | Baixo | N |
| E-055 | PLANO_190:194 | `carrier-webhooks` v2 em lote | Edge | NAO_IMPLEMENTADO | idem | Depende de E-031/E-052 | Baixo | N |
| E-056 | PLANO_190:196 | `webhook-receiver` v2 genérico com `source`+`schema_ref` | Edge | NAO_IMPLEMENTADO | idem | Depende de E-032/E-052 | Baixo | N |
| E-057 | PLANO_190:198 | Golden files de compatibilidade | CI | NAO_IMPLEMENTADO | `_shared/testing/golden` inexistente; `CONTRIBUTING.md` sem regra | Goldens v1/v2 + `compat_test.ts` | Baixo | N |
| E-058 | PLANO_190:200 | Teste "v1 nunca quebra sem Sunset" | CI | NAO_IMPLEMENTADO | sem registry | `registry_policy_test.ts` | Baixo | N |
| E-059 | PLANO_190:202 | Telemetria por versão | Edge | NAO_IMPLEMENTADO | sem série `estoki_contract_requests_total` | Counter no `resolveVersion` | Baixo | N |
| E-060 | PLANO_190:204 | Alerta de uso de versão depreciada | Edge | NAO_IMPLEMENTADO | `db-alert-monitor` sem regra de versão | Regra + teste | Baixo | N |
| E-061 | PLANO_190:206 | `invokeFn` envia `X-Estoki-Contract-Version` | Front-lógica | NAO_IMPLEMENTADO | `src/lib/edge/invoke.ts:84-106` não envia header; `src/lib/edge/contracts.ts` inexistente | Constante por função + tratamento de 400 `unsupported_version` | Baixo | N |
| E-062 | PLANO_190:208 | Matriz de versões documentada | Doc | NAO_IMPLEMENTADO | `docs/webhooks/VERSOES.md` inexistente | Gerar do registry | Baixo | N |
| E-063 | PLANO_190:210 | OpenAPI por versão | Doc | NAO_IMPLEMENTADO | `grep version\|oneOf\|servers scripts/gen-openapi.mjs` → 0 | `oneOf` por header de versão | Baixo | N |
| E-064 | PLANO_190:212 | Runbook de sunset | Doc | NAO_IMPLEMENTADO | `docs/webhooks/RUNBOOK-SUNSET.md` inexistente | Runbook das 3 etapas | Baixo | N |
| E-065 | PLANO_190:214 | Depreciar `shipping-track-webhook` com Sunset | Edge | NAO_IMPLEMENTADO | `shipping-track-webhook/index.ts` sem headers Deprecation/Sunset | Depende de E-032/E-052 | Baixo | N |
| E-066 | PLANO_190:216 | Depreciar `GenericPayloadSchema` em webhooks | Edge | NAO_IMPLEMENTADO | `GenericPayloadSchema` ainda em `stripe-webhook:42`, `webhook-receiver:43`, `shipping-track-webhook:43`; 59 `index.ts` no total | Schemas v2 próprios | Médio | N |
| E-067 | PLANO_190:218 | E2E de versão com Stripe CLI | CI | NAO_IMPLEMENTADO | `scripts/smoke-stripe.sh` inexistente | Depende de E-030/E-042 | Baixo | S |
| E-068 | PLANO_190:220 | `contract_version` no envelope de erro | Edge | NAO_IMPLEMENTADO | `envelope.ts:44-49` sem campo de versão | Depende de E-052 | Baixo | N |

### F4 · Contratos das funções chamadas pelo front

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-069 | PLANO_190:226 | Alinhar contrato front×função do `scanner-ocr` | Front-lógica | PARCIAL | Tela viva manda `FormData` (`src/components/scanner/ScannerOCR.tsx:43-49`) e a função lê `formData` (`scanner-ocr/index.ts:32`); `processImageOCR` de `src/hooks/useScanner.ts:173-186` ainda manda JSON `{image}` (exportado, sem consumidor); sem contract test | Apagar/alinhar `processImageOCR`; `scanner-ocr/contract_test.ts` | Baixo | N |
| E-070 | PLANO_190:228 | Schema de upload (MIME, tamanho → 413) no `scanner-ocr` | Edge | PARCIAL | `parseMultipart` pronto (`_shared/http.ts:84-149`) mas não usado; `scanner-ocr/index.ts:32-55` lê na mão, sem checar MIME, tamanho → 422 | Trocar por `parseMultipart({tipos,tamanhoMaximo})` + teste PDF→422, 11 MB→413 | Baixo | N |
| E-071 | PLANO_190:230 | `alerta-divergencia-fornecedor` ler e validar o body | Edge | NAO_IMPLEMENTADO | A função (234 linhas) não lê `req.json()` — varre `lotes` por conta própria (`:36`); o front envia `fornecedor/divergencias/metricas` que são descartados (`src/hooks/useDivergencias.ts:174-190`) | Schema + leitura do body (ou parar de enviar payload) + contract test | Médio | N |
| E-072 | PLANO_190:232 | `ai-assistant` schema estrito + 422 + contract test | Edge | PARCIAL | `corpoValidado` (`ai-assistant/index.ts:29`); schema sem `.strict()` (`schemas.ts:443-446`); `max_tokens: 2000` fixo (:69); `fetch` cru sem timeout (:57) | `.strict()`, `max_tokens` no schema, `fetchExterno`, casos faltantes no teste | Médio | N |
| E-073 | PLANO_190:234 | `previsao-demanda` fora do Generic com campos tipados | Edge | PARCIAL | `PrevisaoDemandaSchema` só `produto_id` opcional, sem `.strict()` (`schemas.ts:1142-1144`) | `horizonte_dias`, `metodo` enum, `warehouse_id`, `.strict()` | Baixo | N |
| E-075 | PLANO_190:238 | `send-email-alert` → `parseBody` + contract test | Edge | NAO_IMPLEMENTADO | `safeParse` local com 400 `{error,details}` (`send-email-alert/index.ts:14-37`) | `parseBody(EmailAlertSchema.strict())` + 6 casos | Médio | N |
| E-076 | PLANO_190:240 | WebAuthn (4) fora do `GenericPayloadSchema` | Edge | NAO_IMPLEMENTADO | `GenericPayloadSchema` nas 4 `webauthn-*/index.ts` (2 ocorrências cada) | 4 schemas (`rawId`, `clientDataJSON`…) + testes | Médio | N |
| E-077 | PLANO_190:242 | `gerar-desafios-diarios`: validar entrada e idempotência | Edge | PARCIAL | Dedup por data (`gerar-desafios-diarios/index.ts:194-212`); body ignorado; resposta `{success,…}` (:209,:257) | Schema `user_id/data`; dedup `(user_id,data)` | Baixo | N |
| E-078 | PLANO_190:244 | `backend-health`: contrato de resposta | Edge | NAO_IMPLEMENTADO | `requireAdmin` local com 403 fora do envelope (`backend-health/index.ts:32-58`); chave `latency` (:167) | `BackendHealthResponseSchema` + `exigirAdmin` do `_shared/auth.ts` | Baixo | N |
| E-079 | PLANO_190:246 | `integration-*` (6): união discriminada por ação | Edge | NAO_IMPLEMENTADO | `IntegrationActionSchema.action` é string livre (`schemas.ts:713-723`) | `discriminatedUnion("action")` por integração + 422 `unsupported_action` + 18 casos | Médio | N |
| E-081 | PLANO_190:250 | Funções do `SimulationPage` no contrato | Front-lógica | PARCIAL | `SimulationPage.tsx:70` usa `fetch` cru para `/functions/v1/*`; `nfe-import/index.ts:70` lança `Error` → 500 | Migrar para `invokeFn`; `nfe-import` responder 422; contract test de `dashboard-stats` | Baixo | N |
| E-082 | PLANO_190:252 | Envelope de sucesso `ok(data, meta)` | Edge | NAO_IMPLEMENTADO | Sem `ok()` em `_shared/http.ts`; `success: true` em 188 `index.ts` | Helper + migração em lote | Baixo | N |
| E-083 | PLANO_190:254 | Testes de contrato orientados ao consumidor | CI | NAO_IMPLEMENTADO | `scripts/sync-contracts.mjs` inexistente; `_shared/contracts/` inexistente | Fonte única de schema front/edge | Médio | N |
| E-084 | PLANO_190:256 | Guard de CI schema front = edge | CI | NAO_IMPLEMENTADO | nenhum step em `.github/workflows/qa.yml` | Step após E-083 (workflow → dono) | Baixo | S |
| E-085 | PLANO_190:258 | Rate limit nas funções que custam dinheiro + UI mostra espera | Edge | PARCIAL | `rateLimit(` em `ai-assistant` e `scanner-ocr`; ausente em `previsao-demanda`; `src/lib/edge/invoke.ts` não lê `retry_after` | Preset em `previsao-demanda`; ler `retry_after` no front; teste 429 | Médio | N |
| E-086 | PLANO_190:260 | `withLogging` nas 18 | Edge | NAO_IMPLEMENTADO | 0 das 18 usam `withLogging` (grep) | Envolver handlers | Baixo | N |
| E-087 | PLANO_190:262 | Autorização explícita nas 18 + teste 401 | Edge | PARCIAL | Guardas presentes (`exigirSessao`/`exigirAdmin`, ex.: `integration-sap/index.ts:19-20`, `send-email-alert/index.ts:23-24`); nenhum contract test de 401; `backend-health` com guarda local | Teste "sem Authorization → 401" nas 18; `backend-health` no helper | Médio | N |
| E-088 | PLANO_190:264 | `adjust-inventory` exigir papel | Edge | PARCIAL | Só `exigirSessao` (`adjust-inventory/index.ts:55`), grava em `ajustes_estoque` (:92) | `exigirPapel(["admin","supervisor"])` + casos 401/403/200 | Médio | N |
| E-089 | PLANO_190:266 | `/admin/api` com filtro de versão e "copiar curl" | UI | PARCIAL | `ApiPortalPage.tsx` sem versão/curl (grep 0); só download (:71) | Filtro por versão; botão curl | Baixo | N |
| E-090 | PLANO_190:268 | Documentar as 18 (schema/versão/rate limit/auth) | Doc | PARCIAL | `docs/agentes/edge-functions.md` sem essas colunas | Tabela gerada por script (depende de E-083) | Baixo | N |

### F5 · Contratos e hardening das demais funções

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-091 | PLANO_190:272 | Inventário executável função × estado do contrato | Doc | PARCIAL | Existe inventário de chamadores/segredos (`inventario/estado/edges.json`, 246 entradas) e de deploy/guarda (`scripts/edge-functions/decisao-edges.json`); sem colunas de contrato (schema específico, 422, contract test); `scripts/contract-inventory.mjs` inexistente | Script + `docs/contratos/INVENTARIO.md` | Médio | N |
| E-092 | PLANO_190:274 | Só o que está deployado entra em F5 | Doc | PARCIAL | Estado de deploy medido (`inventario/estado/banco.json` → 100 publicadas, 147 sem deploy; `decisao-edges.json` 118 `nao-publicada`) mas não usado para recortar F5 | Cruzar com E-091 e priorizar as publicadas | Baixo | N |
| E-093 | PLANO_190:276 | Lote `auth-*`: schemas estritos + contract tests | Edge | PARCIAL | `.strict()` em 3 schemas no total (`schemas.ts:353,366`); contract tests em `auth-login/register/2fa-verify/reset-password/refresh-token`; `auth-change-password:29`, `auth-refresh-token:27`, `auth-reset-password:30` ainda `catch→400` | `.strict()`; testes das 7 restantes; `metodoNaoPermitido` | Médio | N |
| E-094 | PLANO_190:278 | Lote `inventory-*` + `adjust-inventory` | Edge | PARCIAL | Testes só em `inventory-transfer`, `inventory-reserve`, `adjust-inventory`; sem `.strict()` | `.strict()`, papel, 7 testes, 405 | Médio | N |
| E-095 | PLANO_190:280 | Lote `picking-*` | Edge | PARCIAL | Só `picking-confirm/contract.test.ts`; parte RPC resolvida | `.strict()`, 6 testes, 405 | Médio | N |
| E-096 | PLANO_190:282 | Lote `receiving-*` + `nfe-*` | Edge | PARCIAL | Só `nfe-import` com teste; `nfe-process/index.ts:112` `catch→400` | Testes, `.strict()`, 422 em XML malformado | Médio | N |
| E-097 | PLANO_190:284 | Lote `shipping-*`/`carrier-*` + 502 `upstream_error` | Edge | PARCIAL | `UpstreamError`→502 em `_shared/upstream.ts:12-33` (502 em 11 `index.ts`); testes em 4 `carrier-*`/`calculate-shipping`/`create-shipment` | Código `upstream_error` no envelope; testes; 405 | Médio | N |
| E-098 | PLANO_190:286 | Lote `report-*`: `ReportQuerySchema` com `from<=to` | Edge | PARCIAL | `periodo` é enum `dia/semana/mes` (`schemas.ts:322`); sem schema comum nem 422 de intervalo invertido | Schema comum + validação de intervalo + 14 testes | Baixo | N |
| E-099 | PLANO_190:288 | Lote `alert-*/check-*/cleanup-*`: chave de cron + schema | Edge | PARCIAL | Guarda `x-cron-secret` pronta (`_shared/auth.ts:63-81`, 17 funções); sem schema `dry_run/limit`; `alert-monitor/index.ts:30-32` `catch→400` | Schema de execução + testes | Médio | N |
| E-100 | PLANO_190:290 | Lote `ai-*`: limites, `model` enum, rate limit `ai`, 502 | Edge | PARCIAL | `rateLimit` em 1 de 8 `ai-*`; sem preset `ai` (`_shared/rate-limit.ts:96-102`); 5 `ai-*` já com `fetchExterno` | Preset `ai`, enum de modelo, testes | Médio | N |
| E-101 | PLANO_190:292 | Lote `integration-*` restantes + `generate-*` | Edge | PARCIAL | `generate-csv:35`, `generate-excel:28` `catch→400`; sem union por ação | Union discriminada + 13 testes | Baixo | N |
| E-102 | PLANO_190:294 | Lote `wave-*`/`create-*`: idempotência e 409 | Edge | PARCIAL | Idempotência só em `create-purchase-order` (`_shared/idempotencia.ts`); envelope sem código CONFLICT (`envelope.ts:21-38`); `status: 409` em 0 `index.ts` | Helper 409; idempotência por `codigo`; testes | Médio | N |
| E-103 | PLANO_190:296 | Decidir os stubs `integration-*`/`notification-*` | Edge | PARCIAL | 7 stubs `ok: true, fn:` seguem no repo (`integration-{accounting,ecommerce,erp,marketplace}`, `notification-{push,sms,whatsapp}`); 3 já removidos de produção (`decisao-edges.json` "removido") | Implementar ou apagar os 7 diretórios | Baixo | S |
| E-104 | PLANO_190:298 | Remover pares redundantes PT/EN | Edge | PARCIAL | Os 3 pares existem: `demand-forecast`/`previsao-demanda`, `reorder-check`/`check-reorder`, `rate-limit`/`rate-limiter` (ls) | Apagar o lado sem chamador de cada par | Baixo | S |
| E-105 | PLANO_190:300 | `cors.ts` recusar origem desconhecida | Segurança | PARCIAL | Origem fora da lista recebe `permitidas[0]` (`_shared/cors.ts:31`); `estoki-main.vercel.app` saiu da lista (#576) | Responder sem `Access-Control-Allow-Origin` + log; inverter `cors_test.ts` | Médio | S |
| E-106 | PLANO_190:302 | 405 (`metodoNaoPermitido`) em todas | Edge | PARCIAL | 60 de 247 `index.ts`; `methodGuard` (`_shared/validation.ts:11`) com 0 usos | Aplicar nas 187 restantes; apagar `methodGuard` | Baixo | N |
| E-107 | PLANO_190:304 | Timeout/`AbortController` em toda chamada externa com 504 | Edge | PARCIAL | `fetchExterno` (`_shared/fetch-resiliente.ts:51-76`) em 33 funções; `ErroExterno` não é tratado em nenhum `index.ts` (grep 0) e `erroInterno` só reconhece `ErroPublico` (`envelope.ts:154-166`) → timeout vira **500**; `ai-assistant/index.ts:57` e `function-slots` com `fetch` cru | Mapear `ErroExterno` → 502/504 no envelope; migrar as 2 restantes | Alto | N |
| E-108 | PLANO_190:306 | Idempotência em funções que escrevem | Edge | PARCIAL | Helper por `Idempotency-Key` (`_shared/idempotencia.ts:22-75`) usado só em `create-purchase-order` | Estender às demais funções de criação; decidir tabela `idempotency_keys` × unicidade natural | Médio | S |
| E-109 | PLANO_190:308 | Erros de banco mapeados para 409/403/404/422 | Edge | NAO_IMPLEMENTADO | Sem `mapPgError`; só `ehViolacaoDeUnicidade` (`_shared/idempotencia.ts:66-75`) | Mapeador + códigos no envelope + testes | Médio | N |
| E-110 | PLANO_190:310 | "Linha afetada" obrigatória em update/delete | Front-lógica | PARCIAL | `src/lib/exigirLinhaAfetada.ts` usado em 8 arquivos (ex.: `ConferenciaRecebimento.tsx:203`); `inventoryService.ts:118` e `shippingService.ts:231-236` sem; sem `_shared/db.ts` para edges | Aplicar nos services restantes; util nas edges | Médio | N |
| E-111 | PLANO_190:312 | ESLint: `.update/.delete` exigem `.select` | CI | NAO_IMPLEMENTADO | `eslint.config.js:42-48` só tem regra de `href` | Regra `no-restricted-syntax` | Baixo | N |
| E-112 | PLANO_190:314 | ESLint: `.from(` fora de `services/` | CI | NAO_IMPLEMENTADO | idem | Regra + baseline | Baixo | N |
| E-113 | PLANO_190:316 | Guarda: `.limit()` obrigatório em listagem | CI | NAO_IMPLEMENTADO | `scripts/audit-queries.mjs` inexistente | Script + baseline + job (workflow → dono) | Baixo | S |
| E-114 | PLANO_190:318 | `deno lint`/`deno fmt` no CI | CI | PARCIAL | Regras em `supabase/functions/deno.json:16-41`; `qa.yml` só roda `deno check`/`deno test` (:115-126) | Steps `deno lint` e `deno fmt --check` (workflow → dono) | Baixo | S |
| E-115 | PLANO_190:320 | Cobertura de contrato no `qa-report` | CI | NAO_IMPLEMENTADO | `scripts/qa-report.mjs` sem contrato/422 (grep 0) | % schema específico/contract test/422/auth (depende de E-091) | Baixo | N |
| E-116 | PLANO_190:322 | Padronizar `Deno.serve` e versão da std | Edge | NAO_IMPLEMENTADO | `std@0.168.0` em 224 `index.ts`; `Deno.serve` em 23 | Codemod em lotes | Baixo | N |
| E-118 | PLANO_190:326 | Arquivar funções sem chamador e sem deploy | Edge | PARCIAL | 1 arquivada (`refs/edges-arquivadas/batch-import`, #589/#590); `decisao-edges.json` classifica 118 `nao-publicada` ainda em `supabase/functions/` | Mover as não publicadas sem chamador para fora de `supabase/functions` | Baixo | S |

### F6 · Fluxos quebrados e dado fabricado

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-120 | PLANO_190:337 | Picking valida o código lido (com teste) | Front-lógica | PARCIAL | Comparação existe inline (`PickingPage.tsx:151-163`); nenhum teste a exercita (`PickingPage.fluxo.test.tsx` mocka o scanner, :31) | Extrair a comparação e testá-la | Médio | N |
| E-124 | PLANO_190:345 | Query, realtime e erro do picking | Front-lógica | PARCIAL | Badge testa `"critica"` (`PickingPage.tsx:458`), valor inexistente no enum → urgente não destaca; realtime desligado (`usePicking.ts:18`, chamado sem opção em `PickingPage.tsx:78`) | Destacar `urgente`; ligar realtime | Médio | N |
| E-125 | PLANO_190:347 | Remover código morto/duplicado do picking | Front-lógica | NAO_IMPLEMENTADO | `src/hooks/usePickingOptimization.ts` e `src/components/wms/PickList.tsx` sem importador; `cancelTask` sem UI (`usePicking.ts:86`) | Apagar órfãos; decidir "Cancelar" com motivo | Baixo | N |
| E-127 | PLANO_190:353 | Validação física na conferência: tirar scan/voz simulados | Regra-negócio | NAO_IMPLEMENTADO | `handleScanItem` só seta `true` (`ConferenciaRecebimento.tsx:144-147`); local = 1ª posição `livre` qualquer (:149-162); voz simulada (:242-256) | Comparar código lido com SKU/EAN e posição com `posicoes_estoque`; remover voz | Crítico | N |
| E-128 | PLANO_190:355 | Volumes persistidos e handoff para triagem | Regra-negócio | NAO_IMPLEMENTADO | Volumes inventados `Math.ceil(q/100)` (`ConferenciaRecebimento.tsx:72-86`); nada persiste volumes | Persistir volumes; criar handoff de status | Alto | N |
| E-129 | PLANO_190:357 | Salvar conferência com guarda de transição e campos completos | Front-lógica | PARCIAL | Lock `version` + linha afetada (`ConferenciaRecebimento.tsx:189-203`); sem `.in("status",…)`, sem `conferido_por`; peso/embalagem não gravados (`:52`, só rascunho :310-325); `estoque_posicao` em chamada separada (:206-219) | Via `receivingService` com guarda de status, autor e campos; RPC transacional | Alto | N |
| E-130 | PLANO_190:359 | Importação de NF-e atômica com XML preservado | Banco-função/trigger/view | NAO_IMPLEMENTADO | Inserts diretos e sequenciais com `xml_content: ""` (`src/features/receiving/components/ImportarNFDialog.tsx:83-109`) | Edge/RPC transacional; guardar XML; checar `access_key` duplicada | Alto | N |
| E-131 | PLANO_190:361 | Recebimento: ações faltantes, erro, toast duplicado | UI | NAO_IMPLEMENTADO | Retry = `window.location.reload()` (`RecebimentoPage.tsx:219`); `RecebimentoCard.tsx` sem importador; `receivingService.ts:10-13` sem `.limit` | `refetch`, cancelar com confirmação, `.limit(500)`, apagar card morto | Médio | N |
| E-133 | PLANO_190:367 | Laudo de triagem persiste o que o operador preencheu | Regra-negócio | PARCIAL | Só grava `resultado`, `observacoes`, `data_fim` (`FormularioTriagem.tsx:282-287`); conserto já persiste (:293+) | Persistir quantidades, checklist, defeitos, extravio; validar soma | Alto | N |
| E-134 | PLANO_190:369 | Triagem exige lote e usa SKU real | Regra-negócio | NAO_IMPLEMENTADO | `qualityService.ts:30-31` insere `eventos_triagem` sem exigir `lote_id`/`produto_id` | Scan/seleção de lote obrigatório antes de criar | Alto | N |
| E-135 | PLANO_190:371 | Remover dado fabricado da triagem | UI | PARCIAL | "+50 XP" fixo (`FormularioTriagem.tsx:322,891-893`); `Math.random` de id (`VisualDefectTagging.tsx:26`) | Ligar XP a `useGamificacao` ou remover | Baixo | N |
| E-136 | PLANO_190:373 | Triagem: consultas paginadas, seleção em massa, amostragem | Front-lógica | NAO_IMPLEMENTADO | `qualityService.getAll` sem `.limit`/`range` (`qualityService.ts:5-15`) | `.limit(500)`+range; `getById`; ação em massa ou remover | Médio | N |
| E-137 | PLANO_190:375 | Dashboard do triador: erro e realtime completo | UI | NAO_IMPLEMENTADO | Realtime escuta só `INSERT` (`DashboardTriador.tsx:123-125`) | Escutar `*`; estado de erro | Baixo | N |
| E-138 | PLANO_190:379 | Remover mapa de calor fabricado | UI | NAO_IMPLEMENTADO | Zonas/ocupação literais (`MapaCalorOcupacao.tsx:6-11`), renderizado em `EstoquePage.tsx:485` (rota `/estoque`, `wmsRoutes.tsx:10,55`) | Calcular de `posicoes` ou remover | Alto | N |
| E-139 | PLANO_190:381 | Remover alertas de perda hardcoded | UI | NAO_IMPLEMENTADO | Alertas literais (`AlertaPerdaLogistica.tsx:7-15`), renderizado em `EstoquePage.tsx:475` | Fonte real ou remover | Alto | N |
| E-140 | PLANO_190:383 | Remover "Sugestão IA" fabricada | UI | NAO_IMPLEMENTADO | Toast "IA" com a primeira rua (`EstoqueMapaTab.tsx:57-65`) | Sugerir posições `livre` reais sem rótulo de IA, ou remover | Médio | N |
| E-141 | PLANO_190:385 | Bloquear/liberar em massa com guarda de saldo e confirmação | Regra-negócio | NAO_IMPLEMENTADO | `inventoryService.updateStatus` não checa saldo e ignora erro do log (`inventoryService.ts:90-130`); botões diretos em `Posicoes.tsx:202,212` | Recusar `livre` com saldo>0; AlertDialog; tratar erro do log | Alto | N |
| E-142 | PLANO_190:387 | Ajustes: seletor e aprovação confirmada | UI | PARCIAL | Seletor de produto/lote pronto (`AjustesEstoque.tsx:94-120`); Aprovar/Rejeitar sem confirmação (:432,:444); `useAdjustments.ts:38-47` sem `.limit` | AlertDialog; `.limit`; Zod em quantidades | Médio | N |
| E-143 | PLANO_190:389 | `/inventory` real ou removido | UI | PARCIAL | "Última atualização" = `new Date()` (`InventoryPage.tsx:42`); stubs no-op (`useInventoryCount.ts:72-73`) | `dataUpdatedAt`; remover stubs; filtro de 24 h | Baixo | N |
| E-144 | PLANO_190:391 | Posições: ações mortas, erro ignorado, `.single()` | UI | PARCIAL | 4 botões sem `onClick` (`features/inventory/components/posicao-detalhes/PosicaoActions.tsx:29-44`); `.single()` e erro só no console (`features/inventory/hooks/usePosicaoDetalhes.ts:36,49`) | Ligar/remover botões; estado de erro; recusar delete de posição ocupada | Médio | N |
| E-145 | PLANO_190:393 | Duplicidade de telas de estoque e botões decorativos | UI | NAO_IMPLEMENTADO | `/estoque` e `/posicoes` coexistem (`wmsRoutes.tsx:55,176`); "Imprimir" = só toast (`Posicoes.tsx:192`) | Eleger tela canônica com redirect; ligar/remover botões | Médio | N |
| E-149 | PLANO_190:403 | Transições e lock do romaneio | Regra-negócio | PARCIAL | `confirmarRomaneio` com guarda (`shippingService.ts:180-220`) e cancelamento guardado (:246-265); `atualizarStatus` sem transição válida nem `version` (:223-244) | Máquina de estados + `.eq("version")` + itens resolvidos para "entregue" | Médio | N |
| E-150 | PLANO_190:405 | Botões sem handler na expedição | UI | PARCIAL | `ShippingPage.tsx`: 8 `<Button>`, 4 `onClick` | Ligar "Novo Romaneio"/"Rastrear" ou remover | Baixo | N |
| E-151 | PLANO_190:407 | Expedição: abas vazias, duplicidade, KPIs | UI | PARCIAL | Abas parciais (`ShippingPage.tsx:243,369`); `/expedicao` e `/romaneios` coexistem (`wmsRoutes.tsx:37-38`) | Remover abas vazias; redirect; KPIs datados | Baixo | N |
| E-156 | PLANO_190:419 | Analytics: persistência, previsão rotulada, painéis duplicados | UI | PARCIAL | Dois painéis iniciais (`App.tsx:31` index e `:41` dashboard); filtro de filial só em parte (`useAtividadeRecente.ts:176`, `useOperationalLive.ts:57`) | Unificar painel; filtro de filial em `useCurvaABC`/`DemandForecastPage` | Médio | N |
| E-162 | PLANO_190:433 | Códigos sem colisão (onda) | Banco-tabela | PARCIAL | Check-then-insert (`NovoOndaDialog.tsx:49-69`); `ondas_separacao.codigo` sem UNIQUE em nenhuma migration | UNIQUE + retry no 23505 (DDL → dono) | Médio | S |

### F7 · Administração e permissões

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-163 | PLANO_190:437 | Gestão de usuários real ou removida | UI | PARCIAL | "Alterar cargo" funciona (`UsersPage.tsx:273,324`); "Convidar" sem `onClick` (:203-206), "Desativar" sem efeito (:279), status literal `"ativo" as const` (:81); `admin-invite-user` e `userAdminService` inexistentes | Edge de convite + service, ou remover os botões | Médio | N |
| E-165 | PLANO_190:441 | Configurações: parar de fingir | UI | PARCIAL | Salvamento real; abas "em breve" (`SettingsPage.tsx:228,242`) e "Zona de Perigo" (:259) seguem; `from("system_settings" as any)` (:49,:70) | Remover abas vazias e Zona de Perigo; regenerar tipos | Baixo | N |
| E-166 | PLANO_190:443 | Segurança: remover controles que não fazem nada | Segurança | PARCIAL | "Encerrar Todas" não chama `auth-session-revoke` (`ActiveSessions.tsx:98`); switches sem `onCheckedChange` (`SecurityAlerts.tsx:139,153`) | Ligar à edge existente ou remover; persistir/remover switches | Médio | N |
| E-167 | PLANO_190:445 | Corrida sessão×papel (teste de regressão) | Front-lógica | PARCIAL | Correção feita (`ProtectedRoute.tsx:27`); só existe `src/components/auth/__tests__/RoleRoute.test.tsx` | Teste de `ProtectedRoute` com `roleLoading=true` | Baixo | N |
| E-168 | PLANO_190:447 | Ferramentas admin em produção sem confirmação | Segurança | NAO_IMPLEMENTADO | `SimulationPage.tsx` sem `AlertDialog`/`ConfirmDialog` (grep 0) e chama funções por `fetch` (:70) | Confirmação com lista; tirar cenários não idempotentes; limpeza de telemetria via edge | Alto | N |
| E-169 | PLANO_190:449 | Permissões, auditoria e senha: limites e erro | Front-lógica | PARCIAL | `usePermissions.ts:38-48` sem `.limit`, erro só em console | `.limit(500)`; expor `error`; `isAdmin` no `PermissionsManager`; conferir policy em `pg_policies` | Médio | N |

### F8 · Acessibilidade

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-170 | PLANO_190:453 | Contraste dos tokens ≥ 4,5:1 | UI | PARCIAL | Dark `--muted-foreground: 220 10% 50%` sobre `--card: 220 25% 8%` = **4,40:1** (`src/index.css:465,451`, calculado); claro ok (5,24:1) | Escurecer/clarear o token dark; guarda de opacidade | Médio | N |
| E-171 | PLANO_190:455 | Nome acessível obrigatório em botão de ícone (lint) | CI | PARCIAL | Os botões estão rotulados (medição 02/12); nenhuma regra em `eslint.config.js` impede regressão | Regra de lint para `size="icon"` sem `aria-label` | Baixo | N |
| E-179 | PLANO_190:471 | Mobile: alvo de toque, viewport, componentes mortos | UI | PARCIAL | `BottomNav.tsx`/`PullToRefresh.tsx` removidos; 29 `min-w-[Npx]` fixos em `src/**/*.tsx`; "320 px sem scroll" não medido | Quebrar `min-w` fixos; teste em 320 px | Médio | N |
| E-180 | PLANO_190:473 | Teste a11y automatizado com cobertura real | CI | PARCIAL | `tests/e2e/a11y-smoke.spec.ts:21` só rotas públicas + skip link; nenhum workflow roda o spec | axe nas 8 rotas autenticadas; step no `qa.yml` (workflow → dono) | Médio | S |

### F9 · Estados de tela, formulários, i18n e SEO

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-181 | PLANO_190:477 | Padronizar loading/erro/vazio | UI | PARCIAL | `QueryStateBoundary` inexistente (grep 0); `RecebimentoPage.tsx:219` retry = reload | Boundary + aplicar nas ~35 páginas | Médio | N |
| E-182 | PLANO_190:479 | Formulários com validação e anti-duplo envio | UI | PARCIAL | `LoginForm.tsx`, `ResetPassword.tsx`, `ForgotPassword.tsx` sem `useForm`/`zodResolver`; CSV sem escape em `src/hooks/use-export.ts:224-226` | RHF+Zod nos 3 de auth; usar `rowsToCSV` | Médio | N |
| E-184 | PLANO_190:483 | Título por rota | UI | PARCIAL | ~23 de 107 `<AppLayout` sem `title=` (grep) | Passar `title` ou derivar do handle | Baixo | N |
| E-185 | PLANO_190:485 | i18n real nas telas operacionais | UI | PARCIAL | `t("` só 13× em `PickingPage.tsx`, 6× em `RecebimentoPage.tsx`, 9× em `TriagemPage.tsx`; hard-coded 1568 (baseline 1581, `.i18n-hardcoded-baseline.json`) | Migrar picking/recebimento/triagem para `t()` | Baixo | N |

### F10 · Performance, segurança do front, arquitetura e limpeza

| ID | Fonte | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| E-186 | PLANO_190:489 | Tipos do banco sem casts | Front-lógica | PARCIAL | 8 `supabase as` (`ExportSection.tsx`, `useDuplicate.ts`×6, teste); 18 `from("…" as any)` (ex.: `SettingsPage.tsx:49`) | Union tipada de tabelas; regenerar tipos | Baixo | N |
| E-187 | PLANO_190:491 | CSP, HSTS e headers de segurança; `noopener`; URL assinada | Segurança | COM_FALHA | `vercel.json:1` = `{"ignoreCommand":"exit 0","git":…}` (sem `headers`, sem build/rewrites — regressão #602); `index.html:35-40` diz que os headers "ficam em vercel.json"; `nginx.conf` sem CSP/HSTS; `Etiquetas.tsx:246` `window.open` sem `noopener`; `getPublicUrl` em `src/lib/storage.ts:9-10` | Restaurar `vercel.json` de produção com bloco `headers` (CSP sem `unsafe-eval`, HSTS, frame-ancestors); CSP/HSTS no nginx; `noopener` | Crítico | S |
| E-188 | PLANO_190:493 | Autorização de rotas e fonte da sessão | Segurança | PARCIAL | `featureRoutes.tsx` 5 `ProtectedRoute` / 27 `path=`; `wmsRoutes.tsx` 9 / 31; `getSession()` em `src/middleware/index.ts:7,14` e `useAuthorization.ts:14`; `src/guards`, `src/hoc`, `src/plugins`, `src/config/menu.ts` existem | `ProtectedRoute` com papel nas rotas gerenciais; `getUser()`; apagar módulos mortos | Alto | N |
| E-189 | PLANO_190:495 | Camada de dados e performance | Front-lógica | PARCIAL | `src/lib/queryKeys.ts` inexistente (171 `queryKey: ["` literais); `invalidateQueries()` global em `WMSStatusBadge.tsx:22`; `HelmetProvider` duplo (`main.tsx:41` e `AppProviders.tsx:50`); ref fixo em `index.html:58-61` | Fábrica de chaves; invalidação filtrada; um só HelmetProvider | Médio | N |
| E-190 | PLANO_190:497 | Limpeza de código morto e dívida de tipos | Front-lógica | PARCIAL | 188 hooks em `src/hooks/` sem importador (heurística por nome); `src/plugins/`, `src/hoc/` ainda existem; `no-explicit-any` só `warn` (`eslint.config.js:30`) | Remover em lotes; apagar `plugins`/`hoc`; subir regra | Baixo | N |

---

## Concluídos/obsoletos

- E-001 — IMPLEMENTADO — `supabase/functions/migrate-helper` inexistente; fora de `inventario/estado/banco.json` (`edge_functions.publicadas`, medido 02/12). Rotação de `service_role`/senha do banco: NAO_VERIFICAVEL (ação do dono)
- E-002 — IMPLEMENTADO — `package.json:24` (`tsc --noEmit -p tsconfig.app.json && … tsconfig.node.json`)
- E-003 — IMPLEMENTADO — `.github/workflows/qa.yml:110-126` (setup-deno, `deno check`/`deno test` de `_shared` e dos `contract*.ts`), barra em `qa.yml:214`; `package.json:26` `test:edge`
- E-004 — IMPLEMENTADO — `supabase/functions/deno.json:1-42` (imports, lint, fmt, test); `qa.yml:122` `deno check`
- E-005 — IMPLEMENTADO — `supabase/functions/_shared/testing/contract.ts:24-165` (`servir`, `chamar`, `expectValidationError`, `expectEnvelope`, `fakeSupabase`) + `contract_test.ts`
- E-009 — IMPLEMENTADO — `Dockerfile:5,9,12,34` (node:22-alpine, `npm ci` completo, `COPY nginx.conf`); `nginx.conf:67` SPA fallback. `docker build` não executado
- E-010 — IMPLEMENTADO — `package.json:227-229` `engines.node >=22`; `.nvmrc` = 22; axios/lodash-es/storybook/netlify ausentes do `package.json`
- E-011 — IMPLEMENTADO — `playwright.config.ts:27-29` (`PW_BASE_URL`); `.env.example:13-14`; `package.json:17`
- E-015 — IMPLEMENTADO — `supabase/functions/_shared/schemas.ts:915-944` (`@deprecated validateInput` + `validateInputResponse`); `_shared/validation.ts:5-38` `@deprecated`
- E-016 — IMPLEMENTADO — `supabase/functions/_shared/testing/error_contract_test.ts:34-96` (matriz de casos, 405, 500, request-id)
- E-019 — IMPLEMENTADO — `scripts/codemod-422.mjs`; `grep -lE 'JSON.stringify\((v|__v)\)' supabase/functions/*/index.ts` → 0
- E-023 — IMPLEMENTADO — `src/lib/edge/invoke.ts:24-127` (`invokeFn`, `EdgeValidationError`, `EdgeHttpError`, `fieldErrorsToForm`); `src/lib/edge/__tests__/invoke.test.ts`
- E-026 — IMPLEMENTADO — `public/openapi.json` inexistente; `src/contracts/openapi.json` importado em `src/pages/admin/ApiPortalPage.tsx:6`, rota `admin/api` com `ProtectedRoute admin` (`src/routes/adminRoutes.tsx:50-56`). `curl /openapi.json → 404`: NAO_VERIFICAVEL
- E-074 — OBSOLETO — modo "simulated" não existe: `supabase/functions/_shared/rastreio.ts:21` (`"real" | "indisponivel"`), persistência guardada por `podePersistir` (`rastreio.ts:99`, `carrier-track/index.ts:51`)
- E-080 — OBSOLETO — `integration_logs` existe com RLS: `supabase/migrations/20261121161500_ERP01_integration_backbone.sql:5-33`
- E-117 — IMPLEMENTADO — aceite (anônimo → 401) cumprido pela guarda no código: `reorder-check/index.ts:11`, `stock-alert/index.ts:12`, `alert-expiration/index.ts:14` (`exigirSessaoOuCron`, `_shared/auth.ts:63-81`); decisão de manter `verify_jwt=false` documentada em `docs/agentes/edge-functions.md:22-41` (diverge da ação literal do plano)
- E-119 — IMPLEMENTADO — `src/features/picking/services/pickingService.ts:47,58-62` (RPC, status `concluida`)
- E-121 — IMPLEMENTADO — `pickingService.ts:47,62` RPC; `supabase/migrations/20261123100000_WMS_picking_rpc.sql:10-48`
- E-122 — IMPLEMENTADO — `20261123100000_WMS_picking_rpc.sql:33,77` (guarda de estado + `FOR UPDATE`)
- E-123 — IMPLEMENTADO — `20261123100000_WMS_picking_rpc.sql:100-123` (baixa em `estoque_posicao` com checagem de saldo)
- E-126 — IMPLEMENTADO — `src/routes/wmsRoutes.tsx:119` (`recebimento/:id`) e `:131` (`recebimento/conferencia/:id`)
- E-132 — IMPLEMENTADO — `src/routes/wmsRoutes.tsx:75` (`triagem/:id`); `:361` redirect de `formulario-triagem`
- E-146 — IMPLEMENTADO — `grep "VOL-00\|Logística Central"` em `src` → 0 (medição 02/12: `VolumeChecklist.tsx:27-40`, `ExpedicaoTimeline.tsx:18-28` derivam de props)
- E-147 — IMPLEMENTADO — `src/features/shipping/services/shippingService.ts:180-220` (`confirmarRomaneio` com guarda de concorrência)
- E-148 — IMPLEMENTADO — `shippingService.ts:12,311` (entrega em `comprovantes_entrega`; premissa de coluna `status` em `romaneio_itens` estava errada)
- E-152 — IMPLEMENTADO — `src/features/dashboard/hooks/useDashboard.ts:93-137` (filtros `.gte` do início do dia)
- E-153 — IMPLEMENTADO — `Math.random` em `src/features/dashboard` → 0 (grep); medição 02/12
- E-154 — IMPLEMENTADO — medição 02/12 (invalidações apontam para chaves reais); `useRealtimeKPIs.ts:69` canal único
- E-155 — IMPLEMENTADO — medição 02/12 (`useMovimentacoes.ts:8-24` com pageSize/intervalo; `useOperationalLive` com `head:true`)
- E-157 — IMPLEMENTADO — `src/pages/orders/OrdersPage.tsx` com mutações/ações (8 `onClick`/`useMutation`); medição 02/12
- E-158 — OBSOLETO — `CustomerDetailPage.tsx` (257 linhas) e `WarehouseDetailPage.tsx` (325) não são stubs (medição 02/12)
- E-159 — IMPLEMENTADO — `src/pages/customers/CustomersPage.tsx:66,115` (soft delete `ativo:false` + toggle de inativos)
- E-160 — IMPLEMENTADO — `src/hooks/useProdutos.ts:19,56-67` (paginação server-side); `src/pages/Produtos.tsx:42`; `src/pages/FornecedoresAvancado.tsx:55-71` (resultado real, falhas reportadas)
- E-161 — IMPLEMENTADO — `useRFID`, `useWeightScale`, `useCarrierIntegration` inexistentes (find); `grep "SKU-\|Roteiriza" src/pages/Armazenamento.tsx` → 0
- E-164 — IMPLEMENTADO — `src/pages/admin/RolesPage.tsx:24,60-84` (`usePermissions`, contagem real em `user_roles`, `isError`)
- E-172 — IMPLEMENTADO — medição 02/12: 3 `<Input>` sem rótulo, todos legítimos; 173 `htmlFor`
- E-173 — IMPLEMENTADO — `src/components/layout/AppLayout.tsx:18,147` (`SkipLinks`)
- E-174 — IMPLEMENTADO — medição 02/12: 0 `DialogContent` sem título/descrição
- E-175 — IMPLEMENTADO — `src/components/ui/table.tsx:62` (`scope` por padrão)
- E-176 — IMPLEMENTADO — medição 02/12 (sem pendência listada em "190 · F8-F9")
- E-177 — IMPLEMENTADO — `src/components/common/AppProviders.tsx:13,60` (só `Sonner`)
- E-178 — IMPLEMENTADO — `index.html:2` `lang="pt-BR"`; `src/i18n/index.ts:41` `languageChanged`; `prefers-reduced-motion` em `status-badge.tsx:42`, `Confetti.tsx:14`
- E-183 — IMPLEMENTADO — `confirm()` nativo 0 em produção (barrado por `eslint.config.js:50-56`); `src/lib/mutationCache.ts`

---

## Contradições e regressões

1. **Regressão — `vercel.json` da `main` (PR #602, `a70e321`, 05/12)**: o arquivo virou `{"ignoreCommand":"exit 0","git":{"deploymentEnabled":{"contexto":false}}}` — sem `buildCommand`/`outputDirectory`/`rewrites` (o SPA fallback saiu) e com `ignoreCommand: exit 0`, que manda a Vercel pular todo build. A mensagem do commit diz que o objetivo era a branch `contexto`, mas foi aplicado na `main`. E `index.html:35-40` afirma que "a declaração real [dos headers] fica em vercel.json" — nunca houve bloco `headers` (nem antes de #602). Qual é a produção viva (Lovable × Vercel) segue NÃO VERIFICADO (AGENTS.md).
2. **F665 marcado como resolvido (#582, "webhooks de entrada exigem assinatura HMAC")**, mas `carrier-webhooks` — o único dos 5 publicado — segue com `auth.getUser()` e sem HMAC (`carrier-webhooks/index.ts:15-28`). O HMAC entrou em `stripe-webhook`/`webhook-receiver`/`shipping-track-webhook`/`webhook-handler`, todos **não publicados**, e nenhum tem `verify_jwt=false` em `config.toml` → emissor externo leva 401 da plataforma antes do código. No `stripe-webhook` o formato de headers (`x-webhook-signature`/`x-webhook-timestamp`) é incompatível com a Stripe. No `webhook-handler`, `exigirSessaoOuCron` (`:31`) roda antes do HMAC e barra qualquer emissor externo.
3. **F184/F186 (`f9e1c4a`, "74 funções… agora usam erroInterno")**: 23 `index.ts` continuam com `catch → status 400` e `error.message` cru (lista: `ai-sentiment, alert-monitor, auth-change-password, auth-refresh-token, auth-reset-password, boleto-generate, cache-invalidate, create-payment-intent, create-subscription, edi-process, generate-csv, generate-excel, generate-putaway-list, integration-correios, invoice-generate, label-print, lot-tracking, nfe-process, payment-create, pix-generate, queue-retry, webauthn-auth-verify, webauthn-register-verify`).
4. **F182/F183 (`fa97678`, "504 quando aborta")**: `ErroExterno` (504/502) é lançado, mas nenhum `index.ts` o trata e `erroInterno` só preserva o status de `ErroPublico` (`envelope.ts:155-157`) → timeout de terceiro chega ao cliente como **500 INTERNAL_ERROR**. E `ai-assistant/index.ts:57` (publicada, chamada pelo front) ainda usa `fetch` cru.
5. **OpenAPI × envelope real**: o cabeçalho de `scripts/gen-openapi.mjs:6-8` diz "toda função responde 422 com `{ error: { code, message }, fields[], request_id }`"; o envelope real é `{success:false, error:<string>, code, details}` (`envelope.ts:44-49`). O front (`invoke.ts`) lê os dois formatos, então não quebra — mas o contrato publicado em `/admin/api` está errado (E-022).
6. **Regra 400 × 422 dentro do próprio código**: `_shared/http.ts:9` diz "400 é requisição malformada (JSON ilegível…)"; `corpoValidado` responde **422 INVALID_JSON** (`envelope.ts:185-191`), enquanto `webhook-handler/index.ts:68-70` e `parseMultipart` respondem 400.
7. **AGENTS.md desatualizado (afeta E-010/E-012/E-185)**: (a) diz que `cypress`/`@percy/cypress` seguem no `package.json` — `grep -c cypress package.json package-lock.json` → 0; (b) diz thresholds `12/55/25/12` e que `hooks/` fica fora da cobertura — real `6/8/5/6` (`vitest.config.ts:29-34`) e `src/hooks/**` incluído (`:20`); (c) diz baseline `i18n:hardcoded` de 739 — real 1581 (`.i18n-hardcoded-baseline.json`, total).
8. **Auditoria de 29/11 (`p190-f0`/`p190-f1`) desatualizada**: marca E-003 PARCIAL e E-004/E-005/E-010/E-011/E-015/E-016/E-019/E-022/E-023/E-024/E-025/E-026 como NÃO IMPLEMENTADO; no HEAD, 10 delas estão implementadas e as demais parciais. A medição de 02/12 (`08-MEDICAO`) diz cobrir "334 etapas", mas não tem nenhuma linha de F0/F1.
9. **Avanços posteriores a 02/12 não refletidos em `08-MEDICAO`**: E-107 (PENDENTE → PARCIAL: `fetch-resiliente.ts` em 33 funções), E-118 (PENDENTE → PARCIAL: `batch-import` arquivada), E-179 (`BottomNav`/`PullToRefresh` apagados), E-047 (default do token Bitrix removido), E-091/E-092 (inventário de deploy em `decisao-edges.json`/`banco.json`).
10. **Contagem de edges**: `inventario/estado/edges.json` (02/12) tem 246; o HEAD tem 247 `index.ts` (entrou `function-slots`, #598); `banco.json` lista 100 publicadas e 147 sem deploy.
11. **E-047 × decisão do dono**: o plano manda transformar o Bitrix em edge `integration-bitrix` com segredo server-side; segundo a memória do usuário (nota de 28/11), o dono decidiu tirar o Bitrix24 do ecossistema — sobra só apagar `src/config/bitrix24-client.ts` (294 linhas) e o re-export de `src/config/index.ts:47`.
