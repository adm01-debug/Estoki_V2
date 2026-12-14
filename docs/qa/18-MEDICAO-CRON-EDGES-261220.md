# Medicao de producao — edges, cron e relatorios agendados (20/12/2026)

Leitura somente. Fontes: Management API do Supabase (`/functions` e `/database/query`), GitHub deployments.

## 1. Toda chamada do front aponta para uma edge deployada

- **93 edges ACTIVE** na producao; ~200 pastas em `supabase/functions/` (as demais sao legado/planejado, sem chamador).
- 40 slugs literais do front coincidem com nome de pasta de edge. Desses, apenas **1 nao esta deployado**: `webhook-handler`.
- `webhook-handler` **nao e invocado**: o literal aparece so como fixture em `src/pages/admin/__tests__/WebhookEventsPage.test.tsx:57` (campo `source` de um evento).

Conclusao: nenhum botao ou tela do sistema chama edge inexistente. As edges nao deployadas nao sao funcionalidade perdida — sao modulos sem consumidor.

## 2. Cron: 8 jobs, todos ativos, todos apontando para edge existente

| Job                                  | Agenda         | Tipo                              | Edge alvo                     | Deployada |
| ------------------------------------ | -------------- | --------------------------------- | ----------------------------- | --------- |
| `db-health-check`                    | `@hourly`      | SQL (`check_db_alert_thresholds`) | —                             | —         |
| `produtos-sync-catalogo`             | `*/30 * * * *` | `net.http_post`                   | `produtos-sync`               | sim (v23) |
| `reorder-check-daily`                | `30 6 * * *`   | `net.http_post`                   | `reorder-check`               | sim (v27) |
| `stock-alert-daily`                  | `45 6 * * *`   | `net.http_post`                   | `stock-alert`                 | sim (v25) |
| `alert-expiration-daily`             | `0 7 * * *`    | `net.http_post`                   | `alert-expiration`            | sim (v22) |
| `dashboard-mv-refresh`               | `20 7 * * *`   | SQL (refresh de MVs)              | —                             | —         |
| `calculate-kpis-hourly`              | `5 * * * *`    | `net.http_post`                   | `calculate-kpis`              | sim (v20) |
| `relatorios-agendados-enviar-hourly` | `10 * * * *`   | `net.http_post`                   | `relatorios-agendados-enviar` | sim (v5)  |

Respostas registradas em `net._http_response` nos ultimos 7 dias: **21x HTTP 200** e **6x HTTP 503**. Nenhum timeout, nenhum erro de rede.

## 3. Os 6 HTTP 503: relatorios agendados nunca sao entregues

Todos vem de `relatorios-agendados-enviar`, um por hora. Corpo da resposta:

```
{"success":true,"enviados":[],"falhas":[],
 "nao_configurados":[{"motivo":"send-email-alert 503: {\"error\":\"Email service not configured\"}"}, ...],
 "total":2,"copias_agrupadas":8}
```

- **Causa**: `RESEND_API_KEY` ausente. Os 12 secrets medidos no projeto nao incluem nenhum provedor de e-mail, e `send-email-alert/index.ts` responde **503 `Email service not configured`**.
- **Degradacao**: correta. A rotina classifica como `nao_configurados` (nao como falha) e nao entra em retry/erro em cascata. O efeito de negocio, porem, e direto: **hoje nenhum relatorio agendado chega a ninguem**.

## 4. Estado do dado: os agendamentos sao residuo de teste

`relatorios_agendados`: 15 linhas, 10 ativas, **2 configuracoes distintas** repetidas:

- `Movimentacao Diaria` (`diaria`) -> `ti@promobrindes.com.br`, `admin@estoki.com.br`
- `Estoque por Zona` (`semanal`) -> `ti@promobrindes.com.br`
- (`Eficiencia Separadores`, `mensal`, tambem aparece em 5 copias, hoje inativa)

Criadas em **5 rajadas** — 12/08 14:49, 14:52, 14:55, 15:54 e 15:57 — assinatura de seed de teste repetido, nao de uso real. Um unico tenant no sistema.

