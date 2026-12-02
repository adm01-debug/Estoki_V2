# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — edge-orfas

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 3                  | 3        | 8          | 1                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F046. F046 — 153 das 247 edge functions não existem em produção (404)

- **Fonte:** `docs/qa/03-ACHADOS.md:442` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - docs/agentes/edge-functions.md:119 afirma 'nenhum workflow faz supabase functions deploy', mas deploy-functions.yml:120 de fato roda o comando (via gatilho manual) — a doc está imprecisa e merece correção, independente do veredito deste item
- **Evidência no HEAD:**
  - o achado depende de sondar HTTP OPTIONS/GET contra o projeto Supabase em produção (ookjbflsnoefnsixrspc.supabase.co), o que esta sessão tem instrução explícita de não fazer
  - estaticamente: `ls -d supabase/functions/*/ \| grep -v '_shared\\|tests' \| wc -l` ainda dá 247 — nenhuma das pastas foi apagada no repo desde o achado
  - não há nenhum workflow/script no repo (confirmado em docs/agentes/edge-functions.md:117, citado no próprio achado) que publique ou remova funções automaticamente — deploy continua manual

### F047. F047 — 216 das 247 funções não têm nenhum chamador

- **Fonte:** `docs/qa/03-ACHADOS.md:452` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - as 206 funções órfãs restantes não foram documentadas como contrato real (docs/agentes/edge-functions.md) nem decididas em lote por prefixo, como pedia a correção sugerida
- **Evidência no HEAD:**
  - docs/agentes/base_fatos_head.md (inventário regerado neste HEAD) linha 164: 'total 247 \| sem chamador (206)' — caiu de 216 (achado) para 206, ou seja 10 funções a mais ganharam chamador
  - a lista de chamadores no mesmo inventário (linhas 165+) mostra alert-expiration com 4 referências em migrations + 1 outra-edge + 3 ci_config, reorder-check/stock-alert idem — consistente com a correção do F044
  - mesmo assim 206/247 (83%) continuam sem nenhum chamador, então o diagnóstico central do achado (a imensa maioria é inalcançável) permanece válido

### F175. F175 — 65 funções deployadas sem chamador

- **Fonte:** `docs/qa/03-ACHADOS.md:1772` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Nenhuma das 65 funções foi despublicada ou removida
  - Status de deploy real (200 vs 404) é NÃO VERIFICÁVEL estaticamente sem probe em produção (fora do escopo)
- **Evidência no HEAD:**
  - Busquei se as pastas das funções citadas como prioritárias para despublicar foram removidas: `ls supabase/functions/{bulk-delete,cleanup-old-data,data-migration,external-db-bridge,delete-file,create-payment-intent,create-subscription,auth-login,auth-register}` — todas as 9 testadas ainda existem no repo
  - Não há registro de baixa em docs/agentes/edge-functions.md (procurei por 'despublicad', 'órfã', '65 funç' — sem ocorrência de uma lista de baixa)

### F177. F177 — 7 das 25 funções chamadas pelo front só são usadas pela SimulationPage

- **Fonte:** `docs/qa/03-ACHADOS.md:1792` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As 7 funções continuam sem consumidor de produto real; a lógica (abc-analysis/dashboard-stats) existe mas ninguém no produto a chama
  - Status real de resposta de simulation-test (404 ou não) é NÃO VERIFICÁVEL sem probe em produção
- **Evidência no HEAD:**
  - src/pages/admin/SimulationPage.tsx:39-60 — lista de cenários idêntica à do achado: health-check, dashboard-stats, calculate-kpis, abc-analysis, check-reorder, nfe-import (x2), export-data
  - src/hooks/useABCAnalysis.ts:12 e src/features/dashboard/hooks/useDashboard.ts:87 — `abc-analysis`/`dashboard-stats` continuam só como `queryKey` do TanStack Query, sem nenhum `.invoke("abc-analysis")`/`.invoke("dashboard-stats")` real (confirmei com grep por `invoke` nos dois arquivos: nenhum hit)
  - `grep -rln` por esses 7 nomes em src/ fora de SimulationPage: só retorna os próprios hooks de queryKey, não um invoke real

### F178. F178 — cron-daily e batch-import não deployadas, matando a cadeia para queue-process/expiration-check/stock-movement

- **Fonte:** `docs/qa/03-ACHADOS.md:1802` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Cadeia cron-daily→queue-process/stock-movement continua morta (não deployada) e não documentada como descontinuada
  - Status real de deploy é NÃO VERIFICÁVEL estaticamente sem probe em produção
- **Evidência no HEAD:**
  - supabase/functions/cron-daily/index.ts, cron-weekly/index.ts, batch-import/index.ts, queue-process/index.ts, stock-movement/index.ts — todos ainda existem no repo (`ls` confirma os 5 diretórios)
  - supabase/functions/cron-daily/index.ts continua invocando stock-alert/expiration-check/queue-process (mesmas linhas do achado)
  - Não há commit entre o HEAD avaliado e agora removendo essas pastas (`git log --oneline -- supabase/functions/cron-daily supabase/functions/batch-import supabase/functions/queue-process` só mostra histórico anterior ao achado)

### F179. F179 — reorder-check (cron) e check-reorder duplicam a mesma regra sobre tabela não populada

- **Fonte:** `docs/qa/03-ACHADOS.md:1812` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - check-reorder não foi removida nem reorder-check corrigida para usar dados reais
  - O alerta diário de reposição continua operando sobre colunas sempre zeradas
