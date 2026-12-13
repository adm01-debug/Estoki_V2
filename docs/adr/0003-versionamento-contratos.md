# ADR 0003: Versionamento de contratos das Edge Functions (v1/v2)

## Status

Proposto — aguardando aprovação do dono (aceite da etapa E-051 do `PLANO_190`).

## Contexto

Medido em 02/12/2026, neste worktree:

- `grep -rn "Estoki-Contract-Version" supabase/functions src` → **vazio**. Nenhuma função negocia
  versão de contrato hoje.
- São **247 Edge Functions** com `index.ts`, 5 delas webhooks de entrada. Endurecer o schema de
  qualquer uma (é o que as etapas E-034, E-054, E-055 e E-056 pedem) muda o contrato **debaixo** de
  quem já está no ar: emissor externo não tem como ser avisado e passa a tomar 422 em produção sem
  nenhuma mudança do lado dele.
- O envelope de erro já existe e é único (`supabase/functions/_shared/envelope.ts`): 422 para corpo
  que não casa com o schema, 405 para método, 401/403 para sessão/papel. **Não há** código para
  "pedi uma versão que não existe".

Sem política escrita, cada função iria inventar a sua (sufixo no path aqui, campo `version` no corpo
ali), e o front e os emissores externos ficariam com três jeitos de pedir a mesma coisa.

**Fronteira com o ADR 0002 (webhooks):** o 0002 decide o **dado persistido** — tabela
`webhook_events`, colunas, idempotência, assinatura. Este ADR decide **só o transporte da versão**:
como o cliente diz em que versão está falando, o que respondemos, e por quanto tempo. O único
contato entre os dois: a versão resolvida por este ADR é o valor que vai na coluna de versão
definida pelo 0002, e na métrica do E-059.

## Decisões

### 1. A versão vem no header `X-Estoki-Contract-Version`

Valor = o identificador da versão, exatamente como declarado no registry (ex.: `1`, `2`).

**Por quê header e não corpo:** a versão precisa ser lida **antes** de validar o corpo — é ela que
escolhe o schema. Versão dentro do corpo seria circular (para saber o schema eu já teria de ter
parseado com um schema). **Por quê não o path como regra geral:** path novo por versão duplica rota,
duplica entrada em `supabase/config.toml` e dobra o número de funções publicadas; o header mantém
uma função por capacidade.

### 2. Identificadores de versão são inteiros em string, declarados da mais antiga para a mais nova

`"1"`, `"2"`, `"3"`. A ordem de declaração **é** a ordem das versões. Comparação é exata, após
`trim()`: `v2`, `2.0` e `ultima` são versões desconhecidas, não sinônimos de `2`.

**Por quê:** tolerar sinônimos ("v2" = "2") significa que um emissor acha que mandou e o servidor
acha que não recebeu — a classe de bug mais caro deste ADR. Exatidão + um 400 que **lista as versões
válidas** resolve na primeira tentativa. A ordem declarada é verificada no carregamento do módulo
quando os identificadores são numéricos (`defineContract` recusa `[2, 1]`), porque declarar fora de
ordem inverteria silenciosamente tanto o default quanto a cadeia de upcasts.

### 3. Header ausente = versão mais ANTIGA ativa. Nunca a mais nova

**Por quê:** quem não manda o header é exatamente o cliente que foi escrito antes de o
versionamento existir — o que mais precisa de proteção. Fazer o default ser a versão nova seria
quebrar todo mundo no dia do deploy, que é a coisa que este ADR existe para impedir. O custo é
conhecido e aceito: cliente novo que queira a v2 **tem** de mandar o header, e o front manda
(E-061).

Default = primeira versão com `status: "ativa"` na ordem de declaração. Quando a v1 é depreciada, o
default anda sozinho para a v2 — depreciar não derruba, mas tira do papel de default. Em contrato de
versão única, default e canônica coincidem; é o único caso legítimo de default = mais nova, e o
teste de política (E-058) distingue esse caso do erro.

