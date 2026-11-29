# Auditoria de mudança — commit 1412962 → HEAD 37217c6 (28/11/2026) — idx 405-428

Reverificação cética de 10 achados do relatório de QA (`rv_neg.json`) que a análise automática marcou
como tendo mudado de status entre o commit `1412962` e o HEAD `37217c6`. Cada item foi reaberto no
HEAD e, quando necessário, comparado com `git show 1412962:<arquivo>` ou `git log`. Critério de
"implementado": AGENTS.md (integração ponta a ponta, sem mock/hardcode/TODO; sem chamador = parcial).

## idx 405 — Correios SRO Rastro v1 (carrier-track)

**Veredito: parcial** (mudou: melhorou) — mantido

- `supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-30` — `CREATE TABLE
  public.shipments` + `ENABLE ROW LEVEL SECURITY` + `CREATE POLICY` (3 políticas) + `GRANT` (tabela
  antes inexistente); confirmado linha a linha no checkout.
- `src/pages/IntegracaoTransportadoras.tsx:91-99` — `buscarRastreio()` chama
  `supabase.functions.invoke('carrier-track', { body: { tracking_number: codigo, carrier: "auto" } })`
  de verdade; sem `Math.random`/`setTimeout` de simulação neste arquivo.
- `src/routes/featureRoutes.tsx:39,287-291` — rota `/transportadoras` carrega exatamente este arquivo.
- Commit `5cdd8ec` (PR #167) introduziu o rastreio real via `carrier-track`.
- **Confirma a lacuna crítica**: `supabase/functions/carrier-track/index.ts:34` só tenta o modo real
  quando `(carrier ?? "").toLowerCase() === "correios"`; o único chamador real envia `carrier: "auto"`
  (linha 99 do arquivo acima), que nunca bate — na prática o rastreio real nunca é ativado pelo único
  consumidor existente, só o fallback simulado (`index.ts:45-72`).
- `grep withLogging supabase/functions/carrier-track/index.ts` vazio — confirmado sem `withLogging()`.
- `.github/workflows/qa.yml:110-113` — único step de `deno test` roda só
  `supabase/functions/_shared/` e tem `continue-on-error: true`; os `contract*.test.ts` de
  `carrier-track` não são gate de CI.
- `supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:25-26` —
  `shipments_update_authenticated` é `FOR UPDATE TO authenticated USING (true) WITH CHECK (true)`,
  sem coluna de propriedade/tenant na tabela: qualquer usuário autenticado pode sobrescrever o
  rastreio de qualquer `tracking_number`.

Lacunas (persistem no HEAD): sem `withLogging()`; testes de contrato não são gate de CI; o único
chamador real nunca ativa o modo Correios (`carrier: "auto"` ≠ `"correios"`); `UPDATE` em `shipments`
sem checagem de propriedade/tenant.

## idx 407 — Correios: fallback para simulação sem CORREIOS_USER/CORREIOS_TOKEN com mode real|simulated

**Veredito: parcial** (mudou: melhorou) — mantido

- `supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3` — tabela `shipments` agora
  existe, então o `update` em `carrier-track/index.ts:78-89` não falha mais por tabela ausente (está
  em `try/catch` que só loga, não propaga erro — comentário explícito "Nunca deixar um 500 derrubar o
  tracking").
- `supabase/functions/carrier-quote-correios/index.ts:60` — `Math.floor(Math.random() * 3) + 1 :
  Math.floor(Math.random() * 5) + 5` para o prazo de entrega simulado — confirmado, inalterado.
- `supabase/functions/integration-correios/index.ts:131,133` — `case "prepostagem"` lança
  `throw new Error("Credenciais Correios ausentes...")` sem fallback quando faltam credenciais —
  confirmado, inalterado.
- `base_fatos_head.md:164,177` — `carrier-quote-correios` e `integration-correios` continuam na lista
  "sem chamador"; `carrier-track` saiu dessa lista (`<- {'src': 1, 'ci_config': 2}`).
- `.github/workflows/qa.yml:110-113` — nenhum workflow roda os contract tests das 3 funções como gate
  (mesmo achado do idx 405).

Lacunas (persistem no HEAD): `Math.random` no prazo de `carrier-quote-correios`; `carrier-quote-correios`
e `integration-correios` continuam sem chamador; `carrier-track` tem chamador mas na prática nunca
ativa o modo real (ver idx 405); testes de contrato das 3 funções não são gate de CI.

## idx 411 — Edge function carrier-integration (Integração Transportadora)

**Veredito: não implementado** (mudou: melhorou) — mantido

- `ls supabase/functions | grep carrier-integ` — vazio; função com esse nome continua inexistente.
- `find src -iname "useCarrierIntegration*"` — vazio; hook removido.
- `git log --diff-filter=D --all --oneline -- src/hooks/useCarrierIntegration.ts` → commit `beb469c`
  (PR #235, "apaga hooks simulados...") confirma a remoção.
- `src/pages/IntegracaoTransportadoras.tsx:204-207` — só duas abas: "Rastrear Código" e "Romaneios em
  Trânsito", sem aba de cotação/integração; sem `setTimeout`/`Math.random` de simulação para rastreio.

Lacunas: nenhuma edge function `carrier-integration` foi criada; o mock removido não foi substituído
por integração real de cotação/booking — só o rastreio (via `carrier-track`, e mesmo assim sem ativar
o modo real, ver idx 405) ficou "real-ish".

## idx 414 — Edge function carrier-tracking (Tracking de Transporte)

**Veredito: parcial** (mudou: melhorou) — mantido

- `ls supabase/functions | grep carrier-tracking` — vazio; nome real continua
  `supabase/functions/carrier-track/index.ts`.
- `supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-30` — tabela `shipments`
  criada com RLS/GRANT (antes inexistente).
- `src/pages/IntegracaoTransportadoras.tsx:91-99` — tela chama `carrier-track` de verdade, sem mais
  simulação local para código digitado.
- `supabase/functions/carrier-track/index.ts:6,10` — importa e chama `exigirSessao(req)`
  (`supabase/functions/_shared/auth.ts:45-52`): já não é "service_role sem checar Authorization";
  exige sessão real ou chamada interna.
- `supabase/functions/carrier-track/index.ts:34` — modo real só para `carrier === "correios"`;
  linhas 78-89 fazem `update` em `shipments` dentro de `try/catch` que loga mas não propaga erro.

Lacunas (persistem no HEAD): sem `withLogging()`; testes de contrato não são gate de CI; continua só
Correios com modo real, e na prática nunca é ativado porque o único chamador manda `carrier: "auto"`
(ver idx 405); `UPDATE` por `tracking_number` ainda sem checagem de propriedade/tenant — RLS
`USING (true)` permite qualquer usuário autenticado sobrescrever o rastreio de qualquer código.

## idx 417 — Componente Formulário de Triagem

**Veredito: parcial** (mudou: melhorou) — mantido

- `src/routes/wmsRoutes.tsx:71-80` — rota `triagem/:id` carrega `FormularioTriagem` (import de
  `@/features/quality/pages/FormularioTriagem`, linha 42); a rota legada `formulario-triagem` (sem
  `:id`) permanece como rota extra (linhas ~320-328).
- `src/features/quality/pages/FormularioTriagem.tsx:44` — `const { id } = useParams();` recebe o id
  real; linha 264 trata explicitamente o caso sem triagem selecionada ("Nenhuma triagem selecionada").
- Links para `/triagem/:id` resolvem: `src/features/quality/pages/TriagemPage.tsx:185,661`,
  `src/features/quality/components/triagem-page/QuickScanner.tsx:37` e `src/pages/Scanner.tsx:89`
  (`navigate(\`/triagem/${id}\`)`).
- `src/features/quality/pages/FormularioTriagem.tsx:163-168` — `handleSubmit` grava resultado via
  `updateTriagem.mutateAsync({ id, resultado, observacoes, data_fim: ... })` (tabela
  `eventos_triagem`).
- Commit `fa53520` (PR #196, "fix(triagem): rota com id, tratamento sem id e fotos assinadas") introduziu
  a rota com `:id`.
- **Correção de evidência**: `src/components/triagem/TriagemForm.tsx` citado no doc histórico
  realmente não existe (`find` vazio) — equivalente real é
  `src/features/quality/pages/FormularioTriagem.tsx`; é só desatualização de nome em doc, não lacuna
  funcional.

Lacunas: nenhuma entrada de menu direta para o formulário isolado, só via fluxo lista→item (aceitável
dado o padrão de navegação do app).

## idx 422 — Página de Triagem

**Veredito: implementado** (mudou: melhorou) — mantido

- `src/routes/wmsRoutes.tsx:61-70` — rota `triagem` carrega `Triagem`, que no topo do arquivo
  (linha 10) é `const Triagem = lazy(() => import("@/features/quality/pages/TriagemPage"))`; linhas
  71-80 — nova rota `triagem/:id` carrega `FormularioTriagem` (fluxo lista→formulário fecha).
- `src/features/quality/pages/TriagemPage.tsx:65` — `useTriagens()` (hook real, tabela
  `eventos_triagem`); linha 197 `isLoading`; linhas 207-215 erro com `{error.message}`; linha 646
  estado vazio "Nenhuma triagem encontrada".
- `src/features/quality/pages/TriagemPage.tsx:185,661`,
  `src/features/quality/components/triagem-page/QuickScanner.tsx:37` e `src/pages/Scanner.tsx:89` —
  mesmos destinos `/triagem/${id}` agora existem como rota real.
- Commit `fa53520` (#196) fechou o gap de roteamento.
- **Correção de evidência**: `src/pages/Triagem.tsx` citado como "continua sendo só reexport" **não
  existe mais** no HEAD (`find src/pages -iname "*riagem*"` vazio); em `1412962` ele existia como
  reexport (`import TriagemPage from ...; export default TriagemPage;`), mas foi removido — a rota
  hoje importa `TriagemPage` direto de `@/features/quality/pages/TriagemPage`
  (`src/routes/wmsRoutes.tsx:10`). Divergência de nome de arquivo em doc histórico, sem efeito no
  veredito: a tela está integrada ponta a ponta de qualquer forma.

Lacunas: nenhuma.

## idx 423 — Resultados de triagem Aprovado e Reprovado

**Veredito: parcial** (mudou: melhorou) — mantido

- Rota `/triagem/:id` existe (`src/routes/wmsRoutes.tsx:71-80`) e os links de
  `TriagemPage.tsx:185/661`, `QuickScanner.tsx:37` e `Scanner.tsx:89` resolvem — o formulário que
  grava aprovado/reprovado deixou de ser inalcançável.
- `src/features/quality/pages/FormularioTriagem.tsx:145` —
  `handleSubmit(resultado: "aprovado" | "reprovado")`; linhas 597,610 — botões "Reprovar"/"Aprovar"
  chamando `handleSubmit("reprovado")`/`handleSubmit("aprovado")`; linhas 163-168 — `update` real via
  `updateTriagem.mutateAsync`.
- `supabase/migrations/20251216161833_fa29eba2-ada4-4094-bacd-834357f7de93.sql:69` —
  `eventos_triagem.resultado` ainda é `TEXT, -- 'aprovado', 'reprovado', 'parcial'` (comentário, sem
  `CHECK`/enum) — gap antigo persiste.
- `src/features/quality/pages/FormularioTriagem.tsx:191-200` — ramo `"aprovado"` só faz celebração/toast
  "+50 XP" e `navigate("/triagem")`; `grep -rn "move_stock|liberar_estoque" src/features/quality` —
  vazio. Os `CREATE TRIGGER` que existem sobre `eventos_triagem`/triagem
  (`20251220114813_create_triagens_table.sql`, `20260516141406_...sql`,
  `20251220123220_...sql`, `20251220111527_...sql`) são todos de XP/gamificação
  (`trigger_xp_triagem`, `handle_triagem_completion`, `trigger_atualizar_desafios`,
  `trigger_xp_triagem_completa`) — nenhum liga `resultado` a liberação de estoque.

Lacunas (persistem no HEAD): coluna `eventos_triagem.resultado` ainda sem `CHECK`/enum; resultado
"aprovado" ainda não libera estoque automaticamente, só celebração e navegação.

## idx 426 — Biblioteca @dnd-kit/core (drag and drop)

**Veredito: implementado** (mudou: melhorou) — mantido

- `package.json:74` — `"@dnd-kit/core": "^6.1.0"`.
- `src/pages/Relatorios.tsx:50-56,407-582` — importa `DndContext` de `@dnd-kit/core` e usa dentro do
  componente.
- `src/routes/analyticsRoutes.tsx:7,20-26` — rota `relatorios` carrega `src/pages/Relatorios.tsx`
  (rota real, protegida por `ProtectedRoute allowedRoles={["admin","supervisor"]}`).
- Commit `c3a6f5b` (PR #158, "builder de relatórios drag-and-drop com toggle de widgets") introduziu o
  uso.

Lacunas: nenhuma.

## idx 427 — Biblioteca @dnd-kit/sortable

**Veredito: implementado** (mudou: melhorou) — mantido

- `package.json:75` — `"@dnd-kit/sortable": "^10.0.0"` (versão diverge do `^8.0.0` documentado em
  doc histórico — desalinhamento de documentação, não de funcionalidade).
- `src/pages/Relatorios.tsx:57` — `import { arrayMove, SortableContext, verticalListSortingStrategy }
  from "@dnd-kit/sortable"`; usado em `:133,412,581` dentro da tela `/relatorios` (rota real).
- `src/components/dnd/Sortable.tsx:2` — importa `useSortable`, consumido por
  `Relatorios.tsx:58,414,487,...` (múltiplas instâncias de `<Sortable id="...">`).
- Commit `c3a6f5b` (#158) introduziu o uso real.

Lacunas: versão declarada (`^10.0.0`) ainda diverge da documentada (`^8.0.0`) — só documentação.

## idx 428 — Biblioteca @dnd-kit/utilities

**Veredito: implementado** (mudou: melhorou) — mantido

- `package.json:76` — `"@dnd-kit/utilities": "^3.2.2"`.
- `src/components/dnd/Sortable.tsx:3` — `import { CSS } from "@dnd-kit/utilities"`; usado na linha 15
  (`CSS.Transform.toString(transform)`).
- `src/pages/Relatorios.tsx:58` — importa e usa `Sortable` dentro da tela `/relatorios`, que é
  carregada pela rota real (`src/routes/analyticsRoutes.tsx:20-26`) — deixou de ser código morto sem
  consumidor.
- Commit `c3a6f5b` (#158) deu o primeiro consumidor real ao wrapper `Sortable`.

Lacunas: nenhuma.

---

**Resumo**: 10/10 itens confirmados (nenhum rebaixado, nenhum promovido além do proposto) — 4
implementado, 5 parcial, 1 não implementado. Padrão recorrente nos 4 itens de Correios/transportadora
(405, 407, 411, 414): a tabela `shipments` e a checagem de sessão fecharam lacunas estruturais, mas o
único chamador real (`IntegracaoTransportadoras.tsx`) envia `carrier: "auto"`, que nunca ativa o modo
Correios — na prática o usuário final sempre recebe dados simulados, mesmo com credenciais
configuradas. Nos itens de triagem (417, 422, 423), o commit `fa53520` (#196) fechou o roteamento
`/triagem/:id` que antes deixava o formulário inalcançável; a lacuna que resta é de regra de negócio
(aprovação não libera estoque), não de roteamento.
