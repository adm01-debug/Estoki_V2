# Auditoria (advogado da implementação) — idx 679-689 — HEAD 37217c6

Reverificação estática no checkout atual (`/home/user/Estoki_V2`, HEAD `37217c6`, 2026-11-28) dos 10 itens
abaixo, julgados `parcial`/`não implementado` por análise anterior. Tentativa deliberada de refutar cada
veredito (nomes alternativos, `features/` vs `pages/`, hooks, `_shared/`, migrations recentes,
`cron.schedule`, `invoke<T>(` multi-linha) — nenhum achou perna de implementação que derrubasse o
veredito proposto. Todos os 10 mantidos. Nenhum dos arquivos citados mudou entre `37217c6` e `origin/main`
(`git diff --name-only 37217c6 origin/main -- <arquivos>` vazio), então a evidência vale também na ponta
atual de `main`.

## idx 679 — F290 — Zod aceita decimal e min>max contra colunas INTEGER → `nao_implementado`

- `src/components/produtos/produtoSchema.ts:8-10` — `estoque_minimo`/`estoque_maximo`/`ponto_pedido`
  continuam `z.number().min(0)`, sem `.int()`.
- `src/components/produtos/produtoSchema.ts:4` — `sku: z.string().min(1).max(50)`, sem `.trim()`.
- Nenhum `.refine()` cruzado `estoque_maximo >= estoque_minimo` no arquivo.
- `supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:66-68` — colunas
  `estoque_minimo`/`estoque_maximo`/`ponto_pedido` continuam `INTEGER` no banco.

**Mantido**: `nao_implementado`.

## idx 680 — F291 — NF-e por peso aborta a importação e o lote nasce 100% conferido → `nao_implementado`

- `src/features/receiving/components/ImportarNFDialog.tsx:124-125` — agora grava **dois** campos,
  `quantidade: Math.round(produto.quantidade)` e `quantidade_pedida: Math.round(produto.quantidade)`
  (coluna `quantidade_pedida` existe — `supabase/migrations/20251220131737_519dad07-...sql:7` —, mas os
  dois campos recebem o **mesmo** valor arredondado; não corrige o item fracionado).
- `src/features/receiving/components/ImportarNFDialog.tsx:128` — `status: "recebido"` continua fixo já na
  importação.
- `src/features/receiving/hooks/useRecebimentos.ts:50-51` — `if ((novo.quantidade ||
  novo.quantidade_inicial) <= 0) throw new Error(...)` continua abortando o laço quando `Math.round`
  zera uma quantidade fracionada (`qCom < 0.5`).
- `src/features/receiving/hooks/useRecebimentos.ts:55-56` — `quantidade_atual = novo.quantidade`, ou
  seja, mesmo com a coluna `quantidade_pedida` existindo, o lote nasce com `quantidade_atual ==
  quantidade_pedida` (100% conferido) a partir da importação de NF-e.

**Mantido**: `nao_implementado` (defeito original continua: item fracionado ainda aborta o laço e o lote
ainda nasce 100% conferido; a coluna `quantidade_pedida` existe mas a importação não a usa para separar
pedido de conferido).

## idx 681 — F292 — Lista de recebimento sem limite/paginação e realtime nunca habilitado → `nao_implementado`

- `src/services/receivingService.ts:10-13` — `select("*, produto:produtos(nome, sku)")` em `lotes`
  continua sem `.limit()`/`.range()`.
- `src/features/receiving/hooks/useRecebimentos.ts:12-13` — `if (!options?.enableRealtime) return`.
- 5 chamadores de `useRecebimentos(...)` no repo (`DashboardPage.tsx:42`, `ImportarNFDialog.tsx:40`,
  `NovoRecebimentoDialog.tsx:46`, `ConferenciaRecebimento.tsx:39`, `RecebimentoPage.tsx:78`) — nenhum
  passa `{ enableRealtime: true }`.
- `grep -rn "supabase_realtime" supabase/migrations/*.sql` → nenhuma linha envolvendo `lotes` (nenhum
  `ALTER PUBLICATION ... ADD TABLE public.lotes` em nenhuma migration).
- `src/features/receiving/pages/ConferenciaRecebimento.tsx:122` —
  `recebimentos.find((r) => r.id === id)` continua buscando por `.find()` na lista completa em memória.

**Mantido**: `nao_implementado`.

## idx 682 — F293 — Duas migrations criam a mesma tabela/enums de trocas_devolucoes → `nao_implementado`

- `supabase/migrations/20251220120926_create_trocas_devolucoes.sql:3,4,13` — `CREATE TYPE
  public.tipo_registro_td` / `status_registro_td` / `motivo_td`.
- `supabase/migrations/20251220131534_db6fc727-11ce-4564-950a-f265c5c097e0.sql:2,4,7` — repete os mesmos
  três `CREATE TYPE` (sem `IF NOT EXISTS`, que o Postgres não aceita para `CREATE TYPE`).
- `grep -rln "tipo_registro_td\|status_registro_td\|motivo_td" supabase/migrations/*.sql` → só esses 2
  arquivos em todo o diretório (163 migrations); nenhuma migration posterior remove/normaliza a
  duplicata (migration é append-only neste repo, confirmado em `AGENTS.md`).

**Mantido**: `nao_implementado`.

## idx 683 — F294 — Erro cru na tela e sem botão de retry em Trocas e Devoluções → `nao_implementado`

- `src/hooks/useTrocasDevolucoes.ts:81` — `setError(err instanceof Error ? err.message : String(err))`
  (mensagem técnica crua, sem mapeamento de código).
