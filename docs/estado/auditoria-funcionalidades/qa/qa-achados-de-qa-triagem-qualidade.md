# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — Triagem/qualidade

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 2                  | 1        | 13         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F034. F034 — RLS não deixa o operador concluir a triagem (UPDATE restrito a admin/supervisor)

- **Fonte:** `docs/qa/03-ACHADOS.md:325` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta CREATE POLICY ... FOR UPDATE USING (operador_id = auth.uid() AND data_fim IS NULL) em nova migration
- **Evidência no HEAD:**
  - supabase/migrations/20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:42-48 — ainda só 'Admins and supervisors can manage triage events' (FOR ALL) + 'Operators can insert own triage events' (FOR INSERT); nenhum FOR UPDATE para operador
  - supabase/migrations/20260516141406_c4b86d53-6670-4edd-87b9-8b6f9750c1fe.sql:33-36 — única policy adicional depois é FOR DELETE para admin/supervisor
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql — só adiciona tenant_id a eventos_triagem, não toca policy de UPDATE

### F035. F035 — Fotos gravadas com URL pública em bucket privado

- **Fonte:** `docs/qa/03-ACHADOS.md:334` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - URL assinada com TTL de 7 dias é o que fica persistido em eventos_triagem.fotos, não o path — após expirar, a foto fica inacessível (mesma classe de bug do achado original, só com prazo maior)
- **Evidência no HEAD:**
  - src/hooks/useTriagemFotos.ts:63-67 — comentário 'Bucket é privado: gera URL assinada em vez de pública (F035)', usa `createSignedUrl(data.path, 60*60*24*7,...)` no upload, corrigindo o link morto imediato
  - commit fa53520 (PR #196) é o mesmo que fechou F032/F033/F035
  - src/hooks/useTriagemFotos.ts:129-141 (salvarFotosTriagem) grava em eventos_triagem.fotos as URLs (`getFotosUrls()` retorna `f.url`, a URL assinada), não o `path` puro, ao contrário do que a correção sugerida pedia ('persistir apenas o path, nunca a URL assinada que expira')

### F149. F149 — Resultado parcial da triagem (quantidades, volumes, checklist, defeito, tempo) nunca é persistido

- **Fonte:** `docs/qa/03-ACHADOS.md:1457` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta migration adicionando colunas (quantidade_aprovada, quantidade_reprovada, quantidade_conserto, tempo_segundos, checklist jsonb, amostra) a eventos_triagem ou tabela filha
  - Falta incluir esses campos no payload de updateTriagem.mutateAsync e expor resultado 'parcial' na UI, se essa for a decisão de negócio
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:163-168 — handleSubmit grava só `{ id, resultado, observacoes, data_fim }` via updateTriagem.mutateAsync, mesmo com quantidadeAprovada/quantidadeReprovada/quantidadeConserto/volumes/checklist/defectCategory todos em estado React
  - src/integrations/supabase/types.ts:1407-1432 — Row de eventos_triagem tem apenas created_at, data_fim, data_inicio, fotos, id, lote_id, observacoes, operador_id, produto_id, resultado, tenant_id — nenhuma coluna para quantidade_aprovada/reprovada/conserto, checklist, amostra ou tempo
  - src/features/quality/pages/FormularioTriagem.tsx:155-156 — `pararTimer()` é chamado mas o retorno (segundos) é descartado, não gravado em nenhum campo

### F150. F150 — Triagem já concluída pode ser concluída de novo, reescrevendo laudo e horário

- **Fonte:** `docs/qa/03-ACHADOS.md:1466` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta bloquear submit no cliente quando triagem.data_fim já existe (modo somente leitura/aviso)
  - Falta condicionar o UPDATE a `data_fim IS NULL` na policy, ou criar evento novo para reabertura de laudo já fechado
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:89-122 — carregarTriagem carrega por id sem checar data_fim, e `iniciarTimer()` (linha 111) é chamado mesmo se a triagem já estiver fechada
  - src/features/quality/pages/FormularioTriagem.tsx:145-168 — handleSubmit não tem guarda de idempotência; grava `data_fim: new Date().toISOString()` de novo mesmo se já havia data_fim
  - supabase/migrations/20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:42-49 — policy 'Admins and supervisors can manage triage events' é FOR ALL sem filtrar por `data_fim IS NULL`

### F151. F151 - Upload de foto que falha não impede a conclusão da triagem

- **Fonte:** `docs/qa/03-ACHADOS.md:1475` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta checar o retorno de salvarFotosTriagem (ou fazer throw) e abortar/avisar antes de updateTriagem.mutateAsync quando falhar
  - Falta tornar fotos+resultado uma escrita atômica (ex.: RPC única) em vez de duas chamadas separadas
- **Evidência no HEAD:**
  - src/hooks/useTriagemFotos.ts:137-156 — salvarFotosTriagem captura erro, mostra toast e retorna false (sem throw)
  - src/features/quality/pages/FormularioTriagem.tsx:160 — `await salvarFotosTriagem(id);` ignora o retorno booleano e segue para updateTriagem.mutateAsync em :162

### F152. F152 - Cronômetro de triagem subconta tempo em segundo plano e não é gravado

- **Fonte:** `docs/qa/03-ACHADOS.md:1484` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta calcular elapsedSeconds a partir de `Date.now() - startTime.getTime()` em vez de contador por tique
  - Falta persistir o tempo decorrido (retorno de pararTimer()) no update de conclusão da triagem
- **Evidência no HEAD:**
  - src/hooks/useTriagemTimer.ts:79-83 — setInterval(() => setElapsedSeconds(prev => prev + 1), 1000), contagem por tique
  - src/hooks/useTriagemTimer.ts:25 — `startTime` existe mas não é usado em nenhum cálculo de decorrido
  - src/features/quality/pages/FormularioTriagem.tsx:156 — `pararTimer();` (alias de stop()) descarta o valor retornado

### F298. F298 — Rótulos das fases da triagem desalinhados do conteúdo exibido

- **Fonte:** `docs/qa/03-ACHADOS.md:3053` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Array steps continua com ordem/rótulos antigos
  - Mensagem de bloqueio em steps[activeStep].label cita a fase errada
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:222-228 — steps = [Checklist Técnico, Volumes e Lacre, Documentação, Rastreabilidade, Resultado]
  - src/features/quality/pages/FormularioTriagem.tsx:339-351 — activeStep===0 renderiza 'Fase 1: Conferência de Volumes'
  - src/features/quality/pages/FormularioTriagem.tsx:400-411 — activeStep===1 renderiza 'Fase 2: Amostragem Estatística'

### F299. F299 — getStatus classifica resultado desconhecido como 'aprovado'

- **Fonte:** `docs/qa/03-ACHADOS.md:3062` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum estado 'indefinido' criado; resultados fora do switch continuam contados como aprovado
  - Indicador de performance ainda superestima aprovação
- **Evidência no HEAD:**
  - src/features/quality/components/formulario/triagemHelpers.ts:35-39 — checa 'aprovado'/'reprovado'/'ressalva' e o fallback da linha 39 é return "aprovado"
  - src/features/quality/pages/TriagemPage.tsx:156 — retidosConserto filtra resultado === 'triagem_conferencia'
  - src/features/quality/pages/TriagemPage.tsx:160 — divergenciasVolume filtra resultado === 'divergente'

### F300. F300 — Amostragem ISO 2859-1 aceita lote 0/1/negativo e devolve amostra maior que o lote

- **Fonte:** `docs/qa/03-ACHADOS.md:3071` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma validação de tamanhoLote (inteiro >= 2) antes dos cálculos
  - Amostra não é limitada a Math.min(amostra, tamanhoLote)
  - Caso lote < 2 sem rótulo 'inspeção 100%'
- **Evidência no HEAD:**
  - src/features/quality/components/amostragemUtils.ts:45 — getFaixaLote: if (tamanhoLote <= 8) return "2-8" (sem piso de validade)
  - src/features/quality/components/amostragemUtils.ts:61-66 — calcularAmostraRaizQuadrada não trata tamanhoLote negativo/zero (Math.sqrt de negativo gera NaN, que se propaga por Math.min/Math.max)
  - src/features/quality/components/amostragemUtils.ts:78-86 — getCriteriosAceite não valida o domínio de tamanhoAmostra antes de buscar o mais próximo

### F301. F301 — Dashboard do triador conta o dia em UTC e só se atualiza em INSERT

- **Fonte:** `docs/qa/03-ACHADOS.md:3080` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Cálculo do início do dia em fuso local (ou date_trunc no banco) continua pendente
  - Trocar event: "INSERT" por "*" no canal realtime continua pendente
- **Evidência no HEAD:**
  - src/features/quality/pages/DashboardTriador.tsx:106 — `const hojeStr = new Date().toISOString().split("T")[0];` (ainda UTC, sem ajuste de fuso)
  - src/features/quality/pages/DashboardTriador.tsx:112 — `.gte("data_fim", hojeStr)` usa a mesma data UTC
  - src/features/quality/pages/DashboardTriador.tsx:122 — `event: "INSERT"` no canal `postgres_changes`, UPDATE de conclusão (qualityService.ts) não dispara refetch

### F302. F302 — Histórico de defeitos e Fast-Track são código morto: a coluna produto_sku não existe

- **Fonte:** `docs/qa/03-ACHADOS.md:3089` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar triagem.produto_sku/produto_nome por triagem.lotes?.produtos?.sku/.nome nos pontos citados continua pendente
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:421 — `sku={triagem?.produto_sku}` ainda lê campo inexistente
  - src/features/quality/pages/FormularioTriagem.tsx:441-447 — gate `triagem?.produto_sku &&` continua, DefeitoHistorico nunca recebe sku
  - src/services/qualityService.ts:5-20 — `getAll()` ainda traz `lotes.produtos.sku/nome` (aninhado), nunca `produto_sku`/`produto_nome` na raiz

### F303. F303 — Nova Triagem nasce sem lote e sem produto, e a quantidade cai num default de 100

- **Fonte:** `docs/qa/03-ACHADOS.md:3098` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma tela de seleção/leitura de lote antes de criar a triagem; lote_id/produto_id continuam fora do insert
- **Evidência no HEAD:**
  - src/features/quality/pages/TriagemPage.tsx:181-184 — `handleIniciarTriagem` chama `createTriagem.mutateAsync({ operador_id: user?.id })`, ainda sem lote_id/produto_id
  - src/services/qualityService.ts:27-39 — `create()` insere só `{...triagem, data_inicio}`, sem exigir lote
  - src/features/quality/pages/FormularioTriagem.tsx:86-87 — `quantidadeTotal = (triagem)?.lotes?.quantidade_inicial \|\| (triagem)?.quantidade_total \|\| 100` — default 100 continua

### F304. F304 — Fotos são sobrescritas, não acrescentadas, e as duas escritas não são atômicas

- **Fonte:** `docs/qa/03-ACHADOS.md:3107` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Carregar fotos existentes da linha ao montar e gravar a união dos paths continua pendente
- **Evidência no HEAD:**
  - src/hooks/useTriagemFotos.ts:19 — `const [fotos, setFotos] = useState<FotoTriagem[]>([])` ainda começa vazio a cada montagem
  - src/hooks/useTriagemFotos.ts:143-146 — `salvarFotosTriagem` faz `.update({ fotos: urls })` substituindo o array inteiro, sem ler `eventos_triagem.fotos` existente antes

### F305. F305 — Telas de triagem sem ProtectedRoute: qualquer usuário logado entra

- **Fonte:** `docs/qa/03-ACHADOS.md:3116` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Envolver as quatro rotas (triagem, triagem/:id, triador, formulario-triagem) em <ProtectedRoute allowedRoles={[...]}> continua pendente
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:61-78 — rotas `triagem` e `triagem/:id` só com `RouteErrorBoundary`+`Suspense`, sem `<ProtectedRoute>`
  - src/routes/wmsRoutes.tsx:308-325 — rotas `triador` e `formulario-triagem` igualmente sem `<ProtectedRoute>`
  - Comparação: outras rotas do mesmo arquivo (ex. linhas 168,180,192,204,248) usam `<ProtectedRoute allowedRoles={[...]}>`, confirmando que o padrão existe mas não foi aplicado ao módulo de qualidade
