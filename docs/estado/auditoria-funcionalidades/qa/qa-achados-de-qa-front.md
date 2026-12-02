# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — front

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 3        | 5          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F205. F205 — Resultado de triagem é texto livre com vocabulário divergente entre telas

- **Fonte:** `docs/qa/03-ACHADOS.md:2141` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum enum criado no banco para resultado de triagem
  - leitores continuam usando vocabulário que o escritor nunca grava
- **Evidência no HEAD:**
  - src/integrations/supabase/types.ts:1418 — eventos_triagem.resultado ainda é `string \| null`, sem enum
  - src/features/quality/pages/FormularioTriagem.tsx:145 — handleSubmit ainda só grava 'aprovado'\|'reprovado'
  - src/features/quality/pages/DashboardTriador.tsx:406 — ainda compara item.resultado === 'rejeitado' (valor nunca gravado)

### F206. F206 — Amostragem ISO 2859-1 calculada e descartada no formulário de triagem

- **Fonte:** `docs/qa/03-ACHADOS.md:2151` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - formulário não envia itensVerificados/defeitosEncontrados ao componente
  - resultado da amostragem não é persistido
  - comparação do critério de rejeição continua invertida frente à norma
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:419-423 — AmostragemAutomatica ainda recebe só tamanhoLote/sku/triagens; onConfirmarAmostra={() => setAmostragemConfirmada(true)} ainda descarta os 3 argumentos (tamanho, método, critérios)
  - src/features/quality/pages/FormularioTriagem.tsx:163-166 — updateTriagem.mutateAsync ainda grava só id/resultado/observacoes/data_fim, nenhum campo de amostragem
  - src/features/quality/components/AmostragemAutomatica.tsx:30-31,39-40 — itensVerificados/defeitosEncontrados continuam com default 0 e não são passados pelo pai

### F207. F207 — Concluir putaway grava evento com tipo inexistente no enum

- **Fonte:** `docs/qa/03-ACHADOS.md:2161` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - tipo_evento 'entrada_estoque' continua inválido para o enum (deveria ser 'armazenamento')
  - insert em rastreamento_historico ainda sem tratamento de erro, os 'as any' continuam silenciando o tipo gerado
- **Evidência no HEAD:**
  - src/hooks/usePutaway.ts:81-110 — AGORA move estoque de fato: upsert em estoque_posicao no destino e remoção/decremento na origem (commit 5bed2cd 'fix(estoque): stock atualizado em putaway + ajuste com seletor de produto (F014/F023/F055) #194'); antes o próprio código admitia 'não move estoque de verdade'
  - src/hooks/usePutaway.ts:113-121 — mas o insert em rastreamento_historico ainda usa tipo_evento: "entrada_estoque" as any (valor que não existe no enum tipo_evento_rastreamento) e os 6 campos continuam com 'as any', sem checagem de erro

### F208. F208 — Conferência de recebimento: escanear é clique sem leitura, sem elo de rastreabilidade

- **Fonte:** `docs/qa/03-ACHADOS.md:2171` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - scan de item/posição continua sem leitura real (sem comparação com código esperado)
  - nenhum evento tipo_evento='conferencia' é criado em rastreamento_historico
  - avarias e volumes não localizados não são gravados
  - AuditoriaEnterpriseViewer continua com afirmação falsa e caminho de arquivo inexistente
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:131-134 — handleScanItem ainda é só setItemScanned(true) + toast, sem leitura real
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:136-148 — handleScanLocation agora busca uma posição livre no banco (query a posicoes_estoque) e grava posicaoDestinoId, mas não compara com nenhum código escaneado — ainda não é leitura/validação física
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:188-203 — NOVO: upsert em estoque_posicao no destino quando posicaoDestinoId existe (comentário 'F026'), mas continua sem insert em rastreamento_historico com tipo_evento='conferencia' (grep tipo_evento no arquivo não retorna nada)

### F209. F209 — Curva ABC classifica por peso e mostra resultado em R$; 2 cópias mortas usando coluna inexistente

- **Fonte:** `docs/qa/03-ACHADOS.md:2181` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - rótulo R$ continua sobre valor calculado a partir de peso_unitario
  - abcService.ts e useABCAnalysis.ts (cópias mortas usando preco_venda, coluna inexistente) não foram removidos
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useCurvaABC.ts:89-92 — valorUnitario ainda = peso_unitario
  - src/components/analytics/abc/ABCProductList.tsx:130 — ainda renderiza `R$ {p.valor_total...}` e :84 oferece 'Por Valor'
  - src/services/abcService.ts:19,34 e src/hooks/useABCAnalysis.ts:19,34 — ainda existem, intactos, consultando preco_venda (coluna inexistente nas migrations)

### F210. F210 — Expedição: contador de entregas nunca escrito e estoque não baixa no despacho

- **Fonte:** `docs/qa/03-ACHADOS.md:2191` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - baixa de estoque no despacho (move_stock com p_tipo_evento 'saida_transporte') continua não implementada
  - divisão sem guarda contra total_entregas = 0 permanece (risco residual menor agora que total_entregas é preenchido na criação)
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:27-45 — NOVA função sincronizarEntregasRealizadas recalcula e grava romaneios.entregas_realizadas a partir de comprovantes_entrega; chamada em registrarEntrega:322 (PR #216 'registra entrega real e reflete o progresso no romaneio')
  - src/features/shipping/services/shippingService.ts:132 — total_entregas: itens.length agora é gravado na criação do romaneio (PR #215 'cria itens da entrega no romaneio e exige itens para confirmar')
  - src/features/shipping/services/shippingService.ts:212-231 — atualizarStatus ainda só grava status/data_saida/data_retorno; nenhuma chamada a move_stock ou toque em estoque_posicao/lotes no despacho (grep move_stock em src/features/shipping/ → vazio)

### F211. F211 — FEFO implementado em hooks mas não plugado no picking

- **Fonte:** `docs/qa/03-ACHADOS.md:2201` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - criação da tarefa de separação não escolhe lote via useFEFO nem grava lote_id
  - fila de picking continua ordenada só por prioridade, sem considerar validade/lote
- **Evidência no HEAD:**
  - src/features/picking/services/pickingService.ts:7-17 — getTasks() continua `.eq("tipo","separacao").order("prioridade",{ascending:false})`, sem join em lotes/data_validade
  - `grep -rn 'useFEFO\|useFIFO\|useLIFO' src/ \| grep -v hooks/useFEFO...` → nenhuma linha fora da própria declaração: zero consumidores dos 3 hooks
  - src/features/picking/services/pickingService.ts:35 — `updateTaskStatus(taskId, status: string, ...)` ainda com `status` tipado como `string`, não como enum `status_tarefa`

### F351. F351 — Onda de separação é máquina de estado de uma via

- **Fonte:** `docs/qa/03-ACHADOS.md:3655` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - NovoOndaDialog não seleciona tarefas do escopo nem grava onda_id
  - Nem pickingService nem a RPC concluir_tarefa_picking recalculam tarefas_concluidas ou fecham a onda
  - Ação de cancelar onda inexistente
- **Evidência no HEAD:**
  - grep -rn "onda_id" src/ \| grep -v types.ts → nenhum resultado (onda_id continua nunca escrito em tarefas)
  - src/components/ondas/NovoOndaDialog.tsx:1-76 — dialog de criação não lista/seleciona tarefas; insert ainda grava total_tarefas/tarefas_concluidas: 0 (linha 76)
  - src/pages/Ondas.tsx:135 — única transição de status continua `.update({ status: "em_andamento", ... })`, nada escreve 'concluida'/'cancelada'
