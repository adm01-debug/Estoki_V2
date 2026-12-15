# Auditoria (idx 698–709, exceto 705–706) — reverificação "advogado da implementação"

> Checkout verificado: `main` @ `37217c6` (28/11/2026), conforme HEAD indicado pela tarefa.
> Lente: tentar provar ERRADO cada status `parcial`/`nao_implementado`/`nao_verificavel_estaticamente`
> proposto; só derruba com evidência `arquivo:linha`; em dúvida, mantém. Sem acesso a produção
> (banco, secrets, deploy) — nada aqui prova comportamento em produção.
>
> Nota: entre `37217c6` e a ponta atual de `origin/main` (`2850d2b`) só um arquivo dos citados abaixo
> mudou — `supabase/functions/quality-inspection/index.ts` ganhou `exigirSessao()` (autenticação),
> mas continua sem tocar `eventos_triagem` (confirmado via `git show origin/main:...`); não afeta o
> veredito do idx 700.

## idx 698 — INV#261: cronômetro de triagem conta por tique de `setInterval`, não por diferença de relógio

**Mantido: `nao_implementado`.**

- `src/hooks/useTriagemTimer.ts:81-83` — `intervalRef.current = setInterval(() => { setElapsedSeconds((prev) => prev + 1); }, 1000);` incrementa por tique, não por `Date.now() - startTime`.
- `src/hooks/useTriagemTimer.ts:69-76` (`stop`) retorna `elapsedSeconds` (o contador de tiques).
- `startTime` (linhas 25 e 46-48) é guardado mas nunca lido para calcular tempo decorrido em nenhum ponto do arquivo (107 linhas, lido por completo).

Lacuna: continua sujeito a deriva em aba em segundo plano/dispositivo que pausa `setInterval`.

## idx 699 — INV#262: sem teste para useTriagens, useTriagemFotos, useTriagemTimer, amostragemUtils, FormularioTriagem e TriagemPage

**Mantido: `nao_implementado`.**

- `find src -iname "*.test.*"` (79 arquivos no total) não inclui nenhum dos 6 alvos nem referência a eles.
- Os 6 arquivos existem no HEAD: `src/features/quality/hooks/useTriagens.ts`,
  `src/hooks/useTriagemFotos.ts`, `src/hooks/useTriagemTimer.ts`,
  `src/features/quality/components/amostragemUtils.ts`,
  `src/features/quality/pages/FormularioTriagem.tsx`, `src/features/quality/pages/TriagemPage.tsx`.

## idx 700 — INV#263: UPDATE de triagem bloqueado por RLS sem edge que contorne

**Mantido: `nao_implementado`.**

- `supabase/migrations/20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:41-49` — só existem
  `CREATE POLICY "Admins and supervisors can manage triage events" ... FOR ALL` (admin/supervisor) e
  `CREATE POLICY "Operators can insert own triage events" ... FOR INSERT`; nenhuma `FOR UPDATE` para
  operador.
- 5 migrations posteriores que tocam `eventos_triagem` (`20260516141406`, `20260712221606`,
  `20260712221844`, `20260712222109`, `20260713102242`, `20260713105810`) só criam/removem índice e
  trigger de XP — nenhuma adiciona policy de `UPDATE`.
- `supabase/functions/quality-inspection/index.ts:1-28` continua sendo stub que só valida payload
  genérico e devolve eco (`success:true, ...v.data`); não referencia `eventos_triagem`.
- `grep -rln eventos_triagem supabase/functions/` só retorna `backup-database`, `calculate-kpis`,
  `generate-pdf-report`, `generate-report` e `_shared/schemas.ts` — nenhuma escreve na tabela.

Lacuna: não executado contra Postgres real; leitura é só de migrations + código.

## idx 701 — INV#264: `public.audit_logs` criada por migrations mas ausente de `types.ts`

**Mantido: `nao_verificavel_estaticamente`.**

- 3 migrations com `CREATE TABLE audit_logs`: `20240115000002_audit_logs.sql:2`,
  `20240116_audit_logs.sql:4`, `20260512174934_e668fb50-a788-4a81-8f37-6c071e42fb6e.sql:2`.
- `grep audit_logs src/integrations/supabase/types.ts` → vazio.
- `grep -rln audit_logs src/` → vazio (nenhum código de app usa a tabela).

Lacuna: existência real em produção (`ookjbflsnoefnsixrspc`) não verificada — acesso a produção
proibido nesta tarefa.

## idx 702 — INV#265: aplicação de `20261122134000_WMS9_fase2_tenant_isolation.sql` não verificada (C42)

**Mantido: `nao_verificavel_estaticamente`.**

- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54` lista `ajustes_estoque`
  entre as ~70 tabelas que recebem `tenant_id` + policy `RESTRICTIVE tenant_isolation`
  (linhas 68-85, via `EXECUTE format(...)`).
- `src/integrations/supabase/types.ts:160-238` já lista `tenant_id` em `ajustes_estoque`
  (Row/Insert/Update) — `git log -1 --format="%H %ad" -- src/integrations/supabase/types.ts` →
  commit `82528aa`, 26/11/2026, posterior à migration (22/11).
- `git log --oneline --all | grep -i tenant` mostra PRs posteriores que assumem a fase 2 aplicada:
  `65cb2ca` (#172), `642a226` (#174), `f5905df`/`749cfb6` (#175/#176), `f97a67e` (#323), `04c6a0f` (#326).

Lacuna: `types.ts` atualizado é indício forte mas não prova — pode ter sido gerado de ambiente
diferente de produção; `pg_policies` real não consultado (proibido nesta tarefa).

## idx 703 — INV#266: `.single()` com múltiplas linhas (PGRST116) e UPDATE filtrado por RLS sem erro (C18/C19/C21)

**Mantido: `parcial`.**

- `src/hooks/useAdjustments.ts:85-99` (`updateStatus`) — `.update(...).eq('id', id).select().single()`
  já trata o caso de RLS filtrar para zero linhas (gera erro, `onError` dispara). Este caminho está
  corrigido.
- `src/hooks/useInventarioCiclico/index.ts:111-119` (`iniciarCiclo`), `:133-139` (`pausarCiclo`),
  `:149-158` (`finalizarCiclo`) — `.update({...}).eq('id', id)` **sem** `.select()`/`.single()`, só
  checam `updateError`; se a RLS filtrar para zero linhas, não há erro e o toast de sucesso dispara
  mesmo sem nenhuma linha afetada. **Ainda presente.**
- `src/hooks/useInventarioCiclico/index.ts:187-192` (`registrarContagem`) — `.select('*')
.eq('ciclo_id',...).eq('posicao_id',...).single()` desestrutura só `data` (sem `error`); duas
  linhas (PGRST116) seriam silenciosamente ignoradas. **Ainda presente.**

Lacunas: código exato de erro PGRST116 não confirmado contra Postgres real; outros hooks de
inventário/ajustes (ex. `useInventoryCount.ts`) não varridos nesta sessão.

## idx 704 — INV#267: policy aberta "Authenticated users can manage manifests" podendo coexistir com versão admin/supervisor

**Mantido: `nao_verificavel_estaticamente`.**

- `supabase/migrations/20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql:120` cria a policy
  aberta original (`USING true`).
- `supabase/migrations/20260317222315_eba763e3-4ed6-47d3-a81e-978955f1bbee.sql:252-254` —
  `DROP POLICY IF EXISTS "Authenticated users can manage manifests" ON public.romaneios;` seguido de
  `CREATE POLICY "Admins and supervisors can manage manifests"` — a migration **substitui**
  explicitamente a policy aberta, não a soma.

Lacuna: migrations são aplicadas manualmente e sem ledger neste repo — não há prova de que
`20260317222315` foi de fato aplicada em produção depois de `20251216162229`, na mesma ordem dos
arquivos; exigiria `pg_policies` no banco real (fora do escopo).

## idx 707 — INV#270: rastreio Correios fabricado/simulado quando credenciais ausentes

**Mantido: `nao_implementado`.**

- `supabase/functions/carrier-track/index.ts:29-66` — quando `carrier` não é "correios" com
  `hasCredentials()`, ou a chamada real falha, `events` é preenchido com 4 eventos hardcoded
  (postado/trânsito/saiu para entrega/entregue, datas relativas a `Date.now()`) e `mode` fica
  `"simulated"` (linha 30, 92).
- `src/pages/IntegracaoTransportadoras.tsx:92-111` (`buscarRastreio`) — tipa a resposta com
  `mode: "real" | "simulated"` mas o objeto `Rastreio` retornado (linhas 107-112) **não inclui**
  `mode`; a tela não distingue rastreio real de simulado.
- `src/pages/IntegracaoTransportadoras.tsx:121` — em caso de sucesso (mesmo simulado) mostra
  `toast.success("Rastreio atualizado!")`, igual ao caso real.

Lacuna: não verificado se `CORREIOS_USER`/`CORREIOS_TOKEN` estão configurados em produção
(exigiria `supabase secrets list`, fora do escopo e proibido nesta tarefa); a simulação é certa no
código quando ausentes, não se sabe se estão ausentes hoje.

## idx 708 — INV#271: produção viva (Lovable × Vercel) não verificada

**Mantido: `nao_verificavel_estaticamente`.**

- `vercel.json` (raiz) ainda presente, config Vite/Vercel.
- `package.json:78,209` — `@lovable.dev/cloud-auth-js` e `lovable-tagger` ainda são dependências.
- `.github/workflows/cd.yml`, `diag-producao.yml`, `edges-env.yml`, `contexto.yml`, `e2e-real.yml`
  ainda existem e referenciam Lovable/Vercel.
- `AGENTS.md:106` já documenta isso como NÃO VERIFICADO, decisão do dono — nada no HEAD resolve a
  ambiguidade.

## idx 709 — INV#272: tabela `produtos` sem policy `FOR DELETE` (achado 7)

**Mantido: `nao_implementado`.**

- `grep -rl 'ON public.produtos'` nas migrations cruzado com `FOR DELETE` → nenhum resultado.
- `supabase/migrations/20260619150429_bd079333-b6ad-46bc-90a1-a8292d5abecb.sql:30` cria
  `"Authenticated delete products" FOR DELETE`, mas em `public.products` (tabela em inglês,
  distinta) — não em `public.produtos`.
- `grep -rn "from('produtos').*delete\|deleteProduto\|excluirProduto\|removerProduto" src/` → vazio:
  não há UI/hook que tente excluir produto hoje.

Lacuna: sem policy `FOR DELETE` e com RLS habilitada, um `DELETE` em `produtos` retornaria 0 linhas
afetadas silenciosamente em vez de erro — não testado contra Postgres real; como não há caminho de
UI que exclua produto, é gap de defesa em profundidade, não bug ativo visível ao usuário hoje.

---

Resumo: dos 10 itens reabertos (698–704, 707–709), todos os 10 vereditos propostos se confirmam com
evidência lida neste checkout (`arquivo:linha`) — nenhum item foi promovido nem rebaixado.

---

## Revisao 12/12/2026 - veredito por item no HEAD (`4d199d74`)

| idx | achado                                                              | veredito             | evidencia                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --- | ------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 698 | INV#261 - cronometro por tique de `setInterval`                     | **RESOLVIDO**        | `src/hooks/useTriagemTimer.ts:28-43` soma `Date.now()` (comentario explica o estrangulamento de `setInterval`)                                                                                                                                                                                                                                                                                                                              |
| 699 | INV#262 - sem teste para triagem                                    | **PARCIAL**          | existem `src/hooks/__tests__/useTriagemTimer.test.ts` e `src/features/quality/services/__tests__/triagemConclusao.test.ts`; cobertura de `useTriagemFotos`, `amostragemUtils`, `FormularioTriagem` e `TriagemPage` nao medida                                                                                                                                                                                                               |
| 700 | INV#263 - UPDATE de triagem bloqueado por RLS                       | **RESOLVIDO**        | `supabase/migrations/20261214033000_RLS263_264_update_with_check.sql:84-86` recria a policy de UPDATE com `WITH CHECK`                                                                                                                                                                                                                                                                                                                      |
| 701 | INV#264 - `audit_logs` ausente de `types.ts`                        | **OBSOLETO**         | producao **nao tem** `public.audit_logs`; existe `public.audit_log` (`information_schema.tables`)                                                                                                                                                                                                                                                                                                                                           |
| 702 | INV#265 - aplicacao de `WMS9_fase2_tenant_isolation` nao verificada | **RESOLVIDO**        | `supabase_migrations.schema_migrations` registra `20261122134000 - WMS9_fase2_tenant_isolation`                                                                                                                                                                                                                                                                                                                                             |
| 703 | INV#266 - `.single()` com multiplas linhas                          | **NAO REVERIFICADO** | 17 `.single()` em `src/services/*.ts`; cada um exige medir a cardinalidade real da consulta                                                                                                                                                                                                                                                                                                                                                 |
| 704 | INV#267 - policy aberta "manage manifests"                          | **RESOLVIDO**        | baseline `:13117-13120` - a policy hoje exige `admin`/`supervisor` via `has_role`                                                                                                                                                                                                                                                                                                                                                           |
| 707 | INV#270 - rastreio/prazo Correios fabricado                         | **MITIGADO**         | `supabase/functions/carrier-quote-correios/index.ts:70-71` ainda sorteia o prazo, mas a cotacao ganhou tela e aviso: `src/pages/IntegracaoTransportadoras.tsx:316` renderiza `CotarFreteForm`, e `src/features/shipping/components/CotacaoResultado.tsx:11-16` mostra `Alert variant="destructive"` com titulo/descricao de "cotacao simulada" sempre que `mode === "simulated"`. O valor fabricado nao chega ao usuario como se fosse real |
| 708 | INV#271 - Lovable x Vercel nao verificado                           | **DONO**             | decisao de dominio oficial (etapa 300)                                                                                                                                                                                                                                                                                                                                                                                                      |
| 709 | INV#272 - `produtos` sem policy `FOR DELETE`                        | **RESOLVIDO**        | baseline `:15029-15032` cria `produtos_delete_admin` (`FOR DELETE`, `TO authenticated`, `has_role(admin)`); confirmada em producao (`pg_policy.polcmd='d'`)                                                                                                                                                                                                                                                                                 |

**Estado:** 5 resolvidos, 1 obsoleto, 1 parcial, 1 mitigado (INV#270), 1 decisao do dono, 1 nao reverificado.

## Reverificação de 14/12/2026 — F419 já foi implementado

`idx 698` **não** é mais `nao_implementado`. Medido na ponta atual da `main`:

- `src/hooks/useTriagemTimer.ts:41-45` — `calcularDecorrido()` soma `acumuladoMsRef + (Date.now() - inicio)`;
  o `setInterval` (`:123-126`) só redesenha. O comentário `F419` está em `:27-29`.
- `:127-131` — `visibilitychange` e `focus` forçam `tick()` na volta da aba em segundo plano.
- `src/hooks/__tests__/useTriagemTimer.test.ts` — 4 testes descrevendo `F419`.

Os demais itens desta faixa **não foram reverificados** nesta rodada.
