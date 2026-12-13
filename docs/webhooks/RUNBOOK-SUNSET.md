# Runbook — sunset de contrato de webhook

Procedimento para aposentar uma versão de contrato de entrada sem quebrar o emissor
(Stripe, TOTVS, Melhor Envio, portais próprios). O comportamento descrito aqui é o que
`supabase/functions/_shared/contracts/registry.ts` implementa — este documento é o destino
padrão do header `Link; rel="deprecation"` (`DOC_DEPRECACAO_PADRAO`).

## Como o emissor descobre que a versão vai morrer

Toda resposta de uma versão depreciada carrega três headers:

| Header        | Exemplo                                      | Significado                                             |
| ------------- | -------------------------------------------- | ------------------------------------------------------- |
| `Deprecation` | `@1735689600`                                | Instante em que a depreciação foi anunciada (RFC 9745). |
| `Sunset`      | `Wed, 01 Apr 2026 00:00:00 GMT`              | Última data em que a versão é aceita (RFC 8594).        |
| `Link`        | `<.../RUNBOOK-SUNSET.md>; rel="deprecation"` | Este documento.                                         |

Depois de `Sunset`, a versão deixa de existir no registry e a função passa a responder
`400 UNSUPPORTED_VERSION`.

## Como declarar o sunset (lado servidor)

No contrato, a versão antiga recebe `depreciada: true` e uma data `sunset` ISO 8601.
A data é obrigatória: sem ela o emissor não sabe até quando pode continuar mandando, e
`defineContract` recusa a definição em tempo de carga.

```ts
versoes: [
  {
    versao: 1,
    schema: StripeEventoV1Schema,
    depreciada: true,
    sunset: "2026-04-01T00:00:00Z",
    doc: "https://github.com/adm01-debug/Estoki_V2/blob/main/docs/webhooks/stripe-v1-para-v2.md",
  },
  { versao: 2, schema: StripeEventoV2Schema },
];
```

`doc` é opcional; sem ele o `Link` aponta para este runbook.

A versão **canônica** (a mais nova) não pode nascer depreciada, e toda versão nova precisa
de um `upcast` a partir da anterior — o registry só aceita a cadeia completa, sem buracos.

## Prazo mínimo

Ninguém fica sabendo do sunset se o emissor não lê header. O prazo é definido por quem
integra:

- **Stripe**: retenta por até 3 dias e não lê headers customizados — trate como
  "sem aviso automático". O aviso tem que ser humano, por canal acordado.
- **Integrações internas / portais**: mínimo de **90 dias** entre o anúncio e o `Sunset`.

O `Sunset` nunca pode ser menor que 30 dias a partir da data da PR que o declara.

## O que o emissor precisa fazer

1. Ler `X-Estoki-Contract-Version` da resposta de erro (ou o header `Sunset`) e agendar a migração.
2. Adaptar o payload para a versão seguinte — o campo que muda está documentado no `doc` do `Link`.
3. Enviar `X-Estoki-Contract-Version: <nova>` nas requisições.
4. Confirmar em produção que a resposta não traz mais `Deprecation`.

Sem o header, o receptor assume a **versão mais antiga ativa** — nunca a mais nova. Isso é
proposital: quem não declara versão não pode ser surpreendido por um schema novo.

## Checklist antes do sunset

- [ ] Versão nova em produção há pelo menos 30 dias.
- [ ] Todas as fontes conhecidas já mandam `X-Estoki-Contract-Version` (medido em log).
- [ ] Emissores externos avisados por escrito, com a data do `Sunset`.
- [ ] `upcast` da versão antiga para a nova coberto por teste.
- [ ] Após o `Sunset`, remover a entrada do registry e o `upcast` correspondente.

## Erros comuns

- **Declarar sunset sem data** → `defineContract` lança na carga da função; a edge não sobe.
- **Deixar buraco na cadeia de upcast** → a versão nova não é alcançável a partir da antiga.
- **Reaproveitar o número de versão** → o registry recusa versão repetida.
- **Confundir versão desconhecida com payload inválido** → versão ausente do registry é
  `400 UNSUPPORTED_VERSION`; corpo fora do schema é `422`. O emissor que trata os dois como
  "erro qualquer" não percebe que precisa atualizar o header.

## Referências

- `docs/adr/0002-webhooks.md` — desenho do recebimento de webhooks.
- `docs/adr/0003-versionamento-contratos.md` — por que versão vem por header e não por path.
- RFC 8594 (`Sunset`), RFC 9745 (`Deprecation`), RFC 8288 (`Link`).
