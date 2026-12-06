# Auditoria planejado × implementado — 05/12/2026 (HEAD `a486f10` = `origin/main`)

Objetivo: levantar tudo o que foi **planejado** para o Estoki V2 e ainda **não foi implementado**, ficou **pela metade**, foi **apenas iniciado** ou foi **implementado com falha**. Isso cobre planos, auditorias, relatórios, manifestos e pendências anteriores a 05/12/2026, e também o código, que foi varrido de trás para frente.

A auditoria só leu: nada foi alterado no código, no banco ou no deploy. O estado de produção foi lido do snapshot automático do workflow `contexto`, de 05/12 às 08:35 UTC, porque o MCP `supabase-estoki` respondeu `401 Invalid access token` nesta sessão (ver `F-banco-producao.md`, item DB-14).

## Como ler

| Arquivo                           | Escopo                                                                                                      | Itens |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----- |
| `A1-plano300-onda1.md`            | Plano 300 etapas, onda 1 (segurança e perda de dado), etapas 001–131                                        | 131   |
| `A2-plano300-ondas2a8.md`         | Plano 300 etapas, ondas 2–8 (132–300) e "Achados novos"                                                     | 169   |
| `B1-plano190.md`                  | Plano 190 etapas (front-end e contratos das edges)                                                          | 190   |
| `B2-plano200.md`                  | Plano 200 etapas (UX e navegação)                                                                           | 200   |
| `C1-backlog-F.md`                 | Backlog de achados sem etapa (F###, `docs/qa/09`) e F670                                                    | 338   |
| `C2-pendencias-auditorias.md`     | `docs/pendencias/*`, auditorias pontuais, AUD28, `.lovable`, `.qa-report`                                   | 481   |
| `D1-modulos-negocio.md`           | 24 módulos de negócio e regras de negócio transversais                                                      | 486   |
| `D2-transversais.md`              | Plataforma, segurança, qualidade, observabilidade, governança e afirmações do AGENTS.md                     | 633   |
| `E-varredura-codigo.md`           | Varredura reversa do código: rotas, telas, botões, edges, crons, stubs                                      | 458   |
| `F-banco-producao.md`             | Banco de produção × repositório (tabelas, colunas, RLS, funções, triggers, crons, extensões, lints, ledger) | 14    |
| `verificacao-achados-criticos.md` | Verificação adversarial dos 16 achados mais graves                                                          | 16    |

Vocabulário de status: `NAO_IMPLEMENTADO` · `INICIADO` · `PARCIAL` · `COM_FALHA` · `IMPLEMENTADO` · `OBSOLETO` · `NAO_VERIFICAVEL`. Cada linha cita evidência `arquivo:linha` no HEAD.

**Precedência:** quando um arquivo de frente e `verificacao-achados-criticos.md` divergem, vale a verificação. Quando divergem sobre o estado do banco, vale `F-banco-producao.md` e a seção "Erratas" abaixo, porque as frentes A–E usaram o inventário de 02/12 e o F usou o snapshot de 05/12.

## Números

**3.100 vereditos** em 10 frentes. Há sobreposição entre fontes: o mesmo defeito pode aparecer no plano 300, no backlog F e na varredura. Por isso estes números medem cobertura dos planos, não contam defeitos únicos.

| Frente                 | Impl.   | Parcial   | Não impl. | Iniciado | Com falha | Não verif. | Obsoleto | Total     |
| ---------------------- | ------- | --------- | --------- | -------- | --------- | ---------- | -------- | --------- |
| A1 plano 300 onda 1    | 65      | 39        | 15        | 0        | 7         | 3          | 2        | 131       |
| A2 plano 300 ondas 2–8 | 97      | 20        | 42        | 0        | 1         | 2          | 7        | 169       |
| B1 plano 190           | 40      | 79        | 65        | 0        | 3         | 0          | 3        | 190       |
| B2 plano 200           | 108     | 29        | 52        | 0        | 6         | 0          | 5        | 200       |
| C1 backlog F           | 84      | 78        | 2         | 0        | 165       | 5          | 4        | 338       |
| C2 pendências          | 42      | 106       | 132       | 0        | 7         | 48         | 146      | 481       |
| D1 módulos             | 115     | 215       | 69        | 29       | 23        | 15         | 20       | 486       |
| D2 transversais        | 28      | 331       | 123       | 0        | 41        | 59         | 51       | 633       |
| E varredura            | 61      | 173       | 124       | 27       | 63        | 6          | 4        | 458       |
| F banco                | 0       | 5         | 2         | 1        | 2         | 4          | 0        | 14        |
| **Total**              | **640** | **1.075** | **626**   | **57**   | **318**   | **142**    | **242**  | **3.100** |

**Abertos** (tudo menos implementado e obsoleto): **2.218**.

**% concluído por módulo de negócio** (fonte D1, conta também o que já estava implementado em 29/11):

| ≥ 60%                                                                                                                 | 40–59%                                                                                                                                              | < 40%                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| multi-tenant 96% · gamificação 74% · trocas/devoluções 71% · pagamentos 67% · estoque/armazenamento 65% · alertas 60% | PWA/offline 51% · scanner/etiquetas 50% · inventário cíclico 47% · dashboard/KPIs 46% · picking 45% · expedição/romaneio 44% · recebimento NF-e 43% | triagem 39% · arquivos 38% · API pública 37% · relatórios 31% · ondas 29% · transportadoras/frete 26% · IA 21% · ERP/marketplace 14% · plugins/SDK 10% · mapas/geo 0% · realtime 0% |

## O que impede o sistema de funcionar como planejado (verificado)

Lista deduplicada. A coluna "Verif." indica o resultado em `verificacao-achados-criticos.md`: C = confirmado, P = parcial, com a redação já corrigida aqui.

### P0 — exposição e segurança (decisão do dono)

| #   | Lacuna                                                                                                                                                                                                                                                            | Evidência                          | Verif. | Fontes                           |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------ | -------------------------------- |
| 1   | O repo é **público** e a senha `postgres` de produção continua no histórico do git; a rotação não está confirmada                                                                                                                                                 | AGENTS.md (SEC-01/SEC-02)          | —      | A1-032, C2 AUD28-1, D2 AG-1/AG-2 |
| 2   | `.mcp.json:4` versiona a URL do gateway MCP do banco com um segmento de 40 caracteres hex com cara de token. O gateway aceita SQL arbitrário, e `.claude/settings.json` habilita o servidor em qualquer clone. Valor não reproduzido aqui                         | `.mcp.json:4`                      | C      | C2 AUD28-1b                      |
| 3   | Senhas literais de usuários em `scripts/seed-db.cjs:34-49` e `scripts/seed-db-service.cjs:53-71` (o segundo ainda as imprime em `:381`). `scripts/apply_rls_helper.cjs` voltou no #604                                                                            | arquivos citados, commit `122e78f` | C      | C1 F694/F251, A1-009             |
| 4   | `vercel.json` (#602) = `ignoreCommand: "exit 0"`, sem rewrites e sem build: a Vercel não publica nada, nem da `main`. Não há CSP/HSTS em lugar nenhum, embora `index.html:34-39` diga o contrário. Qual é a produção viva (Vercel × Lovable) é **não verificado** | `vercel.json:1`                    | C      | A1-084, B1 E-187, D2 AG-8/AG-25  |

### P1 — quebrado em produção hoje

| #   | Lacuna                                                                                                                                                                                                                                                                                            | Evidência                                                                   | Verif.                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------- |
| 5   | **A trilha de auditoria do navegador parou de gravar.** F467 (`20261205140000`) **já está aplicada** (consta no ledger e `grants.md` mostra `audit_log`/authenticated sem INSERT), e `log_audit_event` é SECURITY INVOKER: `auditService.ts:83`, `useTelemetry.ts:32` e `monitoring.ts:22` falham | snapshot 05/12 + migrations                                                 | C                               |
| 6   | **Conferência de recebimento simulada:** o scan não compara nada e o destino é a 1ª posição `livre`. A entrada vai para essa posição arbitrária sem registrar movimentação, e sem posição livre é pulada em silêncio                                                                              | `ConferenciaRecebimento.tsx:144-162,205-220`                                | P                               |
| 7   | **Entrada sem lote sobrescreve o saldo** em vez de somar (upsert com `NULLS NOT DISTINCT`)                                                                                                                                                                                                        | `movimentacaoService.ts:83-95`                                              | C                               |
| 8   | **Aprovar movimentação não altera o estoque:** só troca o status                                                                                                                                                                                                                                  | `AprovacaoMovimentacoes.tsx:57-66`                                          | C                               |
| 9   | **Inventário cíclico pela tela não registra contagem:** criar ciclo não gera `inventario_contagens`. Só a edge `cycle-count` gera, e ela não tem chamador                                                                                                                                         | `useInventarioCiclico/index.ts:78-96,256-263`                               | P                               |
| 10  | **As 5 edges do F670** (picking-skip/cancel, wave-cancel, return-order, receiving-inspect) **sempre falham:** usam cliente service_role e a RPC aborta em `auth.uid() IS NULL`. Hoje nenhuma tela as chama                                                                                        | `picking-skip/index.ts:15-19`; migration `20261205150000:24,66,110,175,222` | C                               |
| 11  | **KPIs diários não são gravados** (insert em colunas inexistentes, erro ignorado), e a ocupação sai sempre 0 (`"ocupada"` × enum `ocupado`)                                                                                                                                                       | `calculate-kpis/index.ts:30,41-45`                                          | P                               |
| 12  | **E-mails só chegam ao dono da conta Resend:** o remetente é fixo em `onboarding@resend.dev`, e relatórios agendados (F667) e e-mail a fornecedor (F668) passam por aí                                                                                                                            | `send-email-alert/index.ts:53`, `notification-email/index.ts:48`            | C                               |
| 13  | **`/admin/saude-backend` dá 500:** a edge chama `get_backend_health` com service_role, e a função exige `has_role(auth.uid(),'admin')`                                                                                                                                                            | `backend-health/index.ts:15,67`                                             | C                               |
| 14  | **Webhooks:** `stripe-webhook` recusaria todo evento real (lê `x-webhook-signature`, não `Stripe-Signature`) e só ecoa o payload. `carrier-webhooks` exige JWT de usuário e também só ecoa. Não existe `webhook_events` para deduplicar                                                           | `stripe-webhook/index.ts:32`, `_shared/webhooks.ts:30-32`                   | C                               |
| 15  | **O lockout de login nunca é usado:** as RPCs existem e ninguém as chama. A edge de troca de senha não pede a senha atual (F327)                                                                                                                                                                  | `Auth.tsx:46`, `Login.tsx:39`, `auth-change-password/index.ts:15-22`        | P                               |
| 16  | **Telas com dado fabricado:** mapa de calor, alertas de perda e "Sugestão IA" em `/estoque`, "88%" em Romaneios e contadores fixos em Relatórios e Hub                                                                                                                                            | B1 E-138/139/140, E V-ui-nova-5, C2 INV#233                                 | não verificado adversarialmente |

### P2 — fluxos de negócio incompletos (sem dado real fluindo)

- **Ondas não fecham:** `tarefas.onda_id` nunca é gravado e não há ação de concluir ou cancelar (D1-OND-M10/M13).
- **Entrega sem comprovante:** sem assinatura, foto, recebedor ou motivo de recusa, e sem os estados "em rota" e "parcial". `ShippingPage` finaliza como entregue sem checar os itens (D1-EXP-M7/M20-22).
- **Romaneio:** os itens são gravados sem `produto_id`/`lote_id`. A baixa de estoque acontece no picking, não no despacho (A2-162, corrigido pela verificação V16).
- **Trocas e devoluções:** sem vínculo com produto, lote ou posição; concluir não dá entrada no estoque; duplicata livre (A2-179/180/186/187/292).
- **Triagem:** o laudo não guarda quantidades, checklist, tempo nem amostragem, e é criado sem lote (A2-193/208/217/283, B1 E-133/134).
- **Fotos de triagem e assinatura de conferência:** gravam uma URL assinada de 7 dias, então a evidência expira (A1-076/114). A assinatura só existe num componente que nenhuma tela usa (E V-pagina-orfa-nova-2).
- **`create-shipment` e `shipping-label`:** gravam colunas que `shipments` não tem. O "Iniciar" de `/tarefas` é só um toast (D1-EXP-M10/M12, E V-ui-nova-2).
- **Importação de NF-e:** não é transacional nem idempotente, `xml_content` fica vazio e não valida os SKUs (A2-192/207, B1 E-128/130).
- **`reorder-check` diário:** lê a tabela legada `products`, inventa quantidades e reabre sugestões já decididas. `stock-alert` só olha 500 de ~20,8 mil produtos (A2-275/277/284/288, E V-automacao-nova-4/5).
- **Automação:** cerca de 20 edges de automação sem agendamento e `job_queue` sem processador. Das 247 edges, cerca de 80 só ecoam o que recebem e 144 com lógica não têm chamador (parte é webhook legítimo) (D1, E).
- **O banco não impõe nenhuma transição de estado:** a máquina de estados só é usada no inventário (D1-RN-01).
- **LGPD:** sem exportação nem anonimização por titular. A tela de login exibe "SOC 2 Compliant" sem certificação, e não há política de privacidade nem termos (D1-API-M1/M2, D2 AG-26).
- **UX:** sem data router, o `LeaveGuard` não segura navegação interna. A telemetria não tem destino. Das rotas, 31+27 existem e só 9+5 têm guarda de papel. O login ignora `redirectTo`. Na busca global, o resultado abre a lista e não o registro (B2 U-121/122/164-167/038/036/174).
- **2FA:** o `ProtectedRoute` não exige `aal2` (A1-100/054).
- **O simulador escreve em produção** sem confirmação (A1-019, B1 E-168).
- **Formulários:** `@hookform/resolvers` 3.10 com `zod` 4 faz os formulários de produto, box e porta-palete não mostrarem erro de campo. Reproduzido pela AUD28, não reproduzido aqui (C2 AUD28-D19).
- **Datas:** `toISOString().split` aparece em 21 lugares e faz a data de validade virar o dia seguinte (C2 AUD28-TZ).

### Banco — DDL pendente ou com defeito (dono aplica)

Às 08:35 UTC de 05/12, estes são os arquivos posteriores a 30/11 que **não têm linha no ledger**: `20261202031000` (efeito presente), `20261202143000` (a tabela `inventory_counts` nem existe), `20261203102000` (GRANT de `log_audit_event`), **`20261205110000` (F469, pendente)**, **`20261205111000` (`handle_new_user`, pendente)**, `20261205150000` (F670, as RPCs existem), **`20261205170000` (F471, policy ausente)** e `20261205171000` (F466, tabelas presentes).

Além do ledger:

- 2 policies com escape por `tenant_id IS NULL`: `pagamentos_escrita_gestor` e `user_roles_tenant_isolation` (DB-06).
- Escrita `WITH CHECK (true)` para authenticated em `reorder_suggestions`, `stock_alerts`, `suppliers` e `shipments` (DB-07).
- 6 RPCs executáveis por `anon` (DB-08).
- 63 policies sem `(select auth.uid())` (DB-09).
- 3 extensões em `public` (DB-10).
- 38 tabelas vazias, inclusive `receivings`, `stock_movements`, `pick_orders`, `shipments`, `purchase_orders` e `suppliers` (DB-11).
- Drift de ACL: as migrations do repo deixam `transferir_estoque` só para service_role, enquanto produção ainda dá EXECUTE a authenticated. Hoje funciona; num banco recriado pelo repo, quebra (A2-191, corrigido em V11).
- Conflito de desenho: `20261202144000` (o tenant vem do `tenant_slug` do cliente) e `20261205111000` (todo usuário novo entra no tenant default) definem `handle_new_user` de formas opostas (A1-111).

## Erratas — afirmações das frentes que a verificação derrubou ou corrigiu

1. **"38 migrations não aplicadas"** (E, D2 AG-3, A1 "apply não confirmado") vinha do inventário de 02/12. No snapshot de 05/12, o ledger tem 155 linhas e já inclui `20261205140000`/`160000`. São **8 arquivos sem linha**, e só 3–4 sem efeito (lista acima).
2. **A1-069 "dá para virar admin global por `user_roles`"** foi **REFUTADO** (V05). A cláusula `tenant_id IS NULL OR … OR user_id = auth.uid()` está numa policy **RESTRICTIVE**, e o INSERT exige uma PERMISSIVE com `has_role(...,'admin')`. O risco real é outro: um admin de um tenant pode criar papel global ou em outro tenant, o que fere o isolamento.
3. **A2-191 "ninguém consegue executar `transferir_estoque`"** vale só para o repo. Em produção, authenticated ainda tem EXECUTE (V11).
4. **"O recebimento não dá entrada no estoque / a expedição não baixa"** (C2 INV#247): o recebimento dá entrada, mas numa posição arbitrária (V16). A baixa acontece no picking.
5. **"KPIs sempre zero"**: o insert falha em silêncio e a função responde 200. Os KPIs exibidos são calculados na hora, mas a ocupação sai sempre 0 (V08).

## Contradições entre a documentação e o código

- **`docs/qa/08-PROGRESSO-300-ETAPAS.md`:** 66 etapas já feitas seguem `[ ]` (por exemplo, 253 e 254 do #561). Os números 163, 172, 173 e 244 estão duplicados com marcação diferente. Algumas marcadas `[x]` estão com falha: 018/049/080, 076/114, 111 e 009 (A1, A2).
- **`docs/qa/08-MEDICAO-PLANOS-190-E-200.md`:** cerca de 100 etapas do plano 200 aparecem como PENDENTE mas estão no código. U-090 aparece como feita e não está (B2).
- **`docs/qa/09-BACKLOG`:** F665, F466 e F468 estão marcados RESOLVIDO e são parciais. F467 regride (C1, B1). A PR #607 repete isso.
- **AGENTS.md:**
  - Fala em 215 migrations, ledger 125 e 3 pendentes; o real é 250, 155 e 8 sem linha.
  - Cobertura 12/55/25/12 → o real é 6/8/5/6.
  - Baseline de i18n 739 → o real é 1.581.
  - Cita `cypress` como dependência morta → já saiu do `package.json`.
  - `verify_jwt=false` em 14 funções → o real é 16.
  - `ESTADO_ATUAL.md` fala em 6 crons; produção tem 7.
- **`scripts/edge-functions/decisao-edges.json`:** 29 edges marcadas "removido" ainda têm diretório. `check-permission` aparece como "mantem" mas foi removida. `relatorios-agendados-enviar` não consta da decisão (A1, E).

## Limites desta auditoria

- **Banco:** lido pelo snapshot de 05/12 08:35 UTC, não ao vivo, porque o MCP respondeu 401. Corpo de função, GRANTs e policies são reais. Status HTTP de cron (`net._http_response`), publicação de edges (Management API desabilitada no snapshot) e o deploy vivo do front são **não verificados**.
- **Itens herdados:** 125 itens de D2 e parte de C2/E herdaram o veredito de 29/11 conferindo só que o trecho citado ainda existe (marcados `[carry-forward]`/`[auto]`). Quase todos são de impacto baixo.
- **Clone raso:** 50 commits; regressões anteriores a isso foram medidas só no HEAD.
- **Nota de contexto do dono:** o Bitrix24 está saindo do ecossistema, informado em 28/11. Por isso as frentes recomendam remover a integração em vez de endurecê-la (A1-086, B1 E-047).