Consequencia pratica: no dia em que o provedor de e-mail for configurado, a rotina tentaria enviar 3 copias de cada relatorio (a funcao ja agrupa: `copias_agrupadas: 8`). A limpeza dessas linhas e dado em producao — exige autorizacao do dono.

## 5. O que isso muda na decisao pendente

A pendencia `RESEND_API_KEY` deixa de ser "configuracao opcional" e passa a ser **funcionalidade inerte**: automacao ligada, dado pronto, entrega zero. E decisao de custo (provedor de e-mail), nao de engenharia.

## Limpeza dos agendamentos duplicados (13/12/2026)

Autorizado pelo dono. `relatorios_agendados` tinha 15 linhas para apenas 3 configuracoes, todas
criadas nas 5 rajadas de seed de 12/08 (14:49, 14:52, 14:55, 15:54, 15:57): 5 copias de
"Movimentacao Diaria" (diaria, ativa), 5 de "Estoque por Zona" (semanal, ativa) e 5 de
"Eficiencia Separadores" (mensal, inativa). Sem essa limpeza, quando o e-mail fosse configurado
cada relatorio sairia cinco vezes para os mesmos destinatarios.

- Backup integral das 15 linhas antes da exclusao: `files/BACKUP-relatorios_agendados-20261213.json`.
- Excluidas 12 linhas, mantida 1 por (nome, tipo, frequencia) - a mais antiga de cada grupo.
- Nenhuma tabela referencia `relatorios_agendados` (`pg_constraint.confrelid`): zero FK de entrada.
- Resultado: 3 linhas (1 diaria ativa, 1 semanal ativa, 1 mensal inativa).

## Fechamento em 14/12/2026: e-mail ligado e entrega comprovada

- Secrets criados no projeto (`POST /v1/projects/ookjbflsnoefnsixrspc/secrets`, HTTP 201): `RESEND_API_KEY`
  (conta Resend da Promo), `RESEND_FROM = "ESTOKI WMS <no-reply@promobrindes.com.br>"` (dominio
  `promobrindes.com.br` verificado e com envio habilitado em `GET https://api.resend.com/domains`) e
  `ALERT_EMAIL_TO = ti@promobrindes.com.br`.
- **Causa do 502 do `send-email-alert` era o codigo em producao, nao a chave.** `supabase functions download`
  mostrou que a versao publicada ainda tinha `from: "ESTOKI WMS <onboarding@resend.dev>"` fixo
  (sandbox do Resend) e nenhum `parseBody`/`EmailAlertSchema`; `onboarding@resend.dev` contra dominio
  verificado e recusado pelo Resend. Redeploy de `send-email-alert` com o codigo da `main` corrigiu.
- **Prova 1 (edge):** `POST /functions/v1/send-email-alert` com o segredo do cron → **HTTP 200**
  `{"success":true,"id":"01a27546-5a56-7d52-9ae0-a36d93b03ed9"}`; `GET https://api.resend.com/emails/<id>`
  → `last_event: "delivered"`, `from: ESTOKI WMS <no-reply@promobrindes.com.br>`, `to: [ti@promobrindes.com.br]`.
- **Prova 2 (rotina):** `POST /functions/v1/relatorios-agendados-enviar` com o segredo do cron →
  `{"success":true,"enviados":["3f9229a5-…","277f6c1b-…"],"falhas":[],"nao_configurados":[],"total":2,"copias_agrupadas":0}`
  e `relatorios_agendados.ultimo_envio` de "Movimentacao Diaria" e "Estoque por Zona" em
  `2026-12-14 15:58Z`. O `copias_agrupadas: 0` confirma que a limpeza de 13/12 eliminou as duplicatas.
- Autenticacao do teste: o gateway responde 401 antes do codigo quando so vai a chave publicavel —
  por isso a medicao usa `Authorization: Bearer <service_role>` + `x-cron-secret`, exatamente como o
  `net.http_post` dos jobs em `cron.job`.
