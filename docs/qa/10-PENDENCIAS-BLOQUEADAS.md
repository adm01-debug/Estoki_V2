# 10 — Etapas que só o dono ou o banco destravam

> Leitura em `main` (`e51249cbc`), 13/12/2026. Complementa `08-PROGRESSO-300-ETAPAS.md`: as etapas abaixo
> continuam `[ ]` porque **não há o que codificar sem uma decisão do dono ou sem leitura do banco de
> produção**. Nenhuma delas está bloqueada por falta de implementação no repositório.

## A. Bloqueadas por credencial / acesso ao banco de produção

O projeto é `ookjbflsnoefnsixrspc` (declarado em `supabase/config.toml:1`). **Esta seção está vazia desde
13/12/2026**: há acesso ao Postgres de produção pelo pooler
(`psql -h aws-0-ca-central-1.pooler.supabase.com -U postgres.ookjbflsnoefnsixrspc`) e as cinco etapas que
dependiam dele foram medidas e fechadas — 091 (12/12), 181 (12/12), 188 (12/12), 228 (12/12) e 174 (16/12),
todas com a evidência registrada em `08-PROGRESSO-300-ETAPAS.md`. O que resta fora do alcance de migration
está na seção E.

## B. Bloqueadas por decisão do dono (dinheiro, arquitetura ou negócio)

| Etapa | Pergunta que precisa de resposta                                                                                                                                                                                                                                                                                            | O que muda depois da resposta                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 032   | Rotacionar a senha do papel `postgres` do projeto `ookjbflsnoefnsixrspc` — a credencial está no histórico do git (`scripts/apply_rls_helper.cjs:18`)                                                                                                                                                                        | A rotação é feita no painel do Supabase. Enquanto não for rotacionada, o histórico do repositório continua valendo como senha de superusuário                                                                                                                                                                                                                                                                                                                                                                                           |
| 116   | Quais tabelas dos arquivos arquivados (`_archived/entity_versions`, `_archived/inventory_counts`) voltam ao produto                                                                                                                                                                                                         | A etapa não reescreve arquivo arquivado (migration é append-only): ela escreve um `CREATE TABLE` novo, com GRANT + RLS + policies `TO authenticated` por comando. Sem tabela aprovada, não há arquivo a criar. **Atenção:** a PR #900 marca esta etapa como concluída, mas nenhuma das 8 migrations dela toca `entity_versions` ou `inventory_counts` — a `20261212087000_SEC_266` reescreve só as 12 policies de `categorias`, `armazens`, `clientes` e `serial_numbers`. A marcação é incorreta e precisa sair antes de a #900 entrar |
| 220   | (a) `shipments.tracking_number` é único entre todos os clientes ou cada cliente usa a própria conta de transportadora? (b) `purchase_orders.order_number` vem de um ERP único ou de um ERP por cliente?                                                                                                                     | Se for "um por cliente", as duas UNIQUE globais viram UNIQUE por `tenant_id` (`20261121201000:5`, `20260522135907:31`)                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 300   | Nada: o dono já escolheu `estoki-v2.vercel.app` em 04/12/2026 (`docs/agentes/deploy.md`, commit `012aa47f6`) e a medição de 13/12 por HTTP confirma `estoki-main.vercel.app` = **404** (apagado). A única ação que sobra é **desligar o Lovable**, que está **200** e aponta para o projeto Supabase `mtnsslmweggrmmdcklya` | Desligar o deploy do Lovable na conta dele; depois disso `https://estoki.lovable.app` sai de `ORIGENS_CONHECIDAS` (`supabase/functions/_shared/cors.ts:12`, PR de uma linha). O projeto `mtnsslmweggrmmdcklya` não pode ser apagado sem confirmação: tem `profiles` e `user_roles` com contas reais                                                                                                                                                                                                                                     |

## C. Bloqueada por credencial de dump (não é o mesmo bloqueio de A)

| Etapa | O que falta                                                                                                                                            | O que já está provado por leitura                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 202   | Nada: o dump foi obtido pelo pooler em 13/12/2026 e o baseline está na PR #1018 (`00000000000000_baseline_public.sql`), que aguarda o dono por ser DDL | O replay limpo do diretório aborta: `CREATE TYPE public.tipo_registro_td` aparece em `20251220120926_create_trocas_devolucoes.sql:3` e de novo em `20251220131534_db6fc727-...:2`; idem `status_registro_td`, `motivo_td` e `status_recebimento` (`20251220114459:5` contra `20251220131737:2`, com vocabulários diferentes). `lotes.status` nasce em `20251220131737:5-6`, depois do ponto onde o replay para. Medição de 13/12: ledger de `supabase_migrations.schema_migrations` com **448 versões**, a maior `20261219091000` |

## D. Fora do plano das 300 etapas, mas pendente de decisão sua

- **Upgrade do plano Supabase** — `webhook-handler`, `webhook-receiver`, `shipping-track-webhook` e
  `stripe-webhook` estão escritos e configurados, mas o projeto está com **94 das 100** funções do plano
  ocupadas (medição de 13/12: 94 `ACTIVE`, `grant-xp` publicada em 13/12). Criar slug novo consome slot.
- **`RESEND_API_KEY`** — os relatórios agendados por e-mail respondem "serviço indisponível" porque a
  credencial não existe como secret.
- **As 9 Edge Functions de autenticação própria (`auth-login`, `auth-register`, `auth-logout`,
  `auth-refresh-token`, `auth-reset-password`, `auth-change-password`, `auth-verify-email`,
  `auth-2fa-setup`, `auth-2fa-verify`) — `nao estao implantadas` e `nenhuma e chamada pelo app`
  (medicao de 2026-12-13: 94 publicadas no projeto, nenhuma dessas; `auth-session-list` e
  `auth-session-revoke` existem, mas sao de sessao e estao em uso). O app autentica pelo GoTrue
  (`supabase.auth.*`). O gerador
  `scripts/edge-functions/medir-decisoes.mjs` passou a marca-las como `removido`; **o codigo NAO foi
  apagado** — apagar 9 funcoes de autenticacao de outro agente e decisao sua, nao de um gerador.
  Enquanto nao houver decisao, elas ficam no repo como dívida documentada.

## E. Fora do alcance de migration (papel dono do schema)

- **Default ACL de `supabase_admin` ainda dá escrita a `anon`.** Medição de 13/12 em
  `pg_default_acl` para `public`/tabelas: `{postgres=arwdDxtm/supabase_admin,
anon=arwdDxtm/supabase_admin, authenticated=arwdDxtm/supabase_admin,
service_role=arwdDxtm/supabase_admin}`. Objeto novo criado por esse papel nasceria com
  `SELECT/INSERT/UPDATE/DELETE/TRUNCATE` para `anon`. A migration `20261218121000_SEC262b` (PR #1003)
  fecha o lado de `postgres` e cai em `RAISE WARNING` nesse ponto, porque `postgres` não é membro de
  `supabase_admin`. Fechar exige `ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin`, que só o painel/`supabase_admin`
  executa. Estado atual medido: `anon` tem **apenas SELECT** nas 85 tabelas existentes, então o buraco é
  prospectivo (tabela futura criada nesse papel), não uma exposição atual.
