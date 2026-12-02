# Auditoria — revisão de 10 itens entre o commit `1412962` e o HEAD `37217c6`

> Verificação estática, lida diretamente no checkout (branch base `main`, commit de referência da
> revisão `37217c6`, rebaseado sobre `476f510` no momento do commit desta auditoria — diff conferido:
> só `supabase/functions/_shared/schemas.ts` mudou entre os dois, com 175 linhas adicionadas ao final,
> nada que afete os trechos citados abaixo). Cada item tinha um status proposto por uma revisão anterior
> (`rv_neg.json`, idx = idx original, lente "cética da mudança": todos marcados `mudou=melhorou`); aqui
> foi reaberto e confirmado com evidência de arquivo:linha. Nenhum arquivo de código foi alterado por
> esta auditoria.

## Resumo

| idx | Título                                                  | Status final     | Mudou    |
| --- | ------------------------------------------------------- | ---------------- | -------- |
| 144 | Edge function expiry-alert (Alerta de Vencimento)       | **parcial**      | melhorou |
| 150 | Edge function sla-alert (Alerta de SLA)                 | **parcial**      | melhorou |
| 151 | Edge function slack-notification (Notificação Slack)    | **parcial**      | melhorou |
| 152 | Edge function stock-alert (Alerta de Estoque)           | **implementado** | melhorou |
| 153 | Spec OpenAPI 3.1 em `public/openapi.json`               | **parcial**      | melhorou |
| 156 | OpenAPI cobre IA (ai-assistant)                         | **parcial**      | melhorou |
| 160 | OpenAPI cobre Recebimento (nfe-import)                  | **parcial**      | melhorou |
| 165 | API pública documentada                                 | **parcial**      | melhorou |
| 171 | Validação Zod em 212/212 Edge Functions (body blindado) | **parcial**      | melhorou |
| 175 | Dashboard Principal (`src/pages/Dashboard.tsx`)         | **parcial**      | melhorou |

## Detalhe por item

### idx 144 — Edge function expiry-alert (Alerta de Vencimento) — **parcial**

- `supabase/functions/expiry-alert/` continua não existindo; `grep -rn "expiry-alert" src supabase .github`
  sem ocorrências de chamador.
- `supabase/functions/alert-expiration/index.ts` (140 linhas) lê lotes reais
  (`data_validade, quantidade_atual`, linhas 43-46), mapeia produtos (linhas 56-64) e grava em
  `alertas_historico` evitando duplicata por lote ativo (linhas 66-120); usa `exigirSessaoOuCron`
  (linha 13) e `validateInput(AlertExpirationSchema, ...)` (linha 23).
- `supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:82-98` agenda
  `cron.schedule('alert-expiration-daily', '0 7 * * *', ...)` com `net.http_post` para
  `.../functions/v1/alert-expiration` e header `x-cron-secret` (linha 95) — cron real e autenticado, não
  mais órfão.
- `grep -n "withLogging" supabase/functions/alert-expiration/index.ts` → 0 ocorrências.
- Lacuna confirmada: nome documentado "expiry-alert" continua inexistente (só o equivalente
  `alert-expiration`); sem `withLogging`.

### idx 150 — Edge function sla-alert (Alerta de SLA) — **parcial**

- `supabase/functions/sla-alert/` continua não existindo; `grep -rn "sla-alert" src supabase .github`
  sem ocorrências.
- `supabase/functions/alert-sla-breach/index.ts` (54 linhas) agora exige autenticação real via
  `supabaseClient.auth.getUser()` (linhas 13-27), devolvendo 401 sem usuário — ausente na auditoria
  anterior.
- Linhas 38-43: a função ainda só monta e devolve
  `{ success: true, function: "alert-sla-breach", data: body, timestamp }` — não persiste nem notifica
  nada; `grep -n "withLogging"` → 0 ocorrências; `grep -rn "alert-sla-breach" src supabase/migrations
.github` fora do próprio arquivo → 0 chamadores.
- Lacuna confirmada: nome documentado "sla-alert" continua inexistente; o equivalente
  `alert-sla-breach` ganhou autenticação, mas ainda é stub (não persiste/notifica) e continua sem
  chamador.

