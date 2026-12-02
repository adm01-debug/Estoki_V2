# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — banco vs front

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 1          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F036. F036 — Migration de triagens nunca aplicada: eventos_triagem sem status nem quantidades

- **Fonte:** `docs/qa/03-ACHADOS.md:343` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Migration append-only acrescentando colunas a eventos_triagem (ou criando entidade nova) continua ausente
- **Evidência no HEAD:**
  - src/integrations/supabase/types.ts:1407-1420 — eventos_triagem continua com as mesmas 10 colunas do achado (created_at, data_fim, data_inicio, fotos, id, lote_id, observacoes, operador_id, produto_id, resultado) + tenant_id novo; nenhuma de quantidade_aprovada/reprovada, status ou checklist
  - grep '^ triagens:' e '^ recebimentos:' em types.ts — nenhum resultado, tabelas continuam inexistentes
  - src/types/triagem.ts:40-44 — ainda define quantidade_aprovada, quantidade_reprovada, status sem onde gravar (nenhum chamador usa 'triagens' ou 'recebimentos' em src/services/qualityService.ts)

### F160. F160 - Inventário cíclico ignorava tolerância de divergência e tela de config não salvava

- **Fonte:** `docs/qa/03-ACHADOS.md:1628` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Insert sem contagem prévia continua assumindo quantidade_sistema=0 e marcando concluído sem recontagem, nunca acusando divergência real (src/hooks/useInventarioCiclico/index.ts, bloco do insert)
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/index.ts:16-29 — lê `threshold_divergencia` de `inventario_config`; linhas 195-200 usam `divergenciaExcedeTolerancia(quantidadeContada, quantidade_sistema, thresholdDivergencia)` em vez de `!==`
  - src/hooks/useInventarioConfig.ts:51-59 — `divergenciaExcedeTolerancia` implementa comparação percentual real contra a base
  - src/components/inventario/InventarioConfigTab.tsx:82-112 — tela real: estado controlado (`form`/`setForm`), validação, `salvar()` chamando o hook, toast de sucesso/erro — já não é mock. Commit 1a01222 'feat: aba de configuracoes do inventario grava de verdade e aplica a tolerancia de divergencia (#354)'