- **Evidência no HEAD:**
  - supabase/functions/check-reorder/index.ts:4,7-8 — ganhou `exigirSessao` (não é mais pública), mas mantém o filtro inválido `.lte("stock_quantity", supabase.rpc("get_reorder_point"))` (linha 16, passando uma Promise como valor) exatamente como no achado
  - supabase/functions/reorder-check/index.ts:5,10-11 — também ganhou `exigirSessaoOuCron`, mas continua sendo uma função redundante com check-reorder (não foi apagada)
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:8-13,19-26 — as colunas/tabelas 'backbone' continuam existindo com `DEFAULT 0`/vazias, sem nenhum INSERT populando com dados reais de `estoque_posicao`/`lotes`

### F180. F180 — 12 funções auth-* deployadas sem chamador, incluindo auth-login com e-mail/senha

- **Fonte:** `docs/qa/03-ACHADOS.md:1822` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As 12 funções auth-* continuam publicadas e sem rota/hook no front
  - auth-login/index.ts continua recebendo e-mail/senha como endpoint vivo sem uso
- **Evidência no HEAD:**
  - Todas as 12 pastas (auth-2fa-setup, auth-2fa-verify, auth-change-password, auth-login, auth-logout, auth-refresh-token, auth-register, auth-reset-password, auth-session-list, auth-session-revoke, auth-social-login, auth-verify-email) continuam existindo em supabase/functions/
  - `grep -rln` pelos 12 nomes em src/ não retorna nenhum arquivo — nenhum chamador foi adicionado
  - src/hooks/useWebAuthn.ts:93,144,178,229 continua sendo o único consumidor de auth próprio (as 4 webauthn-*), confirmando que o restante segue órfão

### F330. F330 — Três implementações concorrentes de alerta de vencimento, só uma viva

- **Fonte:** `docs/qa/03-ACHADOS.md:3369` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - expiration-check e seu chamador cron-daily não foram apagados
  - Baixa em produção não verificável nesta sessão
- **Evidência no HEAD:**
  - `supabase/functions/check-expiration/` NÃO EXISTE MAIS (removida) — `ls` retorna "No such file or directory"
  - docs/agentes/edge-functions.md:13-14 agora documenta: "`expiration-check`/`check-expiration` (`check-expiration` removida em 26/11/2026 — F436 em `docs/qa/03-ACHADOS.md`; a oficial é `alert-expiration`)" — exatamente a correção sugerida, para a parte de check-expiration
  - supabase/functions/alert-expiration/index.ts:38+ continua a implementação real (lê `lotes`, grava alertas), com cron em supabase/migrations/20261121130000_AUTO01_alert-expiration-cron.sql:14-15 e atualizações subsequentes (20261126090000, 20261126120000, 20261126190000)

### F331. F331 — picking-optimize (edge) e usePickingOptimization (hook) seguem mortos, nenhum ligado em Ondas.tsx

- **Fonte:** `docs/qa/03-ACHADOS.md:3379` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Plugar usePickingOptimization em Ondas.tsx ou decidir usar a edge
  - Apagar o lado não escolhido para não manter duas implementações mortas
- **Evidência no HEAD:**
  - supabase/functions/picking-optimize/index.ts existe (108 linhas) e continua sem chamador no repo.
  - src/hooks/usePickingOptimization.ts:8 continua com 38 linhas, `grep -rn usePickingOptimization src/` só retorna a própria definição.
  - src/pages/Ondas.tsx:59 e :134 usam `.from("ondas_separacao")` direto no Supabase; zero `functions.invoke` no arquivo — confirma que nem a edge nem o hook foram plugados na tela.

### F332. F332 — carrier-webhooks continua exigindo JWT de usuário e só ecoando o payload, sem persistência

- **Fonte:** `docs/qa/03-ACHADOS.md:3389` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar guarda de sessão de usuário por validação de assinatura do provedor de transporte
  - Persistir o evento recebido (hoje só ecoa validation.data)
- **Evidência no HEAD:**
  - supabase/functions/carrier-webhooks/index.ts:17-26 monta cliente com o Authorization da requisição, chama auth.getUser() e devolve 401 sem usuário — sem mudança.
  - supabase/functions/carrier-webhooks/index.ts:34-39 só retorna `{success:true, function:"carrier-webhooks", data:validation.data}`, nenhum `supabase.from(...).insert` no arquivo.
  - `grep -rln carrier-webhooks src/ supabase/` só retorna o próprio arquivo — nenhum chamador real.

### F333. F333 — stockService continua reimplementando movimentação sobre o schema EN, zero consumidores reais

- **Fonte:** `docs/qa/03-ACHADOS.md:3399` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Decidir entre apagar stockService.ts + a linha no barrel + teste, ou reescrever sobre lotes/produtos (PT) e ligar a uma tela real
- **Evidência no HEAD:**
  - src/services/stockService.ts:34-63 ainda lê `products.stock_quantity`/`stock_movements` e usa o cast `(supabase.from as unknown as SupabaseFrom)` (linhas 3-4).
  - src/services/index.ts:22 ainda exporta `export * from "./stockService"`.
  - `grep -rn 'from "@/services"' src/` não retorna nenhuma linha — nenhuma tela consome o barrel.

### F334. F334 — AGENTS.md ainda afirma 248 funções e cita migrate-helper, que não existe mais

- **Fonte:** `docs/qa/03-ACHADOS.md:3409` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Corrigir AGENTS.md:102-104 para 247 funções e substituir a menção de migrate-helper por reorder-check/stock-alert/alert-expiration (os que hoje têm verify_jwt=false em supabase/config.toml)
  - Marcar E-001 como concluído em docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:80
- **Evidência no HEAD:**
  - AGENTS.md:102-104 (texto atual, HEAD) continua: "248 funções com index.ts" e "só migrate-helper tem verify_jwt = false".
  - `find supabase/functions -maxdepth 2 -name index.ts \| wc -l` = 247 (confirma a divergência).
  - `ls supabase/functions/migrate-helper` → "No such file or directory" (diretório não existe).