### idx 151 — Edge function slack-notification (Notificação Slack) — **parcial**

- `supabase/functions/slack-notification/` continua não existindo; `grep -rn "slack-notification" src
supabase .github` sem ocorrências.
- `supabase/functions/notify-slack/index.ts` (71 linhas) agora faz `fetch` real para o webhook do Slack
  (linhas 48-56) com `exigirSessao` (linha 24) e `NotifySlackSchema` via Zod (linhas 15-20), e trata
  erro do Slack devolvendo 502 (linhas 58-61) — deixou de ser stub que só ecoava o payload.
- `grep -n "withLogging"` → 0 ocorrências; `grep -rn "notify-slack" src supabase/migrations .github`
  fora do próprio arquivo → 0 chamadores.
- Lacuna confirmada: nome documentado "slack-notification" continua inexistente; `notify-slack` passou
  a notificar de fato, mas continua sem chamador (código morto) e sem `withLogging`.

### idx 152 — Edge function stock-alert (Alerta de Estoque) — **implementado**

- `supabase/functions/stock-alert/index.ts` (79 linhas) consulta produtos reais (`estoque_minimo,
estoque_maximo, ponto_pedido`, linhas 21-23) somando `estoque_posicao.quantidade` (linhas 26-29), usa
  `alertas_config` para as regras (linhas 33-35) e grava em `alertas_historico` evitando duplicata por
  produto+tipo (linhas 40-59).
- `exigirSessaoOuCron` (linha 11) e `try/catch` (linhas 14/72) presentes.
- `supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql` cria `produtos`,
  `estoque_posicao` e `alertas_historico`/`alertas_config` com `GRANT` + `ENABLE ROW LEVEL SECURITY` +
  `CREATE POLICY` (tabelas confirmadas na migration).
- `supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:68-79` agenda
  `cron.schedule('stock-alert-daily', '45 6 * * *', ...)` com `net.http_post` para
  `.../functions/v1/stock-alert` e header `x-cron-secret` — cron real e autenticado.
- `grep -n "withLogging"` → 0 ocorrências (função só é chamada via cron, sem input de usuário — Zod no
  corpo não aplicável).
- Integração ponta a ponta confirmada: edge + tabelas com RLS + cron real autenticado. Única lacuna
  residual é a ausência de `withLogging`, que não derruba o critério de "implementado" (observabilidade,
  não integração).

### idx 153 — Spec OpenAPI 3.1 em `public/openapi.json` — **parcial**

- `python3 -c "import json; print(len(json.load(open('public/openapi.json'))['paths']))"` → `248`
  paths, cobrindo essencialmente as 247 edge functions do repo.
- `public/openapi.json` `servers[0].url` = `https://ookjbflsnoefnsixrspc.supabase.co/functions/v1` —
  projeto oficial (`supabase/config.toml:1`), gap antigo resolvido.
- `public/openapi.json` `info.contact` = `{"name": "ESTOKI", "url": "https://estoki.app"}` — não mais
  Lovable/cart-bloom-connect.
- `public/openapi.json` `info.description` ainda contém "Lovable Cloud" (início da descrição).
- `grep -rn "openapi" package.json .github/workflows` → nenhum workflow ou script valida o schema dos
  248 paths em si; há apenas teste de domínio (`src/lib/__tests__/seo-canonico.test.ts`) checando
  servers/contact.
- Lacuna confirmada: ainda não há validação/lint do schema OpenAPI em si; descrição ainda cita "Lovable
  Cloud".

### idx 156 — OpenAPI cobre IA (ai-assistant) — **parcial**

