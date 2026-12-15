# Resgate de migrations fora da `main` (Estoki V2) - 14/12/2026

## Veredicto

**0 migrations perdidas.** As 31 migrations que existiam apenas em branches
fora da `main` **ja estavam aplicadas em producao** e agora estao preservadas
byte a byte em `supabase/migrations/_history/`.

## Como foi provado

1. **Censo**: 205 branches locais varridas; para cada uma,
   `diff --diff-filter=A` contra o `merge-base` listou as migrations que a
   branch **criou**. Resultado: **41 arquivos de migration** sem arquivo de
   mesmo `version` na arvore da `main`.
2. **Cruzamento por slug**: 9 dos 41 tinham arquivo de mesmo slug na `main`
   (absorvidos por nome diferente). Restaram **32 linhas / 31 nomes unicos**.
3. **Prova de producao (ledger)**: o ledger
   `supabase/migrations/20261219091000_INF_baseline_webhook_events_mapa_ordem_e_ledger.sql`
   registra os pares `(version, name)` aplicados em producao. **Os 32
   versions estao no ledger**, com nome identico ao da branch.
4. **Prova de producao (baseline)**: os objetos das migrations tambem aparecem
   no `00000000000000_baseline_public.sql` (dump `--schema-only` de
   producao, replay com 1.490 objetos e 0 diferencas).

Conclusao: o DDL **nunca se perdeu** - foi aplicado em producao por SQL
editor/`db push` sem o arquivo entrar na `main`. O que faltava era o
**registro historico**, que este resgate devolve.

## Arquivos resgatados (byte a byte, `git hash-object` conferido)

Cada arquivo foi extraido com `git checkout <sha> -- <path>` (bytes exatos do
blob, sem conversao de encoding) e movido para `_history/`. O hash de cada
arquivo abaixo foi comparado com o do blob da branch: **0 divergencias**.

