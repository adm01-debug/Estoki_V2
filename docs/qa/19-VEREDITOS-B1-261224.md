# Vereditos B1 re-medidos — 24/12/2026

Checkout: HEAD `a633a9f46` (main). Verificação estática nesta sessão (leitura de código e busca de
importadores); sem `npm run build`, sem acesso a produção e sem alterar código fora deste documento e do
`B1-plano190.md`.

Itens relidos: E-042, E-048, E-125, E-127, E-130, E-133, E-134, E-138, E-139, E-140, E-141, E-144, E-145
(e E-162, medido e endereçado em PR próprio). Rodada 26/12: E-034, E-042 (ampliado), E-043, E-049, E-064, E-116.

## E-125 — Remover código morto/duplicado do picking

**Veredito: PARCIAL (era NAO_IMPLEMENTADO).**

- A metade "Cancelar com motivo" saiu do papel: `src/features/picking/pages/PickingPage.tsx:91` desestrutura
  `cancelTask`, `:240` chama `cancelTask(activeTask.id, motivo)` quando o modo é `cancelar`, e `:396` abre a
  exceção de cancelamento. `usePicking.ts:87-93` é quem executa (`pickingService.cancelarTarefa`).
- Continua faltando a limpeza dos dois órfãos: `src/hooks/usePickingOptimization.ts` e
  `src/components/wms/PickList.tsx` seguem sem nenhum importador no HEAD (busca por caminho em `src/` → 0
  resultados fora dos próprios arquivos). É decisão de produto apagar (são componentes de apresentação por
  props) ou ligar numa tela.

## E-134 — Triagem exige lote e usa SKU real

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/services/qualityService.ts:19` define `TriagemInsertSchema` com `lote_id` obrigatório; `:51-54`
  (`create`) faz `TriagemInsertSchema.parse(triagem)` antes de inserir — não existe mais caminho que grave
  triagem sem lote.
- A UI usa o diálogo que escolhe o lote: `src/features/quality/pages/TriagemPage.tsx:47` importa
  `IniciarTriagemDialog`, `:253` guarda o estado e `:779` renderiza.

## E-141 — Bloquear/liberar em massa com guarda de saldo

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/services/inventoryService.ts:132-154`: ao liberar posição, lê `estoque_posicao` e recusa com mensagem
  quando há saldo ("Posição com saldo não pode ficar livre").
- `:128` e `:184` guardam o status anterior (`status_anterior`) para o log da mudança, em vez de registrar
  sem contexto.

## E-144 — Posições: ações mortas e erro ignorado

**Veredito: RESOLVIDO (era PARCIAL).**

- `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx` tem `onClick` em todas as ações:
  `:49` rastreabilidade, `:57` movimentações, `:64` picking, `:74` editar, `:90`/`:99` liberar e `:108`
  bloquear.
- `src/services/inventoryService.ts:198` impede apagar endereço ocupado antes de chegar ao erro cru de FK.

## E-145 — Duplicidade de telas de estoque e botões decorativos

**Veredito: PARCIAL (era NAO_IMPLEMENTADO).**

- As duas rotas continuam existindo (`src/routes/wmsRoutes.tsx:54` `/estoque` e `:169` `/posicoes`), mas com
  papéis distintos: `/estoque` é consulta com `RoleRoute` de operador/supervisor/admin; `/posicoes` é edição
  de endereço protegida por `ProtectedRoute` de admin/supervisor. Não são a mesma tela.
- O "Imprimir" decorativo saiu: `src/pages/Posicoes.tsx` não tem mais `window.print` nem toast de impressão.
- O que resta é decisão de menu: manter as duas entradas ou renomear para deixar a diferença visível.

## E-127 — Conferência de recebimento valida item e local

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- O scan do item compara com o cadastro: `ConferenciaRecebimento.tsx:250-284` consulta `produtos` e aceita só
  quando o código lido casa com `sku` ou `barcode` do produto da triagem; `setItemScanned(true)` só roda no
  caminho de sucesso.
- O scan do local valida de verdade: `:285-315` consulta `posicoes_estoque` por `codigo`, recusa status fora
  de `livre|ocupado` e grava `posicaoDestinoId`; a gravação usa esse id, não "primeira posição livre".
- A voz não é mais simulada: `:50` importa `useSpeechRecognition` e `:468-543` liga `iniciarVoz`/`pararVoz` e
  converte o número ditado.