- `public/openapi.json` `servers[0].url` fixado em `ookjbflsnoefnsixrspc` (confirmado acima).
- `components.schemas.AiAssistantInput` exige `prompt` (`required: ["prompt"]`); a edge
  (`supabase/functions/_shared/schemas.ts`, `AiAssistantSchema`) exige `message` (`z.object({ message:
z.string().min(1).max(8000), context: z.unknown().optional() })`) — seguir o spec gera 400 na edge
  real (`supabase/functions/ai-assistant/index.ts:14-20` valida com `AiAssistantSchema` e devolve 400 em
  caso de falha).
- `paths./ai-assistant.post.responses` só documenta `"200"` — a edge emite 400 (linha 19) e lança
  erro não tratado em runtime (sem bloco de erro 500 explícito, mas o `try` externo do `serve` não
  aparece no arquivo — qualquer exceção não capturada estoura como 500 do runtime Deno), nenhum dos
  dois documentado.
- Lacuna confirmada: contrato ainda diverge do Zod real (`prompt` vs `message`); respostas de erro reais
  ainda fora do spec.

### idx 160 — OpenAPI cobre Recebimento (nfe-import) — **parcial**

- `public/openapi.json` `paths./nfe-import.post.responses` documenta `"200"` e `"400"` (via
  `$ref: "#/components/responses/BadRequest"`) — mas `supabase/functions/nfe-import/index.ts:17` emite
  405 (`Method not allowed`, método != POST) e `:127` emite 500 em qualquer exceção; nenhum dos dois
  está no spec.
- `components.schemas.NfeImportInput` exige só `xml` (`required: ["xml"]`); a edge valida
  `NfeImportSchema` (`supabase/functions/_shared/schemas.ts:64-76`) que exige `xml_content` OU
  `access_key` — seguir o spec (`xml`) continua gerando 400 na edge real.
- `servers[0].url` confirmado correto (`ookjbflsnoefnsixrspc`, igual ao idx 153/156).
- Lacuna confirmada: schema de input ainda diverge do Zod real (`xml` vs `xml_content`/`access_key`);
  405 e 500 reais ainda não documentados.

### idx 165 — API pública documentada — **parcial**

- `servers[0].url`, `info.contact` corretos (confirmados nos idx 153/156/160 acima).
- `public/openapi.json` tem 248 paths cobrindo as edge functions do repo (confirmado no idx 153).
- `info.description` ainda cita "Lovable Cloud" (confirmado no idx 153).
- `src/routes/adminRoutes.tsx:51-57` — rota `admin/api` continua com
  `<ProtectedRoute allowedRoles={["admin"]}>`, só para admin; não há entrada de menu fora do próprio
  portal (não verificado aqui um menu lateral, mas a rota em si segue restrita a admin).
- `grep -rn "api_keys" supabase/migrations/*.sql` → 0 ocorrências — nenhuma tabela/migration de API keys
  próprias para clientes externos.
- `components.securitySchemes.apiKey` = `{"type": "apiKey", "in": "header", "name": "apikey"}` —
  genérico, sem chave própria distinta da do Supabase.
- Lacuna confirmada: portal ainda só admin; sem chave de API própria para clientes externos; descrição
  ainda cita Lovable Cloud; contratos de várias operações hand-written ainda divergem do Zod real (ver
  idx 156, 160).

### idx 171 — Validação Zod em 212/212 Edge Functions (body blindado) — **parcial**

- `find supabase/functions -mindepth 2 -maxdepth 2 -name index.ts | wc -l` → **247** funções (não 212
  nem 248).
- `grep -lE "validateInput|safeParse|\.parse\(|GenericPayloadSchema" supabase/functions/*/index.ts | wc
-l` → **182** funções com marcador direto.
- `grep -l "corpoValidado" supabase/functions/*/index.ts | wc -l` → **28** funções usando o wrapper
  `supabase/functions/_shared/envelope.ts` (`corpoValidado()`, que chama `schema.safeParse` internamente
  — ex.: `supabase/functions/dashboard-stats/index.ts:22` usa `corpoValidado(req,
DashboardStatsSchema)`).
- `comm -12` entre as duas listas acima → **0** de interseção — são conjuntos disjuntos, cobertura real
  somando **210/247** (~85%), não os 212/248 declarados em nenhum documento.
