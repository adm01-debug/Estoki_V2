# Replay das migrations num Postgres descartavel

- Migrations em `supabase/migrations`: **79**
- Aplicadas sem erro: **74**
- Abortaram: **5**

## Onde aborta

| Arquivo | Erro |
| --- | --- |
| `00000000000000_baseline_public.sql` | type "app_role" already exists |
| `20261221090000_INTEG_promo_eventos.sql` | cannot change return type of existing function |
| `20261223120000_SEC_user_roles_escrita_admin_do_tenant.sql` | policy "user_roles_insert_admin_do_tenant" for table "user_roles" already exists |
| `20261223121000_SEC_integration_logs_leitura_so_admin.sql` | policy "integration_logs_escrita_do_tenant" for table "integration_logs" already exists |
| `20261229140000_F563_triggers_updated_at_faltantes.sql` | tabelas com updated_at ainda sem trigger: aprovacoes_movimentacao, conquistas_usuarios, desafios_usuarios, feature_flags, gamificacao_usuarios, pagamentos, streaks_usuarios, system_settings |
