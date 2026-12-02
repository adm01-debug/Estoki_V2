# FNREADME-01 — Auditoria das afirmações de `supabase/functions/README.md`

> Auditoria **só leitura**, HEAD `37217c6` (main, 28/11/2026). Verifica no código/migrations/workflows
> cada afirmação de `supabase/functions/README.md`. Nenhum arquivo de produto foi alterado nesta sessão;
> nenhuma chamada a produção foi feita. `mudou=novo` em todos — primeira vez que estes 10 itens são
> auditados.

| Código      | Fonte           | Status                           | Confiança |
| ----------- | --------------- | -------------------------------- | --------- |
| FNREADME#1  | README.md:4-7   | implementado                     | alta      |
| FNREADME#2  | README.md:9-10  | não verificável estaticamente    | média     |
| FNREADME#3  | README.md:14-16 | implementado                     | alta      |
| FNREADME#4  | README.md:17-18 | implementado                     | alta      |
| FNREADME#5  | README.md:20-22 | implementado (defeito corrigido) | alta      |
| FNREADME#6  | README.md:26-27 | implementado                     | alta      |
| FNREADME#7  | README.md:27-29 | implementado                     | alta      |
| FNREADME#8  | README.md:29-30 | implementado                     | alta      |
| FNREADME#9  | README.md:34-36 | parcial                          | alta      |
| FNREADME#10 | README.md:44    | parcial                          | média     |

## FNREADME#1 — script e bloco `edge_functions` existem

`scripts/inventario/gerar-banco.mjs:176-191` monta exatamente
`{ publicadas, no_repo, publicadas_sem_codigo_no_repo, no_repo_sem_deploy }` e o script aceita
`SUPABASE_ACCESS_TOKEN=... node scripts/inventario/gerar-banco.mjs` (linhas 10-16 do próprio script).
**Implementado.**

## FNREADME#2 — 247/94/153/0

`ls supabase/functions/*/index.ts | wc -l` = **247** (confere a parte estática). `94 publicadas` /
`153 nunca publicadas` / `0 publicadas sem fonte` são medição de produção — não reproduzível sem
acessar `ookjbflsnoefnsixrspc`. `docs/qa/01-INVENTARIO.md:106-108` (auditoria independente, 22-23/11,
probe HTTP real) registrou os mesmos **94/153** sobre os mesmos 247 arquivos, o que corrobora a ordem
de grandeza mas não prova o número de 24/11. **Não verificável estaticamente** (depende de produção).

## FNREADME#3 — `verify_jwt` não separa visitante de usuário

Confirmado em `supabase/functions/_shared/auth.ts:4-9` (comentário explícito) e no cabeçalho de
`supabase/config.toml:3-16`: a chave pública passa pelo gateway, e quem decide é a guarda no código
(`exigirSessao`/`exigirSessaoOuCron`/`usuarioDaSessao`). **Implementado.**

## FNREADME#4 — toda função `verify_jwt=false` tem guarda

14 funções com `verify_jwt = false` em `supabase/config.toml:18-58` (não 13 — o comentário do próprio
arquivo, linha 6, já está desatualizado): `alert-expiration, carrier-track, nfe-import,
previsao-demanda, produtos-sync, reorder-check, safety-stock, scanner-ocr, send-email-alert,
stock-alert` chamam `exigirSessao`/`exigirSessaoOuCron` (grep em cada `index.ts`); as 4
`webauthn-*` chamam `usuarioDaSessao` direto (checagem de header, sem usar o wrapper
`exigirSessao`) — `supabase/functions/webauthn-auth-options/index.ts:14-20`,
`webauthn-auth-verify/index.ts:14-15`, `webauthn-register-options/index.ts:14-15`,
`webauthn-register-verify/index.ts:14-15`. **Implementado.**

## FNREADME#5 — achado de 25/11 corrigido

`supabase/migrations/20261126090000_SEC_edges-cron-com-credencial.sql:1-8` documenta a medição
("reorder-check HTTP 200 devolvendo produto/estoque/fornecedor"; "stock-alert"/"alert-expiration"
"executando e gravando"). Hoje as 3 chamam `exigirSessaoOuCron` nos respectivos `index.ts` (linha 10,
11 e 13 de cada arquivo). **Implementado — defeito corrigido.**