| #   | version          | arquivo                                                       | branch de origem                                          | sha         |
| --- | ---------------- | ------------------------------------------------------------- | --------------------------------------------------------- | ----------- |
| 1   | `20261211190000` | `20261211190000_PERF_indices_lotes_tarefas_204_215.sql`       | `claude/perf-indices-lotes-tarefas-261211-1906`           | `99e5faca1` |
| 2   | `20261212080000` | `20261212080000_SEC_090_integration_logs_staff.sql`           | `claude/infra-sec-069-270-261211-1959`                    | `932ce9122` |
| 3   | `20261212082000` | `20261212082000_SEC_113_ajuste_solicitante_ve_proprio.sql`    | `claude/infra-sec-069-270-261211-1959`                    | `932ce9122` |
| 4   | `20261212083000` | `20261212083000_SEC_216_checks_quantidades.sql`               | `claude/infra-sec-069-270-261211-1959`                    | `932ce9122` |
| 5   | `20261212084000` | `20261212084000_SEC_234_242_romaneio_lote_unico_ativo.sql`    | `claude/infra-sec-069-270-261211-1959`                    | `932ce9122` |
| 6   | `20261212085000` | `20261212085000_SEC_259_suppliers_reorder_stock_papeis.sql`   | `claude/infra-sec-069-270-261211-1959`                    | `932ce9122` |
| 7   | `20261212086000` | `20261212086000_SEC_264_recebimentos_triagens_update.sql`     | `claude/infra-sec-069-270-261211-1959`                    | `932ce9122` |
| 8   | `20261212087000` | `20261212087000_SEC_266_cadastros_has_role.sql`               | `claude/infra-sec-069-270-261211-1959`                    | `932ce9122` |
| 9   | `20261212088000` | `20261212088000_SEC_270_shipments_papeis_delete.sql`          | `claude/infra-sec-069-270-261211-1959`                    | `932ce9122` |
| 10  | `20261212140000` | `20261212140000_SEC_trocas_update_supervisor_263.sql`         | `claude/fix-trocas-update-supervisor-261212-1500`         | `bdaf13139` |
| 11  | `20261212160000` | `20261212160000_SEC_grant_est01_por_policy_260.sql`           | `claude/fix-grant-est01-estrutura-261212-1530`            | `89cc410d5` |
| 12  | `20261212190000` | `20261212190000_QUAL_eventos_triagem_resultado_check_217.sql` | `claude/fix-lote-unico-e-policies-ddl-261212-1830`        | `c19a3bf19` |
| 13  | `20261212193000` | `20261212193000_SEC_revoga_escrita_anon_tabelas_262.sql`      | `claude/fix-lote-unico-e-policies-ddl-261212-1830`        | `c19a3bf19` |
| 14  | `20261213140000` | `20261213140000_PERF_posicoes_estoque_mapa_ordem.sql`         | `claude/fix-serie-movimentacoes-261213-1700`              | `2e4ca6d61` |
| 15  | `20261214001000` | `20261214001000_WMS242_lote_unico_romaneio_ativo.sql`         | `claude/infra-romaneio-lote-unico-261214-0010`            | `15b6ac3f2` |
| 16  | `20261214008000` | `20261214008000_SEC077_259_policies_legado.sql`               | `claude/infra-policies-legado-261214-0610`                | `b68e9aa60` |
| 17  | `20261214010000` | `20261214010000_SEC263_264_update_irrestrito.sql`             | `claude/infra-update-irrestrito-261214-0730`              | `5a7d916dd` |
| 18  | `20261214011000` | `20261214011000_FIX_audit_log_colunas_identidade.sql`         | `claude/fix-audit-log-colunas-261214-0800`                | `8ba03c5a7` |
| 19  | `20261214015000` | `20261214015000_SEC113_ajustes_solicitante_ve_proprio.sql`    | `claude/infra-ajustes-solicitante-ve-proprio-261214-0930` | `f7bf2cf74` |
| 20  | `20261214016000` | `20261214016000_INT217_eventos_triagem_resultado_check.sql`   | `claude/infra-triagem-resultado-check-261214-1000`        | `76ade7cfb` |
| 21  | `20261214017000` | `20261214017000_CAT118_produtos_ativo_e_delete_admin.sql`     | `claude/feat-produtos-inativacao-logica-261214-1015`      | `5def92f39` |
| 22  | `20261214022000` | `20261214022000_SEC264_update_recebimentos_triagens.sql`      | `claude/fix-update-recebimentos-triagens-261214-1400`     | `5f559fdc5` |
| 23  | `20261214024000` | `20261214024000_SEC266_policies_has_role.sql`                 | `claude/fix-policies-has-role-266-261214-1530`            | `2d5fb3834` |
| 24  | `20261214026000` | `20261214026000_FIX_audit_log_colunas_e_cast.sql`             | `claude/feat-solicitante-ve-ajuste-261214-1600`           | `84b0e1396` |
| 25  | `20261214030000` | `20261214030000_INTEG216_order_items_quantidades.sql`         | `claude/feat-integridade-qtd-261214-2300`                 | `7ba9575d6` |
| 26  | `20261214034000` | `20261214034000_SEC259_270_escrita_por_papel.sql`             | `claude/feat-escrita-por-papel-261215-0010`               | `7251b9a2c` |
| 27  | `20261214035000` | `20261214035000_SEC266_has_role_cadastros.sql`                | `claude/feat-has-role-cadastros-261215-0040`              | `4ccdba70b` |
| 28  | `20261214036000` | `20261214036000_SEC113_ajuste_solicitante_select.sql`         | `claude/feat-ajuste-solicitante-select-261215-0110`       | `ec497c049` |
| 29  | `20261214037000` | `20261214037000_AUDIT_fix_audit_sensitive_row_change.sql`     | `claude/feat-ajuste-solicitante-select-261215-0110`       | `ec497c049` |
| 30  | `20261214039000` | `20261214039000_FIX_lotes_colunas_status_conferencia.sql`     | `claude/fix-lotes-colunas-faltantes-261215-0310`          | `b2d31c68b` |
| 31  | `20261215050000` | `20261215050000_F466b_audit_log_colunas_trigger.sql`          | `claude/fix-audit-log-colunas-261215-1200`                | `67bc2fbd6` |

## Nao portados (absorvidos por slug na `main`)

9 migrations tinham arquivo de mesmo slug na `main` e os versions tambem
constam no ledger - nada a portar.

## Regra respeitada

Estes arquivos vao para `_history/` porque **ja foram aplicados**; coloca-los
na raiz faria o replay tentar reaplicar DDL existente. `_history/` e registro
historico, nao execucao (ver `supabase/migrations/_history/README.md`).
