# ADR 0002: Webhooks de entrada — assinatura, idempotência e persistência

## Status

Aceito (etapa E-027 do `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md`). O dono autorizou decidir
sem perguntar; cada decisão abaixo cita o estado medido em 02/12/2026 e o que muda.

## Contexto medido (02/12/2026, neste checkout)

O repo tem **5 funções com nome de webhook**. Medido arquivo por arquivo:

| Função                            | Linhas | Auth hoje                                                            | Resposta de sucesso hoje                 |
| --------------------------------- | -----: | -------------------------------------------------------------------- | ---------------------------------------- |
| `webhook-handler/index.ts`        |    106 | HMAC + `exigirSegredo` (`:51-64`) **e** `exigirSessaoOuCron` (`:31`) | insere em `alertas_historico` (`:84-90`) |
| `stripe-webhook/index.ts`         |     35 | `exigirSessao` (`:12-13`) — JWT de usuário                           | eco do payload (`:23-31`)                |
| `carrier-webhooks/index.ts`       |     49 | `Authorization` do chamador repassado (`:16-18`)                     | eco do payload                           |
| `webhook-receiver/index.ts`       |     35 | `exigirSessao` (`:12-13`)                                            | eco do payload (`:23-31`)                |
| `shipping-track-webhook/index.ts` |     35 | `exigirSessao` (`:12-13`)                                            | eco do payload (`:23-31`)                |

Dois fatos que o plano original erra e que mudam o desenho (confirmados em
`docs/qa/08-MEDICAO-PLANOS-190-E-200.md`, seção de fatos desatualizados):

1. A camada de assinatura **já existe**: `supabase/functions/_shared/webhooks.ts` tem
   `exigirSegredo()` que falha FECHADO (`:50-53`), `comparacaoConstante()` com
   `timingSafeEqual` (`:71-76`) e `verificarHmacSha256()` sobre o corpo bruto (`:121-163`).
   Não há nada a inventar de criptografia — há que **ligar** nas outras 4 funções.
2. Os 4 stubs não estão "sem auth": estão com a auth **errada**. `exigirSessao` pede JWT de
   usuário num endpoint chamado por Stripe e por transportadora, que nunca mandam JWT. O efeito
   prático é 401 antes do handler, não liberação.

Nenhuma das 5 funções tem qualquer noção de tenant: `grep -rc tenant` nos 5 `index.ts` devolve
`0` em todos. Nenhuma deduplica. Nenhuma persiste o evento cru.

## Decisões

### 1. Só existem webhooks de ENTRADA neste sistema. Saída não entra neste ADR.

Medido: nenhuma tabela de endpoint de assinante, nenhuma fila e nenhum consumidor externo
conhecido — `grep -rln "webhook" supabase/migrations/` não devolve nenhuma migration de
`webhook_endpoints`/`webhook_subscriptions`, e `webhook_events` não existe no repo nem em
produção antes desta frente. Webhook de saída (o Estoki notificando terceiros) exigiria tabela de
destino, segredo por assinante, retry com backoff e DLQ: é um projeto, não uma etapa.
**Decisão:** o escopo das etapas E-028 a E-050 é exclusivamente entrada. Saída fica fora, e
quando for pedida nasce em ADR próprio com fila, não pendurada em `webhook_events`.

### 2. Autenticação é HMAC-SHA256 sobre `timestamp + corpo bruto`, com janela de 5 minutos.

Já é o que `_shared/webhooks.ts` implementa; esta decisão **congela o contrato** para as 5
funções em vez de deixar cada uma escolher.

Por que HMAC com timestamp e não segredo em header:

- **Segredo estático em header não tem anti-replay.** Quem capturar uma requisição a reenvia para
  sempre. O timestamp entra dentro da mensagem assinada (`mensagemAssinada()`,
  `_shared/webhooks.ts:95-96`), então reenviar a requisição antiga carrega o timestamp antigo, que
  expira. Sem o timestamp na assinatura, trocar o timestamp invalidaria a assinatura — é por isso
  que ele é assinado junto, não só conferido.
- **Janela de 300s** (`TOLERANCIA_SEGUNDOS`, `:35`): cobre atraso de rede e relógio torto de
  terceiro sem deixar a janela de replay aberta por horas. Aceita desvio nos dois sentidos
  (`Math.abs`, `:145`), porque relógio adiantado de terceiro é tão comum quanto atrasado.
- **Comparação em tempo constante** (`timingSafeEqual`, `:70-75`): `!==` em string sai no primeiro
  byte diferente e vaza o segredo por tempo de resposta, byte a byte.
- **A assinatura é sobre BYTES.** O chamador lê `await req.text()` ANTES de qualquer parse
  (`webhook-handler/index.ts:61`). Reserializar (`JSON.stringify(JSON.parse(x))`) muda espaço e
  ordem de chave e invalidaria assinatura legítima.

