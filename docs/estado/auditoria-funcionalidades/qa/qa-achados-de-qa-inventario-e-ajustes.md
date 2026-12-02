# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — Inventario e ajustes

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 6                  | 1        | 14         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F015. F015 — Aprovação de ajuste sobrescreve o saldo do lote e não estorna no estorno

- **Fonte:** `docs/qa/03-ACHADOS.md:154` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar o UPDATE absoluto por quantidade_atual = quantidade_atual + NEW.diferenca
  - Tratar a transição aprovado→rejeitado/pendente com delta invertido
- **Evidência no HEAD:**
  - supabase/migrations/20260512184350_...sql:62-68 — função original ainda grava `quantidade_atual = NEW.quantidade_nova` (valor absoluto, não delta)
  - supabase/migrations/20260712221346_18c4c09b-...sql:3-37 — redefinição posterior da mesma função (CREATE OR REPLACE) só corrige o nome da tabela de auditoria (audit_logs→audit_log); linhas 10-16 mantêm o mesmo UPDATE absoluto e o mesmo guard `IF (OLD.status='pendente' AND NEW.status='aprovado')`, sem caminho de reversão para aprovado→rejeitado/pendente
  - grep -rln aplicar_ajuste_estoque em migrations: nenhuma outra redefinição altera essa lógica (as demais só fazem REVOKE/SET search_path)

### F017. F017 — Contagem com várias linhas por posição duplica registros

