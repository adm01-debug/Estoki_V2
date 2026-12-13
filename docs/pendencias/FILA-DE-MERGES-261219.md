## Fila (19/12, relógio UTC)

As DDL abaixo **nao sao mergeaveis por mim** (regra 8): todas ja estao aplicadas em
producao e o que falta e o registro no repo. Ordem sugerida de merge — cada uma e
independente das outras, mas a #1015 e a #1018 mexem no mesmo arquivo de baseline.

| Ordem | PR | O que resolve | Por que nessa posicao |
|---|---|---|---|
| 1 | #1029 | 3 erros de typecheck em `src/plugins/host/` | Sem ela **toda** PR fica vermelha em `Validate Codebase`, menos as de docs |
| 2 | #1025 | 8 alertas de code scanning fora do SLA | Depende da #1029 para o job ficar verde |
| 3 | #1026 | 5 alertas `actions/missing-workflow-permissions` | Regra 8 (`.github/workflows/**`); fecha o Branch Hygiene |
| 4 | #1017 | allowlist de edges nao publicadas | Nao e DDL; depende da #1029 |
| 5 | #1024 | F197 — previsao de demanda | Nao e DDL; depende da #1029 |
| 6 | #1016 | contratos de webhook | Nao e DDL; depende da #1029 |
| 7 | #1015 | baseline com `webhook_events` + 39 versoes no ledger | **DDL** — aplicar antes da #1018 (mesmo arquivo) |
| 8 | #1018 | `public.products` sai do baseline | **DDL** — rebase sobre a #1015 se ela entrar antes |
| 9 | #1019 | indices/FKs de producao sem historico | **DDL** |
| 10 | #1003 | anon sem TRUNCATE e sem escrita no default ACL | **DDL** — ja aplicado em producao |
| 11 | #1006 | isolamento de tenant nos cadastros mestre | **DDL** — ja aplicado em producao |
| 12 | #1028 | `vercel.json` da branch `contexto` | Conteudo gerado; pode entrar a qualquer momento |

## O que foi recuperado nesta rodada

- **#1022 → #1025**, **#1023 → #1026**: pararam 6 dias. A #1022 foi reaplicada sobre a `main`
  atual (typecheck sem erro novo, lint/prettier/vitest limpos); a #1023 foi reaplicada e passou
  pelo `actionlint` (exit 0) com a auditoria do `GITHUB_TOKEN` refeita job a job.
- **branch `contexto` → #1028**: o `vercel.json` dela tinha encolhido para
  `{"ignoreCommand":"exit 0"}`, perdendo `framework`, `buildCommand`, `outputDirectory` e os 5
  cabecalhos de seguranca. Restaurado da `main`; o commit antigo esta na tag
  `arquivo/20261219-1800/contexto-4025de0e5` e a branch remota antiga foi apagada **depois** de
  entrar na PR.
- **#1021 → #1029**: a #1021 tinha sido fechada com um comentario dizendo que o merge em `6f2da47`
  existia — **ele nao existe** (`git rev-parse 6f2da47` = bad revision, `git merge-base
  --is-ancestor 45a833e9f origin/main` = falso). O conteudo foi reaplicado em branch nova.
- **#1020 → #1021 → #1029**: mesma cadeia, cada elo fechado so depois de a tag confirmar a
  preservacao do commit.

## Nao perdido, mas fora do escopo

- Feature push (`send-push`, `push-notification`, `notification-push`): `push_subscriptions` nao
  existe em producao nem em migration; as 3 edges devolvem `naoImplementado` de forma honesta.
  Precisaria do par VAPID — feature nova, nao trabalho parcial.
- 9 edges `auth-login/register/...`: nao existem no repositorio; so `auth-session-list` e
  `auth-session-revoke` estao publicadas (401 com `Sessao obrigatoria`, vivas e guardadas).
