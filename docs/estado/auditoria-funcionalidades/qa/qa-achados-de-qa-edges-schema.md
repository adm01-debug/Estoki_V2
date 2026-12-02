# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — edges-schema

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 0          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F432. F432 — Edge functions citando tabelas inexistentes (código morto não implantado)

- **Fonte:** `docs/qa/03-ACHADOS.md:4511` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Baseline ainda tem 43 referências / 35 tabelas inexistentes, não zerado.
  - Pasta supabase/arquivo/edges-nao-implantadas/ não foi criada.
  - Resta confirmar função a função quais das referências ativas no baseline continuam sem chamador.
- **Evidência no HEAD:**
  - .edges-tabelas-baseline.json:1-3 — `total_referencias: 43, total_tabelas: 35`, gerado em 2026-11-26T20:01:42Z e com commit em 28/11 (git log mostra o arquivo tocado no HEAD), ou seja o baseline é corrente mas não chegou a zero
  - Contagem no arquivo: 29 funções distintas ainda referenciadas nas 35 tabelas (abaixo das 38 funções/42 tabelas do achado original, mas não eliminado)
  - `ls supabase/arquivo/edges-nao-implantadas/` não existe no repo — a correção sugerida (mover as 38 funções para lá) não foi aplicada