**Segredo ausente RECUSA com 503**, nunca 200 (`exigirSegredo` lança, `semSegredoConfigurado`
devolve 503). O estado "não configurei o segredo" é o mais perigoso que existe e por isso é o que
fecha a porta. String vazia e espaço contam como ausente (`:51-52`): `secrets set X=""` não vira
"autenticação desligada".

**Exceção única: Stripe.** A Stripe assina com o esquema dela
(`stripe-signature: t=...,v1=...`) e a verificação canônica é `constructEventAsync` da lib
oficial. Reimplementar o parser do header da Stripe é risco sem ganho. **Decisão:** E-030 usa a
lib da Stripe com `STRIPE_WEBHOOK_SECRET`; as outras 4 usam `verificarHmacSha256` com
`x-webhook-signature` + `x-webhook-timestamp`. O resultado dos dois caminhos entra em
`webhook_events.signature_valid` do mesmo jeito, então a auditoria é uniforme mesmo com
verificação diferente.

### 3. Idempotência é por `UNIQUE (source, external_id)`, com nulos DISTINTOS.

**Chave:** o par `(source, external_id)`, onde `external_id` é o id do evento **no sistema de
origem** (`event.id` da Stripe, id do evento da transportadora). Não é hash do corpo: a mesma
origem reenviando o mesmo evento pode variar espaço em branco, e hash de corpo trataria retry
legítimo da origem como evento novo.

**Janela:** permanente, não deslizante. A linha fica na tabela; o replay é detectado enquanto a
linha existir. Expurgo por idade é decisão de retenção do dono e não entra aqui — quando entrar,
é `DELETE` por `recebido_em`, e aí a janela de idempotência passa a ser a janela de retenção.

**O que acontece no replay:** nada é sobrescrito. `recordEvent()` devolve
`{ id: <id da linha original>, duplicado: true }` e o handler responde **200** com
`{ received: true, duplicate: true }`. Não é erro: a origem está fazendo o certo (retry porque
não viu o 200 anterior) e devolver 4xx/5xx faria ela retentar para sempre. O payload original é
preservado — sobrescrever apagaria a evidência de qual corpo chegou primeiro.

**`external_id` é NULÁVEL e o UNIQUE usa nulos distintos (padrão do Postgres).** Medido como
armadilha nesta sessão: `UNIQUE NULLS NOT DISTINCT` trataria todos os eventos sem `external_id` da
mesma origem como a MESMA linha, e o segundo `INSERT` falharia com 23505. Origem que não manda id
de evento (o caso do `webhook-receiver` genérico) ficaria limitada a um evento por source, para
sempre. **Decisão:** nulos distintos; origem sem `external_id` é auditada mas não deduplicada, e
isso está certo — não há como deduplicar o que a origem não identifica. Se dedup for exigida para
uma dessas origens, o caminho é a origem passar um id, não inventar hash.

**Onde a dedup é decidida:** no banco, não no Deno. `recordEvent()` chama a função
`public.webhook_event_registrar()` (criada na mesma migration), que faz
`insert ... on conflict (source, external_id) do nothing` e, no conflito, devolve o id da linha
existente. Um round-trip, atômico. Dedup em duas etapas no Deno (`select` e depois `insert`)
tem janela de corrida: duas invocações simultâneas do mesmo evento passariam as duas pelo
`select` vazio.

### 4. Toda entrada é persistida em `webhook_events` ANTES de ser processada.

A linha nasce com `status = 'recebido'` e `signature_valid` do resultado da verificação; o
processamento depois chama `markProcessed(id, { status, erro })`, que grava `processado_em`,
`erro` e **incrementa `tentativas`**. O incremento é atômico, dentro de
`public.webhook_event_marcar_processado()`, porque `tentativas = tentativas + 1` via PostgREST
exigiria ler-e-escrever, com corrida entre o replay (E-043) e a chamada original.

`status` tem CHECK fechado em `recebido | processado | erro | ignorado`, exatamente os valores
que `markProcessed` sabe escrever. CHECK e não enum: `ALTER TYPE ... ADD VALUE` não roda dentro de
transação em todas as versões, e a migration deste repo é append-only — trocar um CHECK é um
`ALTER TABLE` comum.

Por que persistir antes e não depois: sem a linha gravada, evento que falha no processamento
desaparece sem rastro, e é exatamente o caso em que alguém precisa ver o payload. É isso que
destrava o painel E-042 (lista por `status`) e o replay E-043 (relê `payload`).

### 5. `webhook_events` NÃO tem `tenant_id`.

