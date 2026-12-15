# Matriz de versões de contrato — E-062 do PLANO_190

Quem consome o quê, em qual versão, e o que acontece quando a versão sai. A mecânica está em
`docs/adr/0003-versionamento-contratos.md`; o procedimento de aposentadoria, em
[`RUNBOOK-SUNSET.md`](./RUNBOOK-SUNSET.md).

## Regra de negociação

O header `X-Estoki-Contract-Version` carrega o número da versão. O `registry.ts` decide:

| Situação                   | Resultado                                                                      |
| -------------------------- | ------------------------------------------------------------------------------ |
| Header ausente             | usa a versão **mais antiga** ainda ativa (compatibilidade com quem já mandava) |
| Versão ativa               | processa; resposta ecoa `X-Estoki-Contract-Version`                            |
| Versão depreciada          | processa + `Deprecation`, `Sunset` e `Link; rel="deprecation"` na resposta     |
| Versão que não existe mais | `400 UNSUPPORTED_VERSION`                                                      |

## Contratos de entrada (webhooks)

| Função             | Origem         | Contrato                                          | Versões                 | Ativa | Padrão | Consumidor no front               |
| ------------------ | -------------- | ------------------------------------------------- | ----------------------- | ----- | ------ | --------------------------------- |
| `stripe-webhook`   | stripe         | `_shared/contracts/webhooks/stripe-webhook.v1.ts` | `1`                     | `1`   | `1`    | `src/lib/edge/contracts.ts` → `1` |
| `carrier-webhooks` | transportadora | `_shared/schemas.ts` (`CarrierWebhookSchema`)     | sem versionamento ainda | —     | —      | —                                 |

`carrier-webhooks` ainda usa schema estrito **não versionado** (pendência E-034 do B1: migrar
`CarrierWebhookSchema` para `contracts/webhooks/carrier-webhooks.v1.ts`). Até lá o header é ignorado
nessa função, e por isso ela **não** aparece em `CONTRATOS_CLIENTE`.

## Cliente do front

`src/lib/edge/contracts.ts` mantém `CONTRATOS_CLIENTE`: função → versão pedida. Só entra aqui função
que negocia versão.

- `invokeFn` envia o header quando a função está no mapa e não envia quando não está.
- `400 UNSUPPORTED_VERSION` vira `EdgeHttpError` com `code = "UNSUPPORTED_VERSION"` e mensagem
  "Atualize a página", em vez do código cru.
- `src/lib/edge/__tests__/contracts.test.ts` compara as duas pontas: o header no `registry.ts` e o
  arquivo `<função>.v<versão>.ts` no diretório de contratos. Subir a versão de um lado só quebra o
  teste.

## Como subir a versão

1. Criar `supabase/functions/_shared/contracts/webhooks/<função>.v<N+1>.ts`.
2. No contrato, adicionar a versão nova em `versoes` e marcar a atual como `depreciada: true` com
   `sunset` ISO 8601 — sem data a definição não carrega.
3. Escrever o `upcast` da versão antiga para a canônica (o teste `registry_policy_test.ts` reprova
   versão não canônica sem upcast).
4. Atualizar `CONTRATOS_CLIENTE` em `src/lib/edge/contracts.ts`.
5. Atualizar a tabela acima.
