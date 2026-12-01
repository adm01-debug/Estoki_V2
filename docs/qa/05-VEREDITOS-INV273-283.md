# Veredito "advogado da implementação" — INV#273 a INV#283 (idx 710–720)

Checkout: HEAD `37217c6` (main, 28/11/2026). Verificação estática nesta sessão — sem `npm run build`,
sem acesso a produção, sem editar código. Tentei derrubar cada status proposto; nenhum caiu, mas três
itens ganharam evidência nova relevante (710, 712, 718) por migrations recém-aplicadas no próprio HEAD.

## idx 710 — INV#273 (ON CONFLICT de move_stock/transferir_estoque sem constraint única correspondente)

**Veredito: mantido — não implementado** (evidência reforçada).

- `supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:96,105` — tabela nasce com
  `UNIQUE(posicao_id, produto_id, lote_id)` (3 colunas).
- Última definição de `move_stock`: `20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:179` —
  `ON CONFLICT (posicao_id, lote_id)` (2 colunas, sem `produto_id`). Confirmado que é a vigente:
  `grep -rln "CREATE OR REPLACE FUNCTION public.move_stock" supabase/migrations/*.sql` só retorna essa
  migration e uma anterior (20260512213303).
- Última definição de `transferir_estoque`: `20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:78` —
  `ON CONFLICT (produto_id, posicao_id)` (2 colunas, sem `lote_id`). Idem, confirmado vigente.
- **Prova em produção, no próprio repo**: `supabase/migrations/20261128100000_WMS_estoque_posicao_chave_upsert.sql:3-6`
  — comentário da migration (datada 28/11/2026, mesmo dia do HEAD) registra sonda real contra produção
  (`diag-producao`, run `45783591842`): `ON CONFLICT (produto_id, posicao_id)` → `42P10 there is no unique
or exclusion constraint matching the ON CONFLICT specification`; só `ON CONFLICT (posicao_id, produto_id,
lote_id)` foi aceito. Isto confirma, com teste real e não só leitura estática, exatamente o erro que o
  achado original previu para `transferir_estoque`.
- Essa mesma migration **não corrige** `move_stock`/`transferir_estoque`: só troca a UNIQUE de 3 colunas
  para `NULLS NOT DISTINCT` (linhas 21-26); não cria índice de 2 colunas nem redefine o corpo das duas
  funções (nenhum `CREATE OR REPLACE FUNCTION` para `move_stock`/`transferir_estoque` depois de
  20260712221346, confirmado por grep). O `ON CONFLICT (posicao_id, lote_id)` de `move_stock` continua
  estruturalmente no mesmo descompasso (2 colunas contra uma UNIQUE de 3) e falharia pelo mesmo motivo.
- Lacunas: o bug é real e persiste no HEAD; falta saber se algum caminho de app já evita essas duas RPCs
  na prática (não verificado nesta sessão).

## idx 711 — INV#274 (erro cru do Postgres e botão oculto do EmptyState em /estoque)

**Veredito: mantido — parcial** (achado piora na verificação: o diálogo nem chega a montar).

- Rota confirmada: `src/routes/wmsRoutes.tsx` carrega `EstoquePage` em `path="estoque"`; o componente é
  `src/features/inventory/pages/EstoquePage.tsx`.
- `EstoquePage.tsx:236` — `{error instanceof Error ? error.message : "Erro desconhecido"}`: mensagem crua
  do erro exibida direto ao usuário, confirmado.
- `EstoquePage.tsx:250-263` — `EmptyState` recebe `action.onClick` que só dispara haptics
  (`EstoquePage.tsx:253-256`, comentário "O dialog é aberto pelo wrapper") e, como `children`, um
  `NovaPosicaoDialog` envolvendo `<Button className="hidden" />`.
- **Achado novo**: `src/components/ui/empty-state.tsx:7-59` — `EmptyStateProps` não declara `children` e o
  corpo do componente (linhas 27-58) nunca renderiza `{children}`. Logo o `NovaPosicaoDialog` passado em
  `EstoquePage.tsx:260-262` **nunca é montado no DOM** — não é só um botão oculto, é um diálogo que não
  existe na árvore. O único botão que o usuário vê é o interno do `EmptyState`
  (`empty-state.tsx:48-55`), que só dá haptic feedback e não abre nada.
- Ordem de prioridade confirmada: `loading` (220-225) → `error` (227-243) → lista vazia (245-267). Não
  localizei, nesta verificação, um caminho que mostre "vazio" no lugar de "erro" — mantenho a lacuna do
  achado original quanto a esse sub-ponto específico.

## idx 712 — INV#275 (produtos sem separação por filial/tenant e policy USING (true))

**Veredito: mantido — parcial** (incerteza de produção reduzida por evidência do próprio repo).

- `src/integrations/supabase/types.ts:3549` (dentro do bloco `produtos: { Row: {...} }`) — `tenant_id:
string` já existe na tabela `produtos`.
- `supabase/migrations/20260713105443_865dfc58-538d-4fb7-8566-837286eeeef8.sql:22-26` — policy de SELECT
  em `produtos` ainda é `USING (true)`, confirmado.
- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:50-94` — cria policy `RESTRICTIVE`
  `tenant_isolation` em 70 tabelas, incluindo `produtos` (linha no array `v_tabelas`), com
  `USING (tenant_id IS NULL OR tenant_id = effective_tenant_id())`. RESTRICTIVE combina por `AND` com as
  permissivas `USING(true)`: isola mesmo sem reescrever a policy antiga.
- **Achado novo**: `supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:3-10` (datada
  27/11/2026, um dia antes do HEAD) documenta medição direta em produção
  (`scripts/diag/probe-db.sh`, citada no comentário) confirmando que `tenant_isolation` já está
  `RESTRICTIVE` (74 restritivas × 261 permissivas) e que não há linha com `tenant_id` nulo. É o próprio
  código do repositório relatando ter consultado produção — reduz bastante, mas não zera, a incerteza de
  "aplicação não verificada" apontada no achado original (esta sessão não consultou `pg_policies`
  diretamente).
- Lacuna que permanece: "tenant" aqui isola por cliente/organização, não por filial/armazém dentro do
  mesmo tenant — `produtos.Row` não tem coluna de unidade distinta de `tenant_id`. Se o achado original
  queria dizer "filial" nesse segundo sentido, a lacuna continua real.

## idx 713 — INV#276 (log_audit_event grava entity_id nulo a partir de useProdutos)

**Veredito: mantido — não implementado.**

- `src/hooks/useProdutos.ts:74,91,106` — chama `log.custom("create"/"update"/"bulk_create", "produtos",
{...})`, sem `entityId`.
- `src/hooks/useAuditLog.ts:69-70` — `custom: (action, entityType, metadata) => logAction.mutate({
action, entity_type: entityType, metadata })`: assinatura não tem parâmetro de `entity_id`.
- `src/services/auditService.ts:28` — `entity_id?: string` opcional; linha 86 — `p_entity_id:
entry.entity_id` (fica `undefined` quando a chamada vem de `custom`).
- `supabase/migrations/20260513140135_415e8ffb-e33e-407b-a9ee-996af6aee255.sql:34-80` — corpo completo de
  `log_audit_event` lido: grava `p_entity_id` exatamente como recebido (linha 73 do `INSERT`), sem
  nenhuma lógica de derivar `entity_id` a partir de `p_metadata`.
- Lacunas: cadeia de código é conclusiva; não executei o fluxo real (auditoria só leitura) para ver a
  linha gravada em produção.

## idx 714 — INV#277 (sem caminho funcional de entrada de saldo em Armazenamento/Endereçamento/EstoqueToolbar)

**Veredito: mantido — parcial.**

- `src/pages/Armazenamento.tsx` (559 linhas) carregado por `src/routes/wmsRoutes.tsx:13,106`; grep por
  `insert|rpc(|.update(` no arquivo inteiro: **zero ocorrências** — tela puramente de leitura.
- `src/features/inventory/components/EstoqueToolbar.tsx:34` — `handleImport` faz
  `supabase.from("produtos_estoque" as any).insert(produtos)`; tabela `produtos_estoque` **não existe**
  (zero ocorrências em `src/integrations/supabase/types.ts` e em `supabase/migrations/*.sql`) — a única
  ação de "entrada" desta toolbar quebra em runtime (42P01).
- `src/pages/EndereçamentoAutomatico.tsx`, carregado por `src/routes/featureRoutes.tsx:38,277,281`
  (`path="enderecamento"`) — `confirmarArmazenamento` (linhas 181-198) faz `INSERT` real em
  `estoque_posicao` (linhas 182-186, sem `lote_id`) e depois `UPDATE` em `posicoes_estoque` (linhas
  192-195): caminho funcional, contradiz o achado genérico só para esta tela.
- Lacuna nova: esse `INSERT` (sem `ON CONFLICT`) numa reentrada na mesma posição/produto sem lote colide
  com a `UNIQUE(posicao_id, produto_id, lote_id)` (ver idx 710) e falha ou duplica em vez de somar
  quantidade — não testado em runtime.

## idx 716 — INV#279 (alert-stock-low e reorder-suggestions respondendo 404, sem chamador)

**Veredito: mantido — não verificável estaticamente** (quanto a deploy); código confirma órfãs.

- `supabase/functions/alert-stock-low/index.ts` e `supabase/functions/reorder-suggestions/index.ts`
  existem com `index.ts`.
- Chamadores reais: as duas funções agendadas por `cron.schedule` (ver idx 717) são **outras**,
  `stock-alert` e `reorder-check` (`supabase/migrations/20261121110000...sql:14`,
  `20261121120000...sql:14`), confirmadas via `ls supabase/functions/` (existem as 4: `alert-stock-low`,
  `stock-alert`, `reorder-suggestions`, `reorder-check` — nomes parecidos, funções distintas).
  `grep -rln "reorder-suggestions"` fora do próprio diretório: zero. `grep -rln "alert-stock-low"` fora
  do próprio diretório: zero (o único hit dentro do arquivo é autorreferência em mensagem de erro,
  `alert-stock-low/index.ts:98,105`).
- Lacuna: deploy real (404 ou não) é estado de plataforma, não verificável nesta sessão; código morto por
  falta de chamador está confirmado independente disso.

## idx 717 — INV#280 (aplicação das migrations EST01 — stock-alert/reorder-check cron — não verificada)

**Veredito: mantido — não verificável estaticamente.**

- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql`,
  `20261121110000_EST01_reorder-check-cron.sql:13-17` (`cron.schedule('reorder-check-daily', '30 6 * *
*', ...)`) e `20261121120000_EST01_stock-alert-cron.sql:13-17`
  (`cron.schedule('stock-alert-daily', '45 6 * * *', ...)`) confirmados no repo.
- `supabase/migrations/20261126090000_SEC_edges-cron-com-credencial.sql` reagenda os mesmos dois jobs
  (mais `alert-expiration-daily`) com `Authorization` via `vault.decrypted_secrets`.
- Lacuna: aplicação em produção (`cron.job`) é fato de banco, não verificável nesta sessão (apply manual,
  sem ledger).

## idx 718 — INV#281 (nenhuma migration cria pg_cron/pg_net; nada lê net._http_response)

**Veredito: mantido — não implementado quanto ao código**, com lacuna de produção resolvida por evidência
do próprio repo.

- `grep -rniE "CREATE EXTENSION" supabase/migrations/*.sql | grep -iE "pg_cron|pg_net"` → zero resultados.
- `grep -rn "net\._http_response" supabase/migrations/*.sql supabase/functions/**/*.ts` → zero resultados:
  nenhum código lê a tabela de respostas assíncronas do pg_net.
- **Achado novo**: `supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:1-10` (26/11/2026)
  documenta medição real em produção (workflow `diag-producao.yml`, run `45756104163`): das 12 execuções
  via `pg_net` observadas, 4 deram timeout de 5000 ms (`"Timeout of 5000 ms reached"`) e 8 devolveram
  200 — ou seja, **pg_cron e pg_net estão de fato ativos e operando em produção** (confirmado por execução
  real registrada no repo, não suposição). A mesma migration nota que `cron.job_run_details` marca
  "succeeded" mesmo quando o `net.http_post` interno deu timeout — o que casa com o achado de que nada lê
  `net._http_response`: as falhas de rede ficaram invisíveis até essa medição manual via workflow.
- Resumo: extensão habilitada fora de migration (confirmado por execução real, não só hipótese); ausência
  de leitura de `net._http_response` no código confirmada e, por essa medição, mostrada como o motivo de
  timeouts passarem despercebidos.

## idx 719 — INV#282 (fuso horário do cron.schedule não verificado)

**Veredito: mantido — não verificável estaticamente.**

- `supabase/migrations/20261121120000_EST01_stock-alert-cron.sql:2,14` e
  `20261121110000_EST01_reorder-check-cron.sql:2,14` — comentários citam "06:45"/"06:30", mas o
  `cron.schedule` usa só a expressão cron, sem parâmetro de timezone.
- `grep -rniE "timezone" supabase/migrations/*.sql` — único hit fora de contexto de cron é
  `timezone('utc'::text, now())` em `20260521103249_ac506458-f9b6-4a80-b501-91b5d21a6c4c.sql:11,12,23`
  (default de coluna `created_at`/`updated_at`/`timestamp`), não um `ALTER DATABASE`/`SET
cron.timezone`. Isso é indício (não prova) de que a convenção do banco é UTC.
- Lacuna: fuso efetivo do `cron.schedule` depende de GUC de produção, não verificável nesta sessão.

## idx 720 — INV#283 (varreduras de alertas/reposição sem .limit())

**Veredito: mantido — não implementado.**

- `supabase/functions/stock-alert/index.ts:21-23` (`produtos`), `:31-33` (`alertas_config`) e `:39-44`
  (`alertas_historico`) — nenhum `.select(...)` tem `.limit()`.
- `supabase/functions/reorder-check/index.ts:19-21` (`suppliers`) e `:27-29` (`products`) — idem.
- `grep -n "\.limit(" supabase/functions/stock-alert/index.ts supabase/functions/reorder-check/index.ts`
  → zero ocorrências nos dois arquivos inteiros.
- `supabase/migrations/20261121110000...sql` e `20261121120000...sql` confirmam que são as 2 funções
  reais com `cron.schedule` (06:30 e 06:45).
- Lacuna: corte silencioso pelo `db-max-rows` do PostgREST em bases grandes continua possível; valor exato
  do limite do projeto não verificado (produção).

## Resumo

10/10 mantidos. Nenhum caiu com a leitura mais profunda; três (710, 712, 718) ganharam evidência de
produção citada no próprio repo (migrations de 26–28/11/2026) que reforça o achado original em vez de
contradizê-lo. Nenhuma edição de código foi feita nesta sessão (auditoria só leitura).