- `src/pages/TrocasDevolucoes.tsx:276-282` — bloco `error ? (...)` imprime `{error}` direto, sem botão de
  retry (sem `onClick`/`<Button>` chamando `refetch`).
- `src/hooks/useTrocasDevolucoes.ts:268` — `refetch: fetchRegistros` é exportado pelo hook.
- `grep -n "refetch" src/pages/TrocasDevolucoes.tsx` → nenhuma ocorrência (continua não consumido pela
  tela).

**Mantido**: `nao_implementado`.

## idx 684 — F295 — Exportação CSV sem defesa contra fórmula e limitada à aba ativa → `nao_implementado`

- `src/pages/TrocasDevolucoes.tsx:107` — `const rows = filteredRegistros.map(...)` (fonte continua a
  lista filtrada/aba ativa, não a base completa de registros).
- `src/pages/TrocasDevolucoes.tsx:94,108` — `headers[0] = "ID"`, mas `rows` mapeia `r.pedido` na mesma
  posição (cabeçalho e dado continuam desalinhados).
- `src/pages/TrocasDevolucoes.tsx:119-123` — `csvContent` só duplica aspas internas
  (`.replace(/"/g, '""')`); nenhum prefixo defensivo (`'`) para células iniciadas por `= + - @`.

**Mantido**: `nao_implementado`.

## idx 685 — F296 — Jornada de Trocas e Devoluções sem teste, sem Zod e sem i18n → `nao_implementado`

- `find . -iname "*troca*" -not -path "*/node_modules/*"` filtrado por `test|spec` → nenhum arquivo.
- `grep -n "useTranslation|t(\"|i18next" src/hooks/useTrocasDevolucoes.ts src/pages/TrocasDevolucoes.tsx
  src/components/trocas/*.tsx` → só falsos positivos (`doc.text(...)` do jsPDF, `link.download`);
  nenhuma chamada real a i18next.
- `src/hooks/useTrocasDevolucoes.ts:142` — `const updates: Record<string, any> = { status }`.
- `src/components/trocas/TrocaRegistroItem.tsx:47` — `registro: any`.

**Mantido**: `nao_implementado`.

## idx 687 — F298 — Rótulos das fases da triagem desalinhados do conteúdo exibido → `nao_implementado`

- `src/features/quality/pages/FormularioTriagem.tsx:222-228` — `steps` continua `["Checklist Técnico",
  "Volumes e Lacre", "Documentação", "Rastreabilidade", "Resultado"]`.
- `:339-351` (`activeStep===0`) renderiza "Fase 1: Conferência de Volumes" — rótulo correspondente em
  `steps[0]` é "Checklist Técnico" (desalinhado).
- `:400-411` (`activeStep===1`) renderiza "Fase 2: Amostragem Estatística" — `steps[1]` é "Volumes e
  Lacre" (desalinhado).
- `:431-439` (`activeStep===2`) renderiza `<ChecklistCard>` — `steps[2]` é "Documentação" (desalinhado;
  o conteúdo é o checklist, não documentação).
- `:454-466` (`activeStep===3`) renderiza "Fase 4: Evidências Fotográficas" — `steps[3]` é
  "Rastreabilidade" (desalinhado).
- `:627` — mensagem de bloqueio usa `steps[activeStep].label`, citando o rótulo errado em qualquer uma
  das quatro fases acima.

**Mantido**: `nao_implementado`.

## idx 688 — F299 — getStatus classifica resultado desconhecido como "aprovado" → `nao_implementado`

- `src/features/quality/components/formulario/triagemHelpers.ts:35-39` — `getStatus` checa
  `"aprovado"`/`"reprovado"`/`"ressalva"` e o `return` final (linha 39, fallback) é `"aprovado"`.
- `src/features/quality/pages/TriagemPage.tsx:156` — `retidosConserto` filtra
  `resultado === "ressalva" || resultado === "triagem_conferencia"` (fora do switch de `getStatus`).
- `src/features/quality/pages/TriagemPage.tsx:160` — `divergenciasVolume` filtra
  `resultado === "divergente"` (também fora do switch).
- `src/features/quality/pages/TriagemPage.tsx:162` — `performance = (aprovados / (items.length || 1)) *
  100` usa a contagem de `aprovados`, que herda o fallback otimista de `getStatus` para qualquer
  resultado não mapeado.

**Mantido**: `nao_implementado`.

## idx 689 — F300 — Amostragem ISO 2859-1 aceita lote 0/1/negativo e amostra > lote → `nao_implementado`

- `src/features/quality/components/amostragemUtils.ts:45` — `getFaixaLote`: `if (tamanhoLote <= 8)
  return "2-8"` sem piso de validade (lote 0, 1 ou negativo cai na mesma faixa "2-8").
- `:62-66` — `calcularAmostraRaizQuadrada` não trata `tamanhoLote` negativo/zero
  (`Math.sqrt` de negativo é `NaN`, propagado por `Math.min`/`Math.max`).
- `:78-86` — `getCriteriosAceite` não valida o domínio de `tamanhoAmostra` antes do
  `reduce` que busca o tamanho mais próximo.
- `src/features/quality/components/AmostragemAutomatica.tsx:124` —
  `percentualAmostra = ((tamanhoAmostraSelecionado / tamanhoLote) * 100).toFixed(1)` sem guarda contra
  `tamanhoLote <= 0` (produz `Infinity`/`NaN`).
- Nenhuma das 4 funções usa `Math.min(amostra, tamanhoLote)` nem valida inteiro/positivo antes de
  calcular.

**Mantido**: `nao_implementado`.

---

Resumo: 10/10 mantidos (todos `nao_implementado`); nenhum promovido a `implementado` ou `parcial`.
