# Golden files dos contratos

Um arquivo aqui é **payload no formato oficial do emissor**, copiado do painel dele — não é payload
inventado no teste. O `compat_test.ts` lê todos e confere contra o schema do contrato.

## Por que existe

O `registry_policy_test.ts` provou que a mecânica do registry funciona (versão resolvida, upcast,
422). Mas ele monta o próprio payload, então passa mesmo se o schema recusar um evento **real**.
Isso importa porque o envelope é `.strict()`: no dia em que a Stripe acrescentar um campo ao Event,
todo evento dela leva 422 e nenhum pagamento entra — e nenhum teste antigo percebe. O golden é a
única coisa que segura esse caso.

## Estrutura

```
golden/<contrato>.v<versao>/
  validos/     payload que TEM de passar no schema daquela versão
  invalidos/   payload que TEM de ser recusado; cada nome diz qual decisão ele exercita
```

- `validos/` cobre todo evento de `EVENTOS_TRATADOS` (o teste reprova se faltar algum) mais um tipo
  **não** tratado, que tem de ser válido e virar `ignored: true` (E-036).
- `invalidos/` cobre as decisões do contrato: campo novo no **envelope** é 422, mas campo novo no
  **recurso** passa (o recurso é registro livre); `created` é unix em segundos, não ISO; `object` do
  envelope é `"event"`; `id` leva prefixo `evt_`.

## Como atualizar

1. Stripe > Developers > Events > escolha o evento > **Copy** do payload.
2. Cole em `validos/<tipo-com-hifens>.json`. Não edite campo: o golden vale o que a Stripe manda.
3. `deno test --allow-read supabase/functions/_shared/contracts/compat_test.ts`.

Se um golden válido passar a falhar, a decisão é **da Stripe contra nós**: ou o campo novo é aditivo
(entra como `optional()` no schema, sem versão nova, ADR 0003 decisão 6) ou é breaking (versão nova,
com `sunset`). Nunca relaxar o golden para o teste ficar verde.