### 4. Versão desconhecida = **400 `UNSUPPORTED_VERSION`**. Validação de corpo continua 422

Dois erros diferentes, de propósito:

| Status | Código                | Significado                                      | O corpo foi lido? |
| ------ | --------------------- | ------------------------------------------------ | ----------------- |
| 400    | `UNSUPPORTED_VERSION` | O contrato que você pediu não existe aqui        | **Não**           |
| 422    | `VALIDATION_ERROR`    | O contrato existe; seu corpo não cumpre o schema | Sim               |

**Por quê não usar 422 para os dois:** a ação do cliente é oposta. No 422 ele corrige o payload; no
400 ele corrige a configuração (está pedindo uma versão que foi removida, ou que ainda não existe, e
nenhum payload vai salvar). Juntar os dois num status só esconde justamente a diferença que o
operador precisa ver. O corpo do 400 traz `details.versoes_suportadas`, para a correção não depender
de ler documentação.

O código é grafado `UNSUPPORTED_VERSION`, em maiúscula, como todos os códigos de
`_shared/envelope.ts` (o `PLANO_190` escreve `unsupported_version` em minúscula; a grafia oficial é
a constante exportada `CODIGO_VERSAO_NAO_SUPORTADA`). Ele **não** entra em `CODIGOS` do envelope
porque não é falha de conteúdo, sessão ou método: é falha de negociação, antes de ler o corpo.

O 400 **não** leva `X-Estoki-Contract-Version`: nada foi resolvido, e anunciar a versão default ali
faria o cliente concluir que o pedido foi atendido em outra versão.

### 5. Alternativa por path, só para emissor que não controla headers (o caso do Stripe)

Quando o emissor é externo e não permite header customizado, a versão pode sair do sufixo `-v<N>`
do último segmento do path (`/functions/v1/stripe-webhook-v2` → versão `2`). É **opt-in por
contrato** (`origemDaVersao: "header-ou-path"`), nunca o padrão, e o header continua tendo
precedência sobre o path.

Como resolver no Stripe, concretamente: registrar **uma URL de endpoint por versão** no Dashboard do
Stripe (`.../stripe-webhook` para a v1, `.../stripe-webhook-v2` para a v2) e migrar desligando o
endpoint antigo depois da janela da decisão 7. Nenhuma outra função ganha path versionado.

Medição e limite da medição:

- No repositório, `supabase/functions/stripe-webhook/index.ts` **não lê header nenhum**
  (`grep -n "headers.get" supabase/functions/stripe-webhook/index.ts` → vazio) e hoje é stub que
  ecoa o corpo com `success: true`; a assinatura do Stripe é a etapa E-030.
- Que o Stripe **não** envie header customizado (ele assina o corpo e manda `Stripe-Signature`) é
  premissa do produto dele, **NÃO VERIFICADO** aqui: não há chamada real do Stripe neste
  repositório para medir. Verificação pertence ao E-067 (`stripe listen --forward-to` +
  `stripe trigger`): se o painel do Stripe passar a permitir header por endpoint, este contrato volta
  a `origemDaVersao: "header"` e o sufixo `-v2` é aposentado pelo runbook de sunset.

### 6. O que é breaking e o que é aditivo

**Aditivo** — não exige versão nova:

- campo **opcional** novo na entrada;
- campo novo na resposta;
- valor novo num enum **de saída**;
- mensagem de erro mais clara, com o mesmo `code` e o mesmo status.

**Breaking** — exige versão nova:

- remover ou renomear campo (entrada ou saída);
- campo opcional passar a obrigatório;
- mudar tipo ou formato de campo (`string` → `number`, data solta → `datetime()`);
- remover valor de enum de entrada, ou acrescentar valor em enum **de saída que o cliente usa para
  decidir** (ex.: `status`);
