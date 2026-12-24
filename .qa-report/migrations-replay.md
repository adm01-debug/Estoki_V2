# Replay das migrations num Postgres descartavel

- Migrations em `supabase/migrations`: **79**
- Aplicadas sem erro: **78**
- Abortaram: **1**

## Onde aborta

| Arquivo | Erro |
| --- | --- |
| `20261228100000_INTEG_promo_tarefas_kit.sql` | column "file_size_limit" of relation "buckets" does not exist |
