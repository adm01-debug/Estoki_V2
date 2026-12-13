# 10 — Etapas que só o dono ou o banco destravam

> Leitura em `main` (`0f56793d`), 12/12/2026. Complementa `08-PROGRESSO-300-ETAPAS.md`: as etapas abaixo
> continuam `[ ]` porque **não há o que codificar sem uma decisão do dono ou sem leitura do banco de
> produção**. Nenhuma delas está bloqueada por falta de implementação no repositório.

## A. Bloqueadas por credencial / acesso ao banco de produção

O projeto é `ookjbflsnoefnsixrspc` (declarado em `supabase/config.toml:1`). O MCP Supabase desta sessão não
está autenticado, e nenhuma das etapas abaixo pode ser executada contra `src/` ou `supabase/migrations/`:
todas exigem ler o estado real antes de escrever qualquer linha.

| Etapa | O que ela produz                                                                   | Primeira consulta que destrava                                                                                                               |
| ----- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 091   | Registro do estado real de `tenant_id`, `warehouse_id` e policies                  | `select table_name, column_name from information_schema.columns where table_schema='public' and column_name in ('tenant_id','warehouse_id')` |
| 174   | Corpo real de `move_stock` e `transferir_estoque` (ON CONFLICT sem alvo existente) | `pg_get_functiondef` das duas RPCs                                                                                                           |
| 181   | `types.ts` regerado da produção                                                    | `supabase gen types typescript --project-id ookjbflsnoefnsixrspc`                                                                            |
| 188   | Lista de migrations aplicadas vs presentes no repo                                 | `select version, name from supabase_migrations.schema_migrations`                                                                            |
| 228   | Se as policies `USING (true)` de `profiles`/`user_roles` chegaram ao banco         | `select tablename, policyname, cmd, qual from pg_policies where tablename in ('profiles','user_roles')`                                      |

## B. Bloqueadas por decisão do dono (dinheiro, arquitetura ou negócio)

| Etapa | Pergunta que precisa de resposta                                                                                                                                                                        | O que muda depois da resposta                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 032   | Rotacionar a senha do papel `postgres` do projeto `ookjbflsnoefnsixrspc` — a credencial está no histórico do git (`scripts/apply_rls_helper.cjs:18`)                                                    | A rotação é feita no painel do Supabase. Enquanto não for rotacionada, o histórico do repositório continua valendo como senha de superusuário                                                                                                                                                                                                                                                                                                                                                                                           |
| 116   | Quais tabelas dos arquivos arquivados (`_archived/entity_versions`, `_archived/inventory_counts`) voltam ao produto                                                                                     | A etapa não reescreve arquivo arquivado (migration é append-only): ela escreve um `CREATE TABLE` novo, com GRANT + RLS + policies `TO authenticated` por comando. Sem tabela aprovada, não há arquivo a criar. **Atenção:** a PR #900 marca esta etapa como concluída, mas nenhuma das 8 migrations dela toca `entity_versions` ou `inventory_counts` — a `20261212087000_SEC_266` reescreve só as 12 policies de `categorias`, `armazens`, `clientes` e `serial_numbers`. A marcação é incorreta e precisa sair antes de a #900 entrar |
| 220   | (a) `shipments.tracking_number` é único entre todos os clientes ou cada cliente usa a própria conta de transportadora? (b) `purchase_orders.order_number` vem de um ERP único ou de um ERP por cliente? | Se for "um por cliente", as duas UNIQUE globais viram UNIQUE por `tenant_id` (`20261121201000:5`, `20260522135907:31`)                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 300   | Qual dos três endereços é o oficial: `estoki.lovable.app` (aponta para o projeto Supabase errado, `mtnsslmweggrmmdcklya`), `estoki-v2.vercel.app` ou `estoki-main.vercel.app`                           | Desligar/redirecionar o deploy do Lovable e remover o domínio dos documentos. O projeto `mtnsslmweggrmmdcklya` não pode ser apagado sem confirmação: tem `profiles` e `user_roles` com contas reais                                                                                                                                                                                                                                                                                                                                     |

## C. Bloqueada por credencial de dump (não é o mesmo bloqueio de A)

| Etapa | O que falta                                                                                                                                                                        | O que já está provado por leitura                                                                                                                                                                                                                                                                                                                                                                              |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 202   | `supabase db dump --schema public` do projeto de produção para gerar `00000000000000_baseline.sql`. Sem o dump, reconstruir o schema à mão é justamente o que está divergente hoje | O replay limpo do diretório aborta: `CREATE TYPE public.tipo_registro_td` aparece em `20251220120926_create_trocas_devolucoes.sql:3` e de novo em `20251220131534_db6fc727-...:2`; idem `status_registro_td`, `motivo_td` e `status_recebimento` (`20251220114459:5` contra `20251220131737:2`, com vocabulários diferentes). `lotes.status` nasce em `20251220131737:5-6`, depois do ponto onde o replay para |

## D. Fora do plano das 300 etapas, mas pendente de decisão sua

- **Upgrade do plano Supabase** — `webhook-handler`, `webhook-receiver`, `shipping-track-webhook` e
  `stripe-webhook` estão escritos e configurados, mas o projeto já usou os slots de Edge Function
  disponíveis no plano atual; sem upgrade elas não sobem.
- **`RESEND_API_KEY`** — os relatórios agendados por e-mail respondem "serviço indisponível" porque a
  credencial não existe como secret.
- **As 9 Edge Functions de autenticação própria (`auth-login`, `auth-register`, `auth-logout`,
  `auth-refresh-token`, `auth-reset-password`, `auth-change-password`, `auth-verify-email`,
  `auth-2fa-setup`, `auth-2fa-verify`) — `nao estao implantadas` e `nenhuma e chamada pelo app`
  (medicao de 2026-12-12: 93 publicadas no projeto, nenhuma dessas; zero referencias em `src/`).
  O app autentica pelo GoTrue (`supabase.auth.*`). O gerador
  `scripts/edge-functions/medir-decisoes.mjs` passou a marca-las como `removido`; **o codigo NAO foi
  apagado** — apagar 9 funcoes de autenticacao de outro agente e decisao sua, nao de um gerador.
  Enquanto nao houver decisao, elas ficam no repo como dívida documentada.