- **Fonte:** `docs/qa/03-ACHADOS.md:172` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Passar produto_id/lote_id e usar os 4 filtros da chave única (ciclo_id, posicao_id, produto_id, lote_id) com .maybeSingle(), tratando o erro retornado
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/index.ts:187-192 — registrarContagem ainda busca só com `.eq(ciclo_id).eq(posicao_id).single()`, sem produto_id/lote_id, e desestrutura apenas `{ data: contagem }` (erro do .single() descartado)
  - assinatura da função (linhas 180-185) continua sem parâmetros produto_id/lote_id
  - git log --oneline -- src/hooks/useInventarioCiclico/index.ts: único commit depois da base é 1a01222 (#354), que só altera a aba de configuração/tolerância, não registrarContagem

### F018. F018 — Operador recebe 'Contagem registrada' mesmo quando a RLS bloqueou a gravação

- **Fonte:** `docs/qa/03-ACHADOS.md:181` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Usar .update(...).eq('id', ...).select('id') e tratar array vazio como erro de permissão
  - Policy com WITH CHECK explícito permitindo o operador assumir linha pendente (contado_por IS NULL)
  - Também não existe nenhuma policy FOR INSERT para operador em inventario_contagens (só a FOR ALL de admin/supervisor e a FOR UPDATE do operador) — o caminho de insert (linha 216) também pode ser bloqueado por RLS (42501) e cair no mesmo catch silencioso sem distinguir erro de permissão de outros erros
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/index.ts:202-214 — update continua sem `.select()` nem checagem de linhas afetadas
  - src/hooks/useInventarioCiclico/index.ts:235-238 — toast de sucesso ('Contagem registrada') é disparado incondicionalmente após o try, sem checar se 0 linhas foram afetadas
  - Nenhuma migration posterior a 20260317222353 altera a policy 'Operators can insert and update own counts' (grep não retorna arquivo mais novo tocando essa policy)

### F019. F019 — Posição sem linha prévia é sempre contada como 'sem divergência'

- **Fonte:** `docs/qa/03-ACHADOS.md:190` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Buscar o saldo em estoque_posicao antes do insert e derivar status/recontagem_necessaria pela comparação com quantidadeContada, como já é feito no caminho de update (linhas 194-200)
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/index.ts:216-231 — caminho de insert ainda fixa `quantidade_sistema: 0`, `status: "concluido"` e `recontagem_necessaria: false`, sem consultar estoque_posicao
  - src/hooks/useInventarioCiclico/utils.ts:56-59 — cálculo de acurácia (updateCicloProgress) continua contando divergentes só por `recontagem_necessaria`, que nunca fica true nesse caminho

### F020. F020 — Ajuste negativo e estoque negativo passam sem validação em qualquer camada

- **Fonte:** `docs/qa/03-ACHADOS.md:199` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Schema Zod recusando quantidade_nova < 0 / não inteira
  - CHECK (quantidade_nova >= 0 AND quantidade_anterior >= 0) em nova migration
- **Evidência no HEAD:**
  - src/pages/AjustesEstoque.tsx:296-304 — Input type=number para quantidade_nova sem atributo `min` e sem Zod; onChange só faz parseInt
  - src/hooks/useAdjustments.ts — nenhuma importação/uso de `z` (zod) no arquivo inteiro
  - grep -rn "ajustes_estoque" supabase/migrations/*.sql por CHECK/constraint não retorna nenhuma linha — tabela (20260512184350_...sql:7-8) continua só INTEGER sem CHECK

### F107. F107 — Progresso e acuracidade do ciclo recalculados sem atomicidade

- **Fonte:** `docs/qa/03-ACHADOS.md:1079` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - agregação de progresso/acuracidade continua no cliente, sem RPC SECURITY DEFINER nem trigger no banco
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/utils.ts:47-69 — updateCicloProgress ainda faz SELECT de todas as contagens (sem .limit) seguido de UPDATE em dois round-trips do cliente, sem RPC/transação
  - Nenhum commit no log menciona F107; a RPC move_stock com FOR UPDATE continua isolada do módulo de inventário cíclico

### F108. F108 — KPI de acuracidade mostra número errado porque NULL foi convertido em undefined

- **Fonte:** `docs/qa/03-ACHADOS.md:1088` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar `data.acuracidade \|\| undefined` por `data.acuracidade ?? undefined` em src/hooks/useInventarioCiclico/utils.ts:16
  - Trocar `!== null` por `!== undefined` em src/pages/InventarioCiclico.tsx:66 e src/components/inventario/CicloCard.tsx:107
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/utils.ts:16 — ainda `acuracidade: data.acuracidade \|\| undefined`
  - src/pages/InventarioCiclico.tsx:66 — ainda `ciclos.filter((c) => c.acuracidade !== null)`, que é sempre verdadeiro pois o valor é undefined, não null
  - src/components/inventario/CicloCard.tsx:107 — ainda `ciclo.acuracidade !== null`, mesmo problema

### F109. F109 — Pausar ciclo grava 'agendado' e a UI tem status que o enum não aceita

- **Fonte:** `docs/qa/03-ACHADOS.md:1097` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Enum status_ciclo_inventario continua sem 'pausado'
  - iniciarCiclo/pausarCiclo/finalizarCiclo não chamam canTransition antes do update
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/index.ts:129-134 — pausarCiclo ainda faz `update({ status: 'agendado' as const })`
  - src/lib/state-machines.ts — canTransition só é chamado dentro do próprio arquivo (linha 133); grep em todo src/ não acha nenhum caller em useInventarioCiclico/index.ts (iniciarCiclo/pausarCiclo/finalizarCiclo não chamam canTransition)

### F110. F110 — Ações de ciclo não atualizam a lista: estado da tela divergente do banco

- **Fonte:** `docs/qa/03-ACHADOS.md:1106` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Chamar `await fetchCiclos()` (ou usar o `refetch` já exposto pelo hook) ao fim de iniciarCiclo/pausarCiclo/finalizarCiclo, ou migrar para useQuery/useMutation com invalidateQueries
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/index.ts:110-178 — iniciarCiclo, pausarCiclo e finalizarCiclo seguem fazendo update + toast e retornando true/false, sem chamar fetchCiclos nem alterar estado local
  - src/pages/InventarioCiclico.tsx:24,74-82 — handleIniciarCiclo/handlePausarCiclo chamam iniciarCiclo/pausarCiclo e só disparam toast extra; nenhuma chamada a fetchCiclos/refetch após sucesso

### F112. F112 - Segunda tela de inventário (/inventory) sem guarda de papel e com acurácia calculada errada

- **Fonte:** `docs/qa/03-ACHADOS.md:1124` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Rota /inventory sem ProtectedRoute
  - useInventoryCount descarta linhas repetidas do mesmo SKU em vez de somá-las
  - Botão 'Nova Contagem' sem handler
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:350-358 — rota 'inventory' continua sem ProtectedRoute, enquanto 'inventario' (linha 176) exige admin/supervisor
  - src/hooks/useInventoryCount.ts:22-30 — dedup por SKU ainda guarda só a primeira linha (`if (seen.has(sku)) return;`) e a acurácia (linhas 42-46) continua calculada só sobre esse subconjunto
  - src/pages/inventory/InventoryPage.tsx:40-46 — botão 'Nova Contagem' continua sem onClick

### F113. F113 - Recontagem não existe: colunas de segunda contagem nunca são escritas

- **Fonte:** `docs/qa/03-ACHADOS.md:1133` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma função grava quantidade_recontada, recontado_por ou data_recontagem
  - Não há fluxo de recontagem na UI
- **Evidência no HEAD:**
  - grep por quantidade_recontada/recontado_por/data_recontagem fora de types.ts: só aparecem em src/hooks/useInventarioCiclico/utils.ts:34,38,41 (leitura/mapeamento), nenhuma escrita
  - src/hooks/useInventarioCiclico/index.ts:180-226 — registrarContagem continua sendo a única escrita de contagem, sempre tratando como primeira contagem (update/insert em quantidade_contada); não existe registrarRecontagem

### F114. F114 - Trilha de aprovação sobrescrita e falha de aprovação muda na tela

- **Fonte:** `docs/qa/03-ACHADOS.md:1142` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Update de aprovação sem guarda de status esperado
  - Sem onError/toast quando a atualização falha
- **Evidência no HEAD:**
  - src/hooks/useAdjustments.ts:84-100 — updateStatus continua fazendo `.update({...}).eq('id', id)` sem `.eq('status','pendente')`
  - src/hooks/useAdjustments.ts:80-103 — mutation updateStatus continua sem onError, diferente de createAdjustment que tem onError nas linhas 74-80

### F115. F115 - Operador abre /ajustes, cria pedido e nunca vê o resultado

- **Fonte:** `docs/qa/03-ACHADOS.md:1151` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem policy de SELECT para o próprio solicitante ver seus pedidos de ajuste
  - Rota sem ProtectedRoute para diferenciar 'sem permissão' de 'nenhum ajuste'
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:266-274 — rota 'ajustes' continua sem ProtectedRoute
  - supabase/migrations/20260512184350_7521ec5d-dede-4abe-af59-a1a559379106.sql:23-32 — policy de SELECT em ajustes_estoque continua restrita a admin/supervisor via user_roles, sem policy adicional 'operador_id = auth.uid()'
  - grep por 'operador_id = auth.uid' em migrations relacionadas a ajuste: nenhum resultado

### F117. F117 - Jornada de inventário/ajustes inteira sem teste automatizado

- **Fonte:** `docs/qa/03-ACHADOS.md:1169` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - useInventarioCiclico (hook de ciclos/contagens) continua sem teste
  - InventarioCiclico.tsx (página) continua sem teste
  - useAdjustments.ts não tem teste unitário próprio
- **Evidência no HEAD:**
  - src/pages/**tests**/AjustesEstoqueLote.test.tsx (93 linhas) — agora existe teste da página AjustesEstoque (mocka useAdjustments)
  - src/components/inventario/**tests**/InventarioConfigTab.test.tsx (121 linhas) — teste da aba de configurações
  - src/features/picking/services/pickingService.test.ts — teste do serviço de picking (RPCs iniciar/concluir tarefa)

### F281. F281 — Data agendada do ciclo pode nascer um dia a frente

- **Fonte:** `docs/qa/03-ACHADOS.md:2900` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma conversão para data local antes do insert; bug de deslocamento de um dia persiste integralmente
- **Evidência no HEAD:**
  - src/components/inventario/NovoCicloDialog.tsx:72 — ainda envia `data_agendada: newCiclo.data_agendada.toISOString()` para a coluna DATE
  - src/components/inventario/CicloCard.tsx:85 — exibe `format(new Date(ciclo.data_agendada), "dd/MM/yyyy")`, consistente com o deslocamento de fuso descrito