## FNREADME#6 — fonte sem deploy não vira endpoint

Nenhum workflow deste repo deploya automaticamente no push; os 3 workflows de edge
(`deploy-functions.yml`, `edges-guarda-cron.yml`, `edges-produtos-sync.yml`) só disparam por
`workflow_dispatch` com `confirmacao` manual. **Implementado.**

## FNREADME#7 — deploy por lista explícita + checagem de `index.ts`

`deploy-functions.yml:82` (`if [ ! -f "supabase/functions/$s/index.ts" ]`),
`edges-guarda-cron.yml:77` e `edges-produtos-sync.yml:96` fazem a mesma checagem antes de enviar;
os 3 usam lista explícita de slugs (`PADRAO`/slugs fixos), nunca todo o diretório. **Implementado.**

## FNREADME#8 — nunca `deploy --all`

`grep -rn "deploy --all" .github/workflows/ scripts/` não retorna nada. **Implementado.**

## FNREADME#9 — guarda de cron e credencial no header

Confirmado em parte: as 3 funções de cron (`reorder-check`, `stock-alert`, `alert-expiration`) têm
`verify_jwt = false` e guarda no código (`exigirSessaoOuCron`). Mas a credencial que o job manda hoje
**não é mais** "service role lido de `vault.decrypted_secrets`" como o README descreve: a migration
`20261126090000_SEC_edges-cron-com-credencial.sql` usava `Authorization: Bearer <service_role_key>`,
e foi **substituída** (append-only) pela migration seguinte,
`20261126120000_SEC_cron-header-x-cron-secret.sql:29-71`, que reagenda os mesmos 3 jobs com o header
próprio `x-cron-secret` lido de `vault.decrypted_secrets where name = 'cron_secret'` — não mais
`service_role_key`. `produtos-sync` (migration `20261126130000_CAT_produtos-sync.sql:46-52`) e o
ajuste de timeout (`20261126190000_PERF_cron_timeout_pgnet.sql`) seguem o mesmo padrão `x-cron-secret`.
**Parcial** — arquitetura (guarda no código + credencial no header do job) correta; o detalhe "service
role" do README está desatualizado frente ao HEAD atual.

## FNREADME#10 — sweep de 25/11 (38 → 404, lista `remover`→`removido`)

O mecanismo existe de verdade: `.github/workflows/edges-obsoletas.yml` lê
`scripts/edge-functions/decisao-edges.json`, filtra `decisao=="remover"` e, em `modo=aplicar` +
`confirmacao=REMOVER`, faz backup, chama `DELETE` na Management API e prova 404 depois. O arquivo
`scripts/edge-functions/decisao-edges.json` (`_medido_em: "2026-11-26T22:52:54Z"`) já está **sem
nenhuma entrada `"decisao":"remover"`** e com **45** entradas `"decisao":"removido"` — confirma a
transição `remover → removido` que o README descreve, mas o número é **45, não 38** (README mede
24-25/11; o arquivo do repo é de 26/11, uma rodada posterior/maior). O estado vivo de cada slug (200
vs. 404 em produção) não foi checado nesta sessão — está fora do escopo (só leitura, sem acesso a
produção). **Parcial** — mecanismo e narrativa corretos; número citado desatualizado e estado em
produção não verificável estaticamente.

---

Método: leitura de `supabase/functions/README.md`, `supabase/config.toml`,
`supabase/functions/_shared/auth.ts`, `supabase/functions/<slug>/index.ts` (14 funções
`verify_jwt=false`), `supabase/migrations/202611{20,21,26}*cron*.sql`,
`.github/workflows/{deploy-functions,edges-guarda-cron,edges-produtos-sync,edges-obsoletas}.yml`,
`scripts/inventario/gerar-banco.mjs`, `scripts/edge-functions/decisao-edges.json` e
`docs/qa/01-INVENTARIO.md`. Nenhum comando de escrita foi executado; nenhuma credencial foi lida ou
exibida.