## E-133 — Laudo de triagem persiste o que o operador preencheu

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `FormularioTriagem.tsx:386-406` chama `concluirTriagem({ triagemId, ...dadosConclusao, testeFuncionalOk,
testeFuncionalObs, observacoes, checklist, amostragem })` numa transação só.
- `src/features/quality/services/triagemConclusao.ts:131-165` manda `p_quantidade_aprovada/reprovada`,
  `p_checklist` e amostragem ao RPC `concluir_triagem` do banco.
- O "Validar Parcial" (`:327-339`) grava rascunho local e mantém o laudo aberto, como planejado.

## E-130 — Importação de NF-e atômica com XML preservado

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/features/receiving/components/ImportarNFDialog.tsx:102` chama o RPC `import_nfe` (nada de inserts
  sequenciais).
- `supabase/migrations/20261212091000_F028_import_nfe_transacional_207.sql:76-86` grava `xml_content`
  (coalesce do payload) e `status` na mesma transação; a baseline `00000000000000` já traz o corpo atual.

## E-042 — Painel admin de eventos de webhook

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/pages/admin/WebhookEventsPage.tsx:20-25` lista `webhook_events` com total e paginação via
  `useWebhookEvents`; a rota `admin/webhook-events` está registrada em `src/routes/adminRoutes.tsx:140-149`
  com `ProtectedRoute allowedRoles={["admin"]}`; há teste em `WebhookEventsPage.test.tsx`.

## E-048 — CORS

**Veredito: PARCIAL (era NAO_IMPLEMENTADO).**

- A origem desconhecida não é refletida: `_shared/cors.ts:30` devolve `permitidas[0]` quando o `Origin` não
  está na lista (e a lista vem de `APP_ORIGINS`).
- Falta o "webhooks sem CORS": `supabase/functions/carrier-webhooks/index.ts` ainda responde com
  `getCorsHeaders` num endpoint máquina-a-máquina.

## E-138 / E-139 / E-140 — Dados fabricados na tela de estoque

**Veredito: RESOLVIDO nas três (já constava assim; reconfirmado).**

- `MapaCalorOcupacao.tsx:21-49` agrupa as posições reais por zona; `AlertaPerdaLogistica.tsx:37-41` lê
  `ocorrencias_perda` do banco; `EstoqueMapaTab.tsx:70` rotula a sugestão como vinda do cadastro de posições
  ("não de IA").

## E-168 — Ferramentas admin sem confirmação

**Veredito: RESOLVIDO (era NAO_IMPLEMENTADO).**

- `src/pages/admin/SimulationPage.tsx:7` importa `ConfirmDialog` e `:209` exige confirmação antes de disparar
  as funções não idempotentes em produção.

## E-162 — Códigos sem colisão (onda)

**Veredito: em PR, aguardando aprovação (era PARCIAL).**

- `public.ondas_separacao.codigo` continua sem restrição de unicidade e o diálogo faz check-then-insert.
- Produção tem o efeito medido: 12 ondas para 3 códigos (`OND-0001`, `OND-0002`, `OND-0003` com 4 repetições
  cada, criadas em minutos seguidos em 10–12/08/2026, dados de demonstração).
- Correção na PR #1188: índice único `(tenant_id, codigo)` + retry no 23505 em `NovoOndaDialog`. É DDL em
  produção e depende de aprovação do dono.

## E-109 — Erros de banco mapeados para 409/403/404/422

**Veredito: IMPLEMENTADO (era NAO_IMPLEMENTADO — "Sem `mapPgError`").**

- `supabase/functions/_shared/envelope.ts:204` exporta `mapPgError`: `23505` → 409 `CONFLICT`, `42501` → 403
  `FORBIDDEN`, `PGRST116` → 404 `NOT_FOUND`, `23514` → 422 `VALIDATION_ERROR`, com fallback por texto
  (`duplicate key`, `permission denied`, `contains 0 rows`, `violates check constraint`).
- `erroInterno` (`:240`) passa o erro pelo mapa, então o caminho de exceção não vira 500 genérico.
- `deno test supabase/functions/_shared/envelope_test.ts` → 13/13 ok.
- Continua aberto, como item separado, o passivo de 23 `catch` que devolvem `error.message` cru (E-021/E-107).

## E-163 — Gestão de usuários (convidar, desativar, sessões)

**Veredito: RESOLVIDO (era PARCIAL).**