- mudar status HTTP ou `code` de um caso já existente;
- passar a aplicar `.strict()` onde campo desconhecido era aceito — é o caso das etapas E-034 e
  E-054, e é por isso que elas são v2, não "ajuste na v1".

**Por quê `.strict()` conta como breaking:** emissor que manda campo extra hoje recebe 200 e passa a
receber 422. Do lado dele, nada mudou. Isso é quebra.

### 7. Janela de depreciação: 90 dias, contados da data do merge que marca a versão

Nenhuma versão sai do ar antes de 90 dias **de aviso ativo** nos headers da decisão 8. O prazo é
`sunset` (ISO 8601 no registry).

**Por quê 90 e não 30:** o emissor típico aqui é integração de terceiro (transportadora, ERP, Stripe)
que depende de fila de desenvolvimento alheia; 30 dias não cabem num ciclo de release de parceiro.
**Por quê não 180:** manter dois schemas vivos custa upcast, golden file (E-057) e dobro de contract
test em cada mudança; 90 dias é o maior prazo que não trava a evolução.

### 8. Headers de depreciação na resposta

Em **toda** resposta de uma versão depreciada:

```
Deprecation: true
Sunset: Tue, 02 Mar 2027 00:00:00 GMT        (HTTP-date / RFC 1123, por RFC 8594)
Link: <https://.../docs/webhooks/RUNBOOK-SUNSET.md>; rel="deprecation"
```

E em **toda** resposta bem-sucedida, depreciada ou não: `X-Estoki-Contract-Version: <versão
resolvida>`.

**Por quê nos headers e não só na documentação:** o aviso tem de chegar a quem integrou e foi
embora. Header aparece no log do emissor sem ninguém ter de ler changelog. `Sunset` em RFC 1123
porque é o formato que a RFC 8594 define; o registry guarda ISO e converte na borda, para a
declaração ficar legível no código.

### 9. `sunset` no passado quebra o build, não a produção

O teste de política (E-058, `_shared/contracts/registry_policy_test.ts`) reprova a PR se alguma
versão depreciada tiver `sunset` vencido ou ausente, ou se o default não for a mais antiga ativa.

**Por quê o build e não um 410 em runtime:** responder 410 automaticamente na virada da data
derrubaria integração de cliente numa data que ninguém está olhando. Passar do prazo é decisão
humana: ou o prazo é estendido (PR), ou a versão sai do registry (PR). As duas são visíveis; o
sumiço silencioso não é. O procedimento das três etapas está no E-064
(`docs/webhooks/RUNBOOK-SUNSET.md`).

### 10. Uma versão, um schema; o processamento interno vê um formato só (`upcast`)

Toda versão não canônica declara `upcast(dados)` → payload da versão seguinte. O registry aplica a
**cadeia** da versão pedida até a canônica (a mais nova), e o handler só conhece a canônica.

**Por quê:** a alternativa é `if (versao === "1")` espalhado pelo handler, que é como o suporte a
duas versões vira suporte a nenhuma. `defineContract` recusa, no carregamento do módulo, versão não
canônica sem `upcast`, e recusa canônica depreciada — o formato interno não pode estar com prazo de
validade.

## Consequências

- O registry é `supabase/functions/_shared/contracts/registry.ts`; cada contrato mora em
  `_shared/contracts/webhooks/<nome>.ts` e é descoberto automaticamente pelo teste de política —
  contrato novo entra na guarda no mesmo commit em que nasce, sem lista para manter.
- Declaração inválida falha no **carregamento do módulo**, não sob tráfego.
- Custo aceito: dois schemas, um upcast e golden files (E-057) por contrato com duas versões vivas,
  por no mínimo 90 dias.
- O front passa a mandar o header (E-061) e a tratar o 400 com "atualize a página" — bundle velho
  contra função nova deixa de ser erro de validação indecifrável.
- Dependentes diretos desta decisão: E-052 a E-068, e a coluna de versão da tabela do ADR 0002.
