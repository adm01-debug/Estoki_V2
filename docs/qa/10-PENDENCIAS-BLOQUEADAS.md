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

| Etapa | Pergunta que precisa de resposta                                                                                                                                                                                                                                                                                            | O que muda depois da resposta                                                                                                                                                                                                                                                                       |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 032   | Rotacionar a senha do papel `postgres` do projeto `ookjbflsnoefnsixrspc` — a credencial está no histórico do git (`scripts/apply_rls_helper.cjs:18`)                                                                                                                                                                        | A rotação é feita no painel do Supabase. Enquanto não for rotacionada, o histórico do repositório continua valendo como senha de superusuário                                                                                                                                                       |
| 300   | Nada: o dono já escolheu `estoki-v2.vercel.app` em 04/12/2026 (`docs/agentes/deploy.md`, commit `012aa47f6`) e a medição de 13/12 por HTTP confirma `estoki-main.vercel.app` = **404** (apagado). A única ação que sobra é **desligar o Lovable**, que está **200** e aponta para o projeto Supabase `mtnsslmweggrmmdcklya` | Desligar o deploy do Lovable na conta dele; depois disso `https://estoki.lovable.app` sai de `ORIGENS_CONHECIDAS` (`supabase/functions/_shared/cors.ts:12`, PR de uma linha). O projeto `mtnsslmweggrmmdcklya` não pode ser apagado sem confirmação: tem `profiles` e `user_roles` com contas reais |

### Resolvidas desde 13/12/2026 (saíram desta seção)

- **116** — medida no código, não precisou de decisão: as 68 policies sem `TO` do replay são **todas**
  `RESTRICTIVE` (`_sem_delete`, `_sem_insert`, `tenant_isolation`); nenhuma é `PERMISSIVE`. Reescrevê-las
  com `TO authenticated` enfraqueceria o bloqueio de `anon`. O alvo real da etapa — policies permissivas
  abertas a `anon` — está em zero desde `SEC_policies_so_authenticated`. A PR #900 foi **fechada sem
  merge** e a etapa está fechada em `08-PROGRESSO-300-ETAPAS.md` com essa evidência.
- **220** — decidida e implementada: `purchase_orders.order_number` virou único **por tenant**
  (`supabase/migrations/20261216170000_CONS_purchase_order_number_por_tenant.sql`) porque o número é
  gerado pelo servidor; `shipments.tracking_number` continua **global** porque a credencial de
  transportadora é única e o webhook não informa tenant (`carrier-webhooks/index.ts:91`). Ensaio em
  Postgres 17.11 confirmou: dois tenants com o mesmo `PO-1` entram, repetição no mesmo tenant é barrada.

## C. Bloqueada por credencial de dump (não é o mesmo bloqueio de A)

| Etapa | O que falta                                                                                                                                            | O que já está provado por leitura                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 202   | Nada: o dump foi obtido pelo pooler em 13/12/2026 e o baseline está na PR #1018 (`00000000000000_baseline_public.sql`), que aguarda o dono por ser DDL | O replay limpo do diretório aborta: `CREATE TYPE public.tipo_registro_td` aparece em `20251220120926_create_trocas_devolucoes.sql:3` e de novo em `20251220131534_db6fc727-...:2`; idem `status_registro_td`, `motivo_td` e `status_recebimento` (`20251220114459:5` contra `20251220131737:2`, com vocabulários diferentes). `lotes.status` nasce em `20251220131737:5-6`, depois do ponto onde o replay para. Medição de 13/12: ledger de `supabase_migrations.schema_migrations` com **448 versões**, a maior `20261219091000` |

## D. Fora do plano das 300 etapas, mas pendente de decisão sua

- **Upgrade do plano Supabase** — `webhook-handler`, `webhook-receiver`, `shipping-track-webhook` e
  `stripe-webhook` estão escritos e configurados, mas o projeto está com **94 das 100** funções do plano
  ocupadas (medição de 13/12: 94 `ACTIVE`, `grant-xp` publicada em 13/12). Criar slug novo consome slot.
- **`RESEND_API_KEY` / `RESEND_FROM` / `ALERT_EMAIL_TO` — RESOLVIDO em 14/12/2026.** As três credenciais
  foram criadas nos secrets do projeto e `send-email-alert` foi redeployada com o contrato atual
  (`RESEND_FROM` configurável). Prova de entrega: `POST /functions/v1/send-email-alert` → **HTTP 200**
  (`{"success":true,"id":"01a27546-…"}`) e a consulta `GET https://api.resend.com/emails/<id>` devolveu
  `last_event: "delivered"` com `from: ESTOKI WMS <no-reply@promobrindes.com.br>`. A rotina
  `relatorios-agendados-enviar` rodou e devolveu `{"enviados":[2 ids],"falhas":[],"copias_agrupadas":0}`
  com `ultimo_envio` das duas linhas ativas atualizado. `ALERT_EMAIL_TO = ti@promobrindes.com.br`
  (destino já usado como destinatário dos relatórios ativos).
- **`LOVABLE_API_KEY`** — `scanner-ocr` (OCR de nota fiscal), `previsao-demanda` (previsão de demanda) e
  `ai-assistant` (assistente) chamam `https://ai.gateway.lovable.dev` com essa credencial. Medição de
  13/12/2026 via Management API (`GET /v1/projects/ookjbflsnoefnsixrspc/secrets`): o projeto tem **12
  secrets** (`APP_ORIGINS`, `CRON_SECRET`, `SRC_SERVICE_KEY`, `SRC_SUPABASE_URL`, `SUPABASE_ANON_KEY`,
  `SUPABASE_DB_URL`, `SUPABASE_JWKS`, `SUPABASE_PUBLISHABLE_KEYS`, `SUPABASE_SECRET_KEYS`,
  `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBAUTHN_ORIGINS`) e **nenhum** é `LOVABLE_API_KEY`.
  Efeito hoje: as três telas existem e têm consumidor no front (`ScannerOCR`, `useDemandForecast`,
  `AssistenteIA`), mas toda chamada falhava. As funções agora respondem 503 `DEPENDENCY_ERROR` dizendo
  qual credencial falta (em vez de 500 genérico) e `previsao-demanda` cai no fallback heurístico já escrito
  no código. Falta a credencial: é decisão de custo (o gateway é pago), por isso continua aqui.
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