- Convite: `src/pages/admin/UsersPage.tsx:193-227` (`handleEnviarConvite`) invoca `admin-convidar-usuario`
  (`:206`); o botão tem handler (`:606`). A edge está publicada e marcada `mantem` em
  `scripts/edge-functions/decisao-edges.json`, cria `convites_usuario` + `auth.admin.createUser`, grava papel
  escopado por tenant e vincula `tenant_members`.
- Desativar/reativar: `handleAlterarStatus` (`:262`) grava `desativado_em`, com diálogo de confirmação
  (`:648-670`); o status exibido vem do banco (`:104`), não é mais literal.
- Sessões: `auth-session-list` (`:290`) e `auth-session-revoke` (`:314,336`) são edges reais
  (`decisao-edges.json:257,265`).
- A guarda de admin do convite passou a ser por tenant (PR #1196): antes `has_role` global deixava admin de
  outro tenant convidar.

## Bloco webhooks/contratos — E-027, E-034, E-041, E-051, E-052, E-058, E-075, E-076

Releitura feita porque o B1 foi medido em 05/12 e o pacote de contratos entrou depois. Oito itens que
estavam marcados como `NAO_IMPLEMENTADO` já têm código na `main`; só **E-034** (parcial) segue pendente.

### E-027 — ADR de webhooks → **RESOLVIDO**

`docs/adr/0002-webhooks.md` existe e responde as sete decisões que o item pedia: entrada × saída (`:36`),
HMAC-SHA256 com janela de 5 min (`:46`), idempotência (`:80`), persistir antes de processar (`:112`), por que
não há `tenant_id` (`:129`), versionamento (`:143`) e por que `webhook-handler` não é genérico (`:162`).

### E-034 — Schemas estritos por webhook → **PARCIAL**

`supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts` existe com o schema estrito e o porquê de
cada escolha (por que não há v2, por que `type` não é enum fechado). Falta só `CarrierWebhookSchema`, que
continua em `_shared/schemas.ts` (import em `carrier-webhooks/index.ts:6`, uso em `:75-76`) e não migrou para
`contracts/webhooks/`.

### E-041 — `withLogging` + `x-request-id` nos webhooks → **RESOLVIDO**

`withLogging` está em **5 de 5** webhooks (`webhook-receiver`, `carrier-webhooks`, `webhook-handler`,
`shipping-track-webhook`, `stripe-webhook/handler.ts`) e também em `metrics`, `cron-daily`, `cron-weekly` e
`db-alert-monitor`. O `x-request-id` sai em toda resposta por `_shared/logger.ts:85` e em toda resposta de erro
por `_shared/envelope.ts:77`; coberto por `_shared/http_test.ts:34` e `_shared/testing/error_contract_test.ts:58,79`.

### E-051 — Política de versionamento (ADR) → **RESOLVIDO**

`docs/adr/0003-versionamento-contratos.md`.

### E-052 — Registry de contratos versionados → **RESOLVIDO**

`_shared/contracts/registry.ts` com `HEADER_VERSAO_CONTRATO` (`X-Estoki-Contract-Version`),
`CODIGO_VERSAO_NAO_SUPORTADA` (`UNSUPPORTED_VERSION`), `DOC_DEPRECACAO_PADRAO` (→ `docs/webhooks/RUNBOOK-SUNSET.md`),
`MARCA_CONTRATO`, `resolveVersion`, `aplicarUpcasts` e `comHeadersDeVersao`. Testes ao lado: `registry_test.ts`
e `registry_policy_test.ts`.

### E-058 — Teste "v1 nunca quebra sem Sunset" → **RESOLVIDO**

`_shared/contracts/registry_policy_test.ts` declara o item no cabeçalho (`:2`) e cobre: política do diretório
(`:118`), nomes de contrato únicos (`:131`), varredura não vazia (`:148`), Sunset no passado reprova (`:175`),
default não pode ser a versão mais nova (`:200`), contrato de versão única aprovado (`:220`), upcast obrigatório
para versão não canônica (`:230`) e canônica depreciada reprovada (`:250`).

### E-057 — Golden files de compatibilidade → **RESOLVIDO (26/12, PR #1206)**

`_shared/contracts/golden/stripe-webhook.v1/` tem **13 envelopes válidos** (todo evento de `EVENTOS_TRATADOS`,
mais um tipo não tratado e um de conta conectada) e **7 inválidos**, um por decisão do contrato. `compat_test.ts`
roda **23 testes** e reprova se algum evento tratado ficar sem golden — o buraco real era esse: um campo novo que
a Stripe acrescente ao `Event` levava 422 em todo evento (envelope `.strict()`) e nenhum teste antigo percebia.
Prova red: trocar `created: z.number().int()` por `z.string().datetime()` dá **7 passed / 16 failed**.
`golden/LEIAME.md` fixa a regra: golden válido que passa a falhar é a Stripe mudando contra nós — nunca relaxar o
golden.

### E-091 — Inventário executável função × contrato → **RESOLVIDO (26/12, PR #1207)**

`scripts/contract-inventory.mjs` cruza as **216** pastas de função, os contratos do registry e
`decisao-edges.json`, e gera `docs/contratos/INVENTARIO.md`. `--check` reprova contrato órfão (nome sem função),
versão duplicada e versão depreciada sem sunset. O número que importa do primeiro inventário: **1 de 216 funções
tem contrato** — só `stripe-webhook` (v1, ativa, e não publicada).

### E-189 — Camada de dados e performance → **PARCIAL (26/12, PR #1208)**

`src/lib/queryKeys.ts` nasceu com as **35 raízes WMS reais** (`lotes-list`, `ondas-list`, `produtos-busca`…) e
`ehChaveWms`; `WMSStatusBadge.tsx:26` passa a invalidar só o domínio de estoque — antes um `invalidateQueries()`
sem filtro refazia as **203** queries do app, inclusive as de telas que o usuário não estava vendo. O
`HelmetProvider` duplo aninhado (`main.tsx` + `AppProviders.tsx`) foi reduzido a um. A ref "fixa" de
`index.html:58-61` é **falso positivo**: são `dns-prefetch`/`preconnect` do Supabase, corretos. Falta migrar as
203 telas para a fábrica — dívida de padronização, não bug.

### E-035..E-039 — Contract tests dos webhooks → **E-036 e E-039 RESOLVIDO; E-035/E-037/E-038 PARCIAL (26/12, PR #1210)**

O único contract test de webhook existente era **teatro**: `webhook-handler/contract.test.ts` redefinia um
`WebhookSchema` local com zod e chamava um `mockProcess` que nunca importava a função — passava verde com o
handler quebrado. Havia outros dois na mesma linha: `webhook-handler/index.test.ts` (mesmo mock de schema) e
`tests/webhook-handler_test.ts` (fazia `fetch` em `localhost:54321`, stack inexistente, e aceitava **401 como
sucesso** no caso de payload inválido). Os três foram apagados; as assertivas de schema que tentavam provar
(evento vazio, evento > 200, `data` com default `{}`, `event_id`) agora usam o `WebhookEventSchema` real.

- **E-036 `stripe-webhook` — RESOLVIDO.** 4 testes HTTP reais: GET **405** `Allow: POST`; POST sem
  `stripe-signature` **401 `UNAUTHORIZED`**; assinatura inválida **401**; sem `STRIPE_WEBHOOK_SECRET`
  **503 `DEPENDENCY_ERROR`**. O caso 503 é o que protege o negócio: se virasse 200 o Stripe pararia de reenviar
  e o pagamento se perderia em silêncio.
- **E-039 `webhook-handler` — RESOLVIDO.** 7 testes: GET e POST sem sessão **401**, inclusive com corpo fora do
  contrato — prova que a guarda de sessão vem **antes** da validação (o mock escondia exatamente isso).
- **E-035/E-037/E-038 — PARCIAL.** Contrato de schema exercitado (`CarrierWebhookSchema` com `.strict()`;
  `GenericPayloadSchema` com teto de 100 KB). O HTTP não é exercitável hoje: essas três funções registram o
  `serve()` do std@0.168 e o harness `_shared/testing/contract.ts` só desvia `Deno.serve`.

**Prova red:** teste descartável esperando 405 no GET do `webhook-handler` falhou com `AssertionError: Values are
not equal` (a `Response` real é 401) — confirma que a asserção mede o handler e não um mock.
Suítes: contract tests **84 passed**; `_shared` **435 passed**; `deno fmt --check` limpo.

### E-075 — `send-email-alert` com `parseBody` → **RESOLVIDO**

`send-email-alert/index.ts:5` importa `parseBody` de `_shared/http.ts`, usa em `:35` com `EmailAlertSchema`
(`_shared/schemas.ts:7`). O `safeParse` local com 400 montado à mão saiu.

### E-076 — WebAuthn fora do `GenericPayloadSchema` → **RESOLVIDO**

`grep -rn GenericPayloadSchema supabase/functions/webauthn-*/index.ts` → zero ocorrências nas 4 funções.

### E-043 — Reprocessamento idempotente (`webhook-replay`) → **RESOLVIDO (26/12, PR #1212)**

Antes: `ls supabase/functions/webhook-replay` → inexistente. Agora existe a função inteira, com painel admin
ligado a ela (`WebhookEventsPage` → botão `Reprocessar` só em `status === "erro"`).

- `reprocessar.ts`: lê o evento por `event_id`; recusa **404** se não existe, **409** se já
  `processado`/`ignorado`/`recebido` (reprocessar evento em trânsito duplicaria efeito), **422** se a origem não
  tem handler.
- **Ponto medido que quase quebrou**: `webhook-handler/index.ts:40` roda `exigirSessaoOuCron` **antes** do HMAC.
  O replay chama a função de dentro do servidor, sem sessão de usuário — então repassa o `authorization` do admin
  que pediu o replay e o `x-cron-secret` quando presente. Não amplia privilégio: o chamador já passou por
  `exigirAdmin`.
- Reassina com `x-estoki-replay` para o HMAC do destino validar; `AbortSignal.timeout(20_000)`.
- `contract_test.ts`: **13 testes** sem rede. Prova red/green feita: removendo o repasse do `authorization` →
  `12 passed | 1 failed`; restaurado → `13 passed | 0 failed`.
- `config.toml`: `[functions.webhook-replay] verify_jwt = false` (a guarda é `exigirAdmin` no código).

### E-049 — Documentação por webhook → **RESOLVIDO (26/12, PR #1213)**

`docs/webhooks/` já tinha `RUNBOOK-SUNSET.md`; faltava a doc por webhook. Entraram `README.md` (tabela dos 5
webhooks + 8 regras comuns + exemplo `openssl` + versionamento) e um arquivo por função: `stripe.md`,
`webhook-handler.md`, `carrier-webhooks.md`, `webhook-receiver.md`, `shipping-track-webhook.md`.

Duas precisões que a leitura do código obrigou: idempotência **não** vale para `webhook-receiver` nem
`shipping-track-webhook` (não gravam `webhook_events`), e `status='erro'` do carrier só é marcado quando há
`tracking_code`. `npx prettier --check docs/webhooks` limpo.

### E-064 — Runbook de sunset → **RESOLVIDO (já estava em `main`)**

`docs/webhooks/RUNBOOK-SUNSET.md` tem 87 linhas e está em `main` desde 13/12. O veredito anterior do B1
("`docs/webhooks/` inexistente") estava errado — não faltava documento, faltava medir.

### E-042 — Painel de eventos de webhook → **RESOLVIDO, ampliado (26/12, PR #1212)**

A página já existia (o B1 dizia o contrário): `src/pages/admin/WebhookEventsPage.tsx`, rota em
`adminRoutes.tsx:141` com `ProtectedRoute allowedRoles={["admin"]}` e menu em `sidebarNavData.ts:332`. O que
faltava era usar o que a migration `20261222100000_SEC_webhook_events_retomada.sql` acrescentou: `status`,
`erro`, `tentativas`. Entraram a coluna `status` (`recebido/processado/erro/ignorado`) e o botão
**Reprocessar** (só em `erro`), com toast de sucesso/erro.

### E-034 — Schemas estritos por webhook → **PARCIAL (3 de 5, PR #1211)**

`_shared/contracts/webhooks/` passa a ter `stripe-webhook.v1.ts`, `carrier-webhooks.v1.ts` e
`webhook-handler.v1.ts`, mais um `index.ts` que **não** reexporta (reexportar duplicaria o contrato em
`descobrirContratos` e dispararia a guarda de nome repetido). `webhook-receiver` e `shipping-track-webhook`
continuam em `GenericPayloadSchema` porque o payload deles é aberto por design — e a unificação dos dois é a
E-032, que depende de ADR. Por isso PARCIAL, não RESOLVIDO.

### E-116 — Padronizar `Deno.serve` e versão da std → **NAO_IMPLEMENTADO (recontado em `main`, 26/12)**

`std@0.168` em **203** arquivos de `supabase/functions/`; `Deno.serve` em **27** das **216** pastas com
`index.ts` — 189 ainda usam o `serve()` antigo, que sobe servidor real e por isso quebra o harness de contract
test (`servir()` desvia só `Deno.serve`; com `serve()` dá `AddrInUse`). Codemod por lotes, não em uma PR.
