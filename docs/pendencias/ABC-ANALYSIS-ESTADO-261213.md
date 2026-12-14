# `abc-analysis` — estado medido, decisões e o que ficou bloqueado

Fecha as três perguntas que sobraram da #1031, #1037, #1038 e #1040. Tudo abaixo foi medido em
13/12/2026, não deduzido.

## 1. A curva sai de quantidade — e isso está certo hoje

A #1037 apontou, com razão, que a justificativa original da #1031 estava errada: `produtos.giro_mensal`
**existe** (`integer`, `information_schema.columns`). O que faltava era medir o conteúdo:

```sql
SELECT count(*) AS produtos, count(giro_mensal) AS nao_nulo,
       count(*) FILTER (WHERE giro_mensal > 0) AS positivo, round(avg(giro_mensal)) AS media
FROM public.produtos;
-- produtos|nao_nulo|positivo|media
--    21216|   21216|      15|    0
```

E o estoque em lotes:

```sql
SELECT count(*) AS lotes, count(DISTINCT produto_id) AS produtos_com_lote, sum(quantidade_atual) AS qtd
FROM public.lotes WHERE quantidade_atual > 0;
-- lotes|produtos_com_lote|qtd
--    15|               13|4185
```

**Decisão:** trocar a base da função para `giro_mensal` devolveria curva de **15 produtos** (média 0 em
21.216). A base por quantidade devolve 13 produtos com estoque real. A regra de domínio
(`docs/agentes/regras-dominio.md`) descreve giro — mas o dado de giro **não está populado**; alinhar a função
à regra é trabalho de pipeline de dados, não de código da edge. Enquanto o giro estiver vazio, quantidade é a
única magnitude com sinal.

O `aviso` no payload continua declarando `base: "quantidade"`, e a nota de que a curva por valor exige coluna
de preço continua correta (`produtos` não tem `valor_unitario`, `preco_venda` nem `preco_unitario`).

## 2. Deploy das edges está bloqueado nesta máquina — ⚠ SUPERADO, ver §4

`supabase functions deploy abc-analysis` **falhou**:

```
unexpected list functions status 403: {"message":"Your account does not have the necessary privileges to access this endpoint."}
```

Causa medida: o token do CLI (`~/.supabase/access-token`, 44 chars) responde **200** em
`GET /v1/projects`, mas a lista devolvida **não contém** `ookjbflsnoefnsixrspc` — o token pertence a outra
conta. E o workflow `deploy-functions.yml` exige runner, que o GitHub não está entregando.

**Consequência:** as PRs #1038 (extração dos helpers) e #1040 (filtro de tenant) estão na `main`, mas a versão
publicada da função continua a anterior. Isso **não** é urgente: a #1038 é refatoração com payload idêntico, e
o vazamento da #1040 **não está no ar** porque a versão publicada ainda é a da #1031 (que devolve 500 antes de
consultar). A correção entra no próximo deploy, que precisa de um token com acesso ao projeto oficial.

## 3. As PRs superadas

| PR    | Estado      | Onde o conteúdo está agora                                                |
| ----- | ----------- | ------------------------------------------------------------------------- |
| #1037 | CONFLITANTE | #1040 (mesmo `tenantDaSessao` + `.eq("tenant_id", ...)` + 403 sem tenant) |
| #1039 | draft       | #1041 (`prettier --write` nos mesmos 4 docs, 36/36 linhas)                |

Nenhuma das duas perdeu conteúdo. As branches podem ser arquivadas por tag `arquivo/<AAAAMMDD-HHMM>/<nome>`
antes de qualquer `--delete`.

## 4. Os testes deno mortos

`supabase/functions/tests/` tem 3 arquivos que nenhum workflow executa (`qa.yml` roda
`supabase/functions/_shared/` e os `contract*.ts`):

| Arquivo                   | Destino                                                                                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `abc-analysis_test.ts`    | **removido** na #1038; substituído por `_shared/abc_test.ts` (8 testes, roda na CI)                                                                                        |
| `webhook-handler_test.ts` | **mantido** — `webhook-handler` tem `contract.test.ts` + `index.test.ts` na própria pasta; este é integração contra `localhost:54321` e só serve quando houver stack local |
| `simulation_test.ts`      | **mantido** — script de estresse contra `${SUPABASE_URL}`; roda só manualmente                                                                                             |

Mantidos de propósito: são intenção registrada por outro agente e não custam CI. Apagar exigiria prova de
obsolescência que ainda não existe.

## 4. Medição de 14/12/2026 — a versão publicada **já é** a da `main`

O §2 descreve uma medição de 13/12. Em 14/12 o estado real é outro: o deploy rodou.

| Evidência                                                                    | Valor medido                                                                                                                                                                                                                     |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /v1/projects/ookjbflsnoefnsixrspc/functions` → `abc-analysis`           | `version 19`, `updated_at 1797139425536` (13/12), `verify_jwt true`                                                                                                                                                              |
| workflow `deploy-functions.yml` em `main`                                    | run 49025330583 **success** (12/12 20:57Z); 49055900862 cancelado (13/12 02:21Z)                                                                                                                                                 |
| corpo publicado (`GET .../functions/abc-analysis/body`, eszip 793 KB) contém | `const tenantId = await tenantDaSessao(req);`, `if (!tenantId) return semPermissao(req, [], "Sessão sem tenant resolvido")`, `.eq("tenant_id", tenantId)` e o próprio comentário da #1040 (`papeisDoUsuario ja teve e corrigiu`) |

Ou seja: **o filtro de tenant da #1040 está no ar**. O token do CLI (`~/.supabase/access-token`) de fato não
serve, mas `SUPABASE_ACCESS_TOKEN` com o token do projeto funciona (`functions list`, `.../body`) — foi assim
que a prova foi feita. Nada pendente de deploy nesta função; o §2 fica só como histórico do bloqueio.
