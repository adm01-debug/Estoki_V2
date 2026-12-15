# Replay das migrations num Postgres descartavel

- Migrations em `supabase/migrations`: **64**
- Aplicadas sem erro: **61**
- Abortaram: **3**

## Onde aborta

| Arquivo | Erro |
| --- | --- |
| `00000000000000_baseline_public.sql` | unrecognized configuration parameter "transaction_timeout" |
| `20261223120000_SEC_user_roles_escrita_admin_do_tenant.sql` | policy "user_roles_insert_admin_do_tenant" for table "user_roles" already exists |
| `20261223121000_SEC_integration_logs_leitura_so_admin.sql` | policy "integration_logs_escrita_do_tenant" for table "integration_logs" already exists |
