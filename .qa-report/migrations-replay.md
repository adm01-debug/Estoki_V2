# Replay das migrations num Postgres descartavel

- Migrations em `supabase/migrations`: **78**
- Aplicadas sem erro: **77**
- Abortaram: **1**

## Onde aborta

| Arquivo | Erro |
| --- | --- |
| `20261229170000_F562_unique_nullable_nulls_not_distinct.sql` | F562: 1 constraint UNIQUE simples sobrando (NULLS DISTINCT) nas tabelas de saldo/inventario/reorder |
