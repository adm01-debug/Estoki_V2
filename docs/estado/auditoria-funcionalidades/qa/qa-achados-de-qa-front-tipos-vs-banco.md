# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — front (tipos) vs banco

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 1          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F212. F212 — Enums do front ainda duplicados à mão e divergentes do banco

- **Fonte:** `docs/qa/03-ACHADOS.md:2211` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar as 4 declarações manuais por Database["public"]["Enums"]["<enum>"], padrão já usado parcialmente em movimentacao.ts:3 mas anulado pela união com literais soltos
- **Evidência no HEAD:**
  - src/types/trocas.ts:3-10 — StatusRegistro = pendente\|em_analise\|autorizado\|em_transito\|recebido\|finalizado\|cancelado, vs enum real `status_registro_td` em src/integrations/supabase/types.ts:5687-5694 = aberto\|em_analise\|aprovado\|recusado\|em_transito\|recebido\|finalizado (pendente/autorizado/cancelado não existem no banco, recusado não existe no front)
  - src/types/triagem.ts:6 — StatusTriagem continua pendente\|em_andamento\|pausado\|concluido\|cancelado, sem relação com o enum status_triagem da migration
  - src/types/recebimento.ts:2-9 lista 7 status; types.ts confirma status_recebimento com 8 valores (inclui 'quarentena')