Medido: `grep -rc tenant` nos 5 `index.ts` dos webhooks → `0` em todos os 5. Webhook de entrada
chega sem sessão, e nenhuma das origens (Stripe, transportadora, genérico) identifica tenant no
payload hoje. Coluna que ninguém preenche é pior que coluna ausente: vira `null` em 100% das
linhas, entra em índice, e dá a impressão falsa de que a tabela é segmentada por tenant quando o
isolamento real é outro.

**Isolamento desta tabela é por papel, não por tenant:** leitura só para `admin`
(`has_role(auth.uid(),'admin')`). Quando o processamento de um evento precisar escrever num
tenant, a resolução acontece na tabela de domínio (`shipments`, `payments`), que já tem o campo —
não aqui. Se uma origem passar a identificar tenant, a coluna entra numa migration nova com
backfill definido, não antes.

### 6. Versionamento: `webhook_events.version` é o DADO; o transporte da versão é do ADR 0003.

Divisão com o ADR 0003 (`docs/adr/0003-versionamento-contratos.md`, escrito em paralelo na mesma
frente): **este ADR decide o dado persistido, o 0003 decide como a versão chega na requisição.**

Deste lado:

- `version text not null default 'v1'`. Texto livre com default, não enum: versão nova não pode
  exigir DDL, e o CHECK fecharia a porta justamente na etapa que cria a v2 (E-054/E-055).
- O valor gravado é a versão do **contrato efetivamente usado para interpretar o payload** —
  depois de qualquer upcast (E-053). Payload v1 que sobe para v2 por upcast grava a versão em que
  foi recebido (`v1`), porque a auditoria tem de responder "o que a origem mandou", não "o que o
  nosso código concluiu".
- `payload` guarda o JSON **como chegou**, não a forma normalizada. Normalizar destruiria a
  evidência e o replay do E-043 passaria a reexecutar algo que nunca chegou.
- Consequência para o 0003: qualquer transporte que ele escolha (header
  `X-Estoki-Contract-Version`, caminho `/v2/`, campo no corpo) tem de resultar numa string curta
  que caiba aqui. Este ADR não exige header nenhum.

### 7. `webhook-handler` NÃO é genérico e NÃO é alias: é alerta interno. Fica como está.

Medido (`cat supabase/functions/webhook-handler/index.ts`): exige `exigirSessaoOuCron` (`:31`) e
a única coisa que faz com o evento é `insert` em `alertas_historico` com
`tipo: "webhook"` (`:84-90`). Não roteia para ninguém, não tem `source`, não delega.

**Decisão:** `webhook-handler` é o endpoint de **alerta interno** — chamado pelo próprio sistema
(cron, outra edge function) para registrar um evento no histórico de alertas. Mantém
`exigirSessaoOuCron` **somada** ao HMAC: é interno, então exigir as duas é barato e correto.
Não recebe `verify_jwt = false` no `config.toml` (E-044 trata dos outros 4), porque não é chamado
por terceiro.

Consequência direta no E-032: o endpoint **genérico** de terceiros é o `webhook-receiver` (com
`source` obrigatório e segredo por `source`), não o `webhook-handler`. E
`shipping-track-webhook` vira alias de `carrier-webhooks` — mesma implementação, nome preservado
porque transportadora já cadastrada aponta para a URL antiga.

Para o E-033, `webhook-handler` continua recebendo dedup e `webhook_events` como qualquer outro:
origem `source = 'interno'`, `external_id` do chamador quando houver.

## Consequências

- `webhook_events` vira a fonte única de verdade do que entrou: destrava E-042 (painel),
  E-043 (replay), E-050 (métrica por source/version/status) e E-033 (contrato
  `{received, duplicate}`).
- Os 4 stubs deixam de ecoar o payload; `exigirSessao` sai e HMAC entra (E-030, E-031, E-032).
  Só depois disso o `verify_jwt = false` do E-044 é seguro — invertida, a ordem abre endpoint
  público sem assinatura.
- Os segredos (`WEBHOOK_SECRET`, `STRIPE_WEBHOOK_SECRET`, `CARRIER_WEBHOOK_SECRET_<CARRIER>`)
  passam a ser **obrigatórios em produção**: sem eles a função responde 503, não 200. Configurar
  é do dono (`supabase secrets set`, etapa E-045); o repo só carrega os NOMES em `.env.example`.
- Origem sem `external_id` não é deduplicada. Aceito e explícito na decisão 3.
- `tentativas` só cresce; não há reset. Quem precisar de "falhou N vezes nas últimas 24h" lê
  `processado_em` junto, não `tentativas` sozinho.

## Não decidido aqui (de propósito)

- Retenção/expurgo de `webhook_events` (volume e custo: decisão do dono).
- Fila/worker assíncrono: hoje o processamento é síncrono na própria invocação. Se o terceiro
  começar a dar timeout, isso vira ADR próprio.
- Transporte da versão na requisição: ADR 0003.