- As 6 funções multipart seguem sem nenhuma validação Zod: `upload-file/index.ts:7-9`,
  `upload-image/index.ts:34`, `upload-multiple/index.ts:7-9`, `parse-excel/index.ts:11-13`,
  `parse-pdf/index.ts:11-13`, `merge-pdfs/index.ts:17-31` — todas leem `formData()` direto, sem Zod.
- `scripts/audit-zod.mjs:18` mantém `process.exit(0)` (gate informativo); `.github/workflows/qa.yml:85`
  mantém `continue-on-error: true` no step `Zod coverage (Edge Functions)`.
- Lacuna confirmada: 37/247 funções sem marcador de validação Zod no corpo, incluindo as 6 multipart;
  gate `audit:zod` continua apenas informativo, não bloqueia CI; o número declarado (212, sobre total de 248) não corresponde a nenhuma contagem real (182 direto, ~210 incluindo `corpoValidado`, sobre total
  real de 247).

### idx 175 — Dashboard Principal (`src/pages/Dashboard.tsx`) — **parcial**

- `src/features/dashboard/hooks/useDashboard.ts:93` declara `hoje` e é usado de fato: linha 117
  (`triagensHoje`, `.gte("created_at", inicioDoDiaISO)`), linha 130 (`entradasHoje`,
  `.gte("data_recebimento", hoje)`), linha 137 (`saidasHoje`, `.gte("data_conferencia",
inicioDoDiaISO)`) — a lacuna antiga de "hoje não usado / KPIs não filtrados" foi corrigida.
- `giroMedio` continua quebrado: a query em `rastreamento_historico` (linhas 147-151) mantém
  `.limit(1)`; linha 247 usa `giroData.data?.length` (no máximo 1) como `totalMovimentacoes` — `giroMedio`
  praticamente sempre ~0 (ou 1/totalPosicoes).
- `valorParado` continua usando `peso_unitario` em vez de preço/custo: linha 143 seleciona
  `produtos(sku, nome, peso_unitario)` e linha 241 calcula `valor = quantidade * peso_unitario`.
- `src/pages/DashboardPage.tsx` não existe mais no checkout (`ls` confirma ausência) — página morta
  removida. `src/App.tsx:15` importa `Dashboard` de `./pages/Dashboard` (rota `/dashboard`) e
  `src/App.tsx:17` importa `Index` de `./features/dashboard/pages/DashboardPage` (rota `/`) — dois
  dashboards distintos em rotas diferentes continuam existindo, ainda que o arquivo morto antigo tenha
  sido removido.
- Lacuna confirmada: `giroMedio` ainda inválido pelo `.limit(1)`; `valorParado` ainda calculado com
  `peso_unitario`, não preço/custo; continuam dois dashboards distintos (`/` e `/dashboard`).

## Metodologia

- Cada afirmação acima foi lida diretamente no arquivo citado neste checkout (`/home/user/Estoki_V2`,
  remoto `main` em `476f510` no momento do commit desta auditoria) com `Read`/`grep`/`python3 -c
json.load`, sem reaproveitar texto da revisão anterior sem reconferir.
- Antes de reclassificar, foi conferido que nenhum dos arquivos citados mudou entre o commit base
  `37217c6` (HEAD no momento em que a tarefa foi definida) e `476f510` (ponta de `origin/main` no
  momento do commit), exceto adições ao final de `supabase/functions/_shared/schemas.ts` que não afetam
  os schemas citados.
- Esta auditoria não executou SQL contra produção, não acessou banco, não rodou `npm install`/scripts
  que gravam no repo e não alterou nenhum arquivo de código — apenas leu o estado atual do repositório
  para confirmar os 10 itens listados (todos mantidos com o mesmo status proposto pela revisão anterior,
  `rv_neg.json`).
