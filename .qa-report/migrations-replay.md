# Replay das migrations num Postgres descartavel

- Migrations em `supabase/migrations`: **129**
- Aplicadas sem erro: **128**
- Abortaram: **1**

## Onde aborta

| Arquivo | Erro |
| --- | --- |
| `00000000000000_baseline_public.sql` | relation "products" already exists |
