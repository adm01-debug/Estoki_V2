# Replay das migrations num Postgres descartavel

- Migrations em `supabase/migrations`: **79**
- Aplicadas sem erro: **78**
- Abortaram: **1**

## Onde aborta

| Arquivo | Erro |
| --- | --- |
| `20261229140000_F563_triggers_updated_at_faltantes.sql` | tabelas com updated_at ainda sem trigger: aprovacoes_movimentacao |
