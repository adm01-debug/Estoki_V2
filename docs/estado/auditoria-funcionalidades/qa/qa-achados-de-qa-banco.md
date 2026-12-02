# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — banco

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 1          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F313. F313 — move_stock só ajusta saldo do lote para 3 dos 13 eventos (devolução/ajuste ficam de fora)

- **Fonte:** `docs/qa/03-ACHADOS.md:3203` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - 'devolucao' e 'ajuste_estoque' continuam fora da lista exaustiva
  - Sem guarda que recuse tipo de evento não mapeado
  - Destino 'bloqueado' ainda é sobrescrito para 'ocupado' silenciosamente
- **Evidência no HEAD:**
  - supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:177-186 — `IF p_tipo_evento IN ('saida_transporte','separacao') ... ELSIF p_tipo_evento IN ('recebimento_nf') ...` sem ramo para 'devolucao' ou 'ajuste_estoque' e sem `ELSE RAISE EXCEPTION`
  - mesma migration, bloco `IF p_to_posicao_id IS NOT NULL THEN ... UPDATE public.posicoes_estoque SET status = 'ocupado' ...` ainda sobrescreve o status do destino sem checar 'bloqueado'
  - esta é a versão corrente: `grep -rl move_stock supabase/migrations/*.sql` mostra que as duas migrations mais recentes que citam a função (20261124120000_SEC_revoke_anon_execute.sql e 20261128100000_WMS_estoque_posicao_chave_upsert.sql) só tocam GRANT/REVOKE e a constraint de estoque_posicao, não redefinem o corpo da função
