# 10 · ACESSO E SEGURANÇA — quem pode o quê

> Gerado automaticamente por AI Context Sync v1.3.2 · commit `155ea6e9a5` · branch `main` · 2026-12-12 17:51 UTC
> Não edite à mão — regras humanas vão em `manual/`.

## Perfis / roles identificados

`admin`, `denied`, `granted`, `operador`, `p`, `perm`, `permission`, `r`, `role`, `supervisor`, `update`, `user`

- Tabelas de perfil/permissão: `user_roles`, `permissions`, `role_permissions`, `tenant_members`
- Colunas de perfil: `user_roles.role` (app_role NOT NULL DEFAULT 'operador'), `role_permissions.role` (app_role NOT NULL), `tenant_members.papel` (TEXT NOT NULL DEFAULT 'member' CHECK (papel IN ('owner','admin','member'))), `cadastros_parceiros.papel` (text not null check (papel in ('cliente', 'fornecedor', 'transportadora'))), `convites_usuario.role` (public.app_role NOT NULL DEFAULT 'operador')
- Claims do JWT usados em políticas/funções: `email`, `role`
- Funções usadas dentro de políticas RLS (a regra real está no corpo delas — veja `06`): `effective_tenant_id`, `has_role`, `is_tenant_admin`, `is_tenant_member`

## Matriz tabela × operação → quem pode (derivada das políticas RLS)

| Tabela | RLS | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|---|
| `agv_devices` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') | authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') | authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') | authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') |
| `agv_missions` | enabled | authenticated: true | authenticated: requested_by = auth.uid() OR public.has_role(auth.uid(),'supervisor') OR public.has_role(auth.uid(),'admin') | authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') | authenticated: public.has_role(auth.uid(),'admin') |
| `ajustes_estoque` | enabled | public: EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor') )<br>authenticated: auth.uid() = operador_id | public: auth.uid() = operador_id | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | — |
| `alertas_config` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `alertas_historico` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) |
| `analytics_events` | enabled | authenticated: auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') | authenticated: user_id = auth.uid() | — | — |
| `aprovacoes_movimentacao` | enabled | authenticated: solicitante_id = auth.uid() OR aprovador_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), ' | authenticated: auth.uid() = solicitante_id | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | — |
| `armazens` | enabled | authenticated: true | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin') | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin') | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin') |
| `audit_log` | enabled | public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name IN ('admin', 'super_<br>authenticated: (select auth.uid()) = user_id OR public.has_role((select auth.uid()), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() | public: true<br>service_role: true<br>authenticated: auth.uid() IS NOT NULL AND user_id = auth.uid() AND user_email IS NULL AND user_nome IS NULL AND ip_address IS NULL AND user_<br>authenticated: auth.uid() = user_id | — | — |
| `audit_logs` | enabled | public: EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')<br>public: auth.role() = 'service_role'<br>public: EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')) | public: auth.role() = 'service_role' | public: auth.role() = 'service_role' | public: auth.role() = 'service_role' |
| `cadastros_contatos` | enabled | authenticated: auth.uid() is not null | — | — | — |
| `cadastros_parceiros` | enabled | authenticated: auth.uid() is not null | — | — | — |
| `categorias` | enabled | authenticated: true | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor')) | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor')) | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin') |
| `checkpoints_zona` | enabled | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'operador') | authenticated: auth.uid() = operador_id | — | — |
| `clientes` | enabled | authenticated: EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor') ) | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor')) | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor')) | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin') |
| `colaboradores_espelho` | enabled | authenticated: exists ( select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role in ('admin', 'supervisor') ) | — | — | — |
| `comprovantes_entrega` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') OR EXISTS ( SELECT 1 FROM public.romaneios r WHERE r.id = | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: EXISTS ( SELECT 1 FROM public.romaneios r WHERE r.id = romaneio_id AND r.responsavel_id = auth.uid() ) OR has_role(auth.uid() | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `conquistas_definicoes` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `conquistas_usuarios` | enabled | authenticated: auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | — | — | — |
| `convites_usuario` | enabled | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR lower(email) = lower(COALESCE(auth.jwt()<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `custodia_transferencias` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR operador_origem_id = auth.uid() OR opera | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: auth.uid() = operador_origem_id | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `db_health_snapshots` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | — | — | — |
| `desafios_diarios` | enabled | authenticated: ativo = true<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `desafios_usuarios` | enabled | authenticated: auth.uid() = user_id<br>public: auth.uid() = user_id | — | public: auth.uid() = user_id | — |
| `entity_versions` | enabled | authenticated: tenant_id = public.effective_tenant_id()<br>public: tenant_id = public.effective_tenant_id()<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) or has_role((select auth.uid()), 'supervisor'::app_role)<br>authenticated: tenant_id = effective_tenant_id()<br>public: true | public: true<br>public: tenant_id = public.effective_tenant_id() and (changed_by is null or changed_by = auth.uid())<br>public: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = effective_tenant_id()<br>public: auth.uid() = changed_by OR changed_by IS NULL | public: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = effective_tenant_id() | public: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = effective_tenant_id() |
| `estoque_posicao` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: true | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `eventos_picking` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: true | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: auth.uid() = operador_id | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `eventos_triagem` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: auth.uid() = operador_id | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: operador_id = auth.uid() AND data_fim IS NULL | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `feature_flags` | enabled | public: active = true<br>public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name = 'admin' )<br>authenticated: true | public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name = 'admin' )<br>authenticated: public.is_tenant_admin(public.effective_tenant_id(), auth.uid()) | public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name = 'admin' )<br>authenticated: public.is_tenant_admin(public.effective_tenant_id(), auth.uid()) | public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name = 'admin' )<br>authenticated: public.is_tenant_admin(public.effective_tenant_id(), auth.uid()) |
| `fornecedor_scores` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `gamificacao_loja` | enabled | authenticated: true | — | — | — |
| `gamificacao_transacoes` | enabled | public: auth.uid() = user_id | public: auth.uid() = user_id | — | — |
| `gamificacao_usuarios` | enabled | authenticated: auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | — | — | — |
| `geo_whitelist` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `import_logs` | enabled | public: EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))<br>public: imported_by = auth.uid() | — | — | — |
| `inspecoes_qualidade` | enabled | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'operador') | authenticated: inspecionado_por = auth.uid() | — | — |
| `integration_logs` | não encontrado | authenticated: public.has_role(auth.uid(), 'admin') | sem RLS | sem RLS | sem RLS |
| `inventario_ciclos` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') |
| `inventario_config` | enabled | authenticated: true | — | authenticated: public.has_role(auth.uid(), 'admin') | — |
| `inventario_contagens` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: contado_por = auth.uid() | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: contado_por = auth.uid() OR recontado_por = auth.uid() | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `inventory_count_items` | enabled | public: true<br>public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' |
| `inventory_counts` | enabled | public: true<br>public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' |
| `inventory_lots` | enabled | authenticated: true | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL |
| `ip_whitelist` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) |
| `job_queue` | enabled | authenticated: public.has_role(auth.uid(), 'admin')<br>service_role: true | service_role: true | service_role: true | service_role: true |
| `locations` | enabled | authenticated: true | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL |
| `login_attempts` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>service_role: true<br>anon: false | service_role: true<br>anon: false<br>authenticated: false | service_role: true<br>anon: false<br>authenticated: false | service_role: true<br>anon: false<br>authenticated: false |
| `login_logs` | enabled | authenticated: auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: (auth.uid() = user_id) OR ((auth.jwt() ->> 'role'::text) = 'service_role'::text) | — | — |
| `lot_movements` | enabled | authenticated: true | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL | authenticated, anon: false |
| `lotes` | enabled | authenticated: true | public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | — |
| `mestres_sync_estado` | enabled | authenticated: tenant_id is null or tenant_id = public.effective_tenant_id() | authenticated: tenant_id is null or tenant_id = public.effective_tenant_id() | authenticated: tenant_id is null or tenant_id = public.effective_tenant_id() | authenticated: tenant_id is null or tenant_id = public.effective_tenant_id() |
| `metas_kpi` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `metricas_dashboard` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: true | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `metricas_operacionais` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `mv_alertas_severidade` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mv_audit_daily` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mv_notificacoes_tipo` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `nfe_documents` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>service_role: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>service_role: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | service_role: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | service_role: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) |
| `nfe_items` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `notificacoes` | enabled | authenticated: user_id = auth.uid() OR ( user_id IS NULL AND ( public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervis | authenticated: user_id = auth.uid()<br>authenticated: user_id = auth.uid() OR (user_id IS NULL AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor | authenticated: user_id = auth.uid() | — |
| `notifications` | enabled | public: auth.role() = 'service_role'<br>public: auth.uid() = user_id<br>public: auth.role() = 'service_role' | public: auth.role() = 'service_role'<br>public: auth.role() = 'service_role' | public: auth.role() = 'service_role'<br>public: auth.uid() = user_id<br>public: auth.role() = 'service_role' | public: auth.role() = 'service_role'<br>public: auth.role() = 'service_role' |
| `ocorrencias_perda` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: reportado_por = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: auth.uid() = reportado_por | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `ondas_separacao` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `order_items` | enabled | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'operador') | — | — | — |
| `orders` | enabled | public: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor'))<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'operador') | public: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor')) | public: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor')) | public: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor')) |
| `pagamentos` | enabled | authenticated: true<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id() | authenticated: has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id() | authenticated: has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id() | authenticated: has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id() |
| `passkey_credentials` | enabled | authenticated: auth.uid() = user_id<br>service_role: true | service_role: true | service_role: true | authenticated: auth.uid() = user_id<br>service_role: true |
| `password_reset_requests` | enabled | authenticated: (select auth.uid()) = user_id OR public.has_role((select auth.uid()), 'admin'::app_role) | authenticated: auth.uid() = user_id AND user_email = (SELECT email FROM auth.users WHERE id = auth.uid()) | authenticated: public.has_role(auth.uid(), 'admin') | — |
| `permissions` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `posicao_status_log` | enabled | authenticated: true | authenticated: operador_id = auth.uid() OR public.has_role(auth.uid(), 'admin') | — | — |
| `posicoes_estoque` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)<br>authenticated: true | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) |
| `products` | enabled | authenticated: true<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: auth.uid() IS NOT NULL<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: auth.uid() IS NOT NULL<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: auth.uid() IS NOT NULL<br>authenticated: tenant_id = public.effective_tenant_id() |
| `produtos` | enabled | authenticated: true<br>authenticated: true | public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) |
| `produtos_sync_estado` | enabled | authenticated: true | — | — | — |
| `profiles` | enabled | authenticated: (select auth.uid()) = id OR public.has_role((select auth.uid()), 'admin'::app_role) OR public.has_role((select auth.uid()), '<br>authenticated: profiles.id = auth.uid() OR public.is_tenant_member(public.effective_tenant_id(), profiles.id) OR NOT EXISTS ( SELECT 1 FROM  | authenticated: profiles.id = auth.uid() OR public.is_tenant_member(public.effective_tenant_id(), profiles.id) OR NOT EXISTS ( SELECT 1 FROM  | public: auth.uid() = id<br>authenticated: profiles.id = auth.uid() OR public.is_tenant_member(public.effective_tenant_id(), profiles.id) OR NOT EXISTS ( SELECT 1 FROM  | authenticated: profiles.id = auth.uid() OR public.is_tenant_member(public.effective_tenant_id(), profiles.id) OR NOT EXISTS ( SELECT 1 FROM  |
| `purchase_orders` | enabled | authenticated: true | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL |
| `quality_inspections` | enabled | authenticated: true | authenticated: inspector_id = auth.uid() | authenticated: inspector_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | authenticated: public.has_role(auth.uid(), 'admin') |
| `query_telemetry` | enabled | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: user_id = auth.uid() | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: user_id = auth.uid() | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `rastreamento_historico` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: operador_id = auth.uid() | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `recebimentos` | enabled | authenticated: true | authenticated: true | authenticated: true | — |
| `receiving_items` | enabled | authenticated: true | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL |
| `receivings` | enabled | authenticated: true | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL |
| `recuperacao_materiais` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `regras_ponto_pedido` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: true | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `relatorios_agendados` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `reorder_suggestions` | enabled | authenticated: true<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() |
| `role_permissions` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `romaneio_itens` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR EXISTS ( SELECT 1 FROM public.romaneios  | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `romaneios` | enabled | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR responsavel_id = auth.uid() | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `saved_filters` | enabled | authenticated: auth.uid() = user_id<br>authenticated: is_shared = true<br>public: auth.uid() = user_id | authenticated: auth.uid() = user_id<br>public: auth.uid() = user_id | authenticated: auth.uid() = user_id<br>public: auth.uid() = user_id | authenticated: auth.uid() = user_id<br>public: auth.uid() = user_id |
| `serial_numbers` | enabled | authenticated: true | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor','operador')) | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor')) | authenticated: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor')) |
| `setores_checkpoint` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `shipments` | enabled | — | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() | — |
| `stock_alerts` | enabled | authenticated: true<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() |
| `stock_movements` | enabled | authenticated: true | authenticated: auth.uid() IS NOT NULL | authenticated: auth.uid() IS NOT NULL | authenticated, anon: false |
| `stock_reservations` | enabled | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' |
| `streaks_historico` | enabled | authenticated: auth.uid() = user_id | — | — | — |
| `streaks_usuarios` | enabled | authenticated: auth.uid() = user_id OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | — | — | — |
| `suppliers` | enabled | authenticated: true | authenticated: has_role((select auth.uid()), 'admin'::app_role) or has_role((select auth.uid()), 'supervisor'::app_role) | authenticated: has_role((select auth.uid()), 'admin'::app_role) or has_role((select auth.uid()), 'supervisor'::app_role) | authenticated: has_role((select auth.uid()), 'admin'::app_role) |
| `system_settings` | enabled | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() AND public.has_role(auth.uid(), 'admin')<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() |
| `tarefas` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: operador_id = auth.uid() | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `tenant_members` | enabled | authenticated: user_id = auth.uid() OR public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin')<br>authenticated: public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | authenticated: public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | authenticated: public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | authenticated: public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin') |
| `tenants` | enabled | authenticated: public.is_tenant_member(id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | — | authenticated: public.is_tenant_admin(id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | — |
| `triagem_reprovacoes` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')<br>authenticated: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() | authenticated: EXISTS ( SELECT 1 FROM public.eventos_triagem t WHERE t.id = triagem_id AND t.operador_id = auth.uid() AND t.data_fim IS NULL<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')<br>authenticated: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')<br>authenticated: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')<br>authenticated: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() |
| `triagens` | enabled | authenticated: true | authenticated: true | authenticated: true | — |
| `trocas_devolucoes` | enabled | authenticated: aberto_por = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: auth.uid() IS NOT NULL | authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | — |
| `user_devices` | enabled | authenticated: auth.uid() = user_id<br>authenticated: auth.uid() = user_id | authenticated: auth.uid() = user_id | authenticated: auth.uid() = user_id | authenticated: auth.uid() = user_id |
| `user_roles` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: (select auth.uid()) = user_id OR public.has_role((select auth.uid()), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() OR user_id = (select auth.uid()) | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() |
| `webauthn_challenges` | enabled | authenticated: (auth.uid() = user_id) AND (expires_at > now())<br>service_role: true | service_role: true | service_role: true | service_role: true |
| `webhook_events` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | — | — | — |
| `xp_historico` | enabled | authenticated: auth.uid() = user_id | — | — | — |

> `—` com RLS ligado = ninguém além de service_role. `sem RLS` = qualquer chave anon lê/escreve tudo.

## Onde o RLS é IGNORADO (service_role) — 294 arquivo(s)

- `refs/edges-arquivadas/batch-import/index.ts`
- `scripts/ai-context/cenarios.mjs`
- `scripts/ai-context/gerar.unit.mjs`
- `scripts/ci/pg-bootstrap.sql`
- `scripts/db-audit/aplicar-pendentes.mjs`
- `scripts/db-audit/check-grants-fresh.mjs`
- `scripts/db-audit/check-grants-fresh.test.mjs`
- `scripts/db-audit/grants-baseline.sql`
- `scripts/inventario/banco.sql`
- `scripts/inventario/gerar-banco.mjs`
- `scripts/regras_negocio/generate.py`
- `scripts/rls-audit.mjs`
- `scripts/supabase_snapshot/snapshot.py`
- `src/config/__tests__/supabaseEnvAlias.test.ts`
- `src/config/supabaseEnvAlias.ts`
- `src/hooks/useWebhookEvents.ts`
- `src/pages/Automacoes.tsx`
- `supabase/functions/_shared/auth.ts`
- `supabase/functions/_shared/auth_test.ts`
- `supabase/functions/_shared/bulk.ts`
- `supabase/functions/_shared/bulk_test.ts`
- `supabase/functions/_shared/distribuicaoTarefas.ts`
- `supabase/functions/_shared/schemas.ts`
- `supabase/functions/_shared/url-guard.ts`
- `supabase/functions/abc-analysis/index.ts`
- `supabase/functions/adjust-inventory/index.ts`
- `supabase/functions/admin-convidar-usuario/index.ts`
- `supabase/functions/agv-dispatch/index.ts`
- `supabase/functions/alert-expiration/index.ts`
- `supabase/functions/alert-monitor/index.ts`
- `supabase/functions/alert-pending-orders/index.ts`
- `supabase/functions/alert-stock-low/index.ts`
- `supabase/functions/alerta-divergencia-fornecedor/index.ts`
- `supabase/functions/analytics/index.ts`
- `supabase/functions/audit-log/index.ts`
- `supabase/functions/auth-session-list/index.ts`
- `supabase/functions/backend-health/index.ts`
- `supabase/functions/backup-database/index.ts`
- `supabase/functions/boleto-generate/index.ts`
- `supabase/functions/broadcast-event/index.ts`
- `supabase/functions/calculate-kpis/index.ts`
- `supabase/functions/cancel-order/index.ts`
- `supabase/functions/carrier-label/index.ts`
- `supabase/functions/carrier-track/index.ts`
- `supabase/functions/carrier-webhooks/index.ts`
- `supabase/functions/check-reorder/index.ts`
- `supabase/functions/cleanup-old-data/index.ts`
- `supabase/functions/cleanup-sessions/index.ts`
- `supabase/functions/complete-job/index.ts`
- `supabase/functions/create-purchase-order/index.ts`
- `supabase/functions/create-sales-order/index.ts`
- `supabase/functions/create-shipment/index.ts`
- `supabase/functions/cron-daily/index.ts`
- `supabase/functions/cron-weekly/index.ts`
- `supabase/functions/cycle-count/index.ts`
- `supabase/functions/dashboard-stats/index.ts`
- `supabase/functions/db-alert-monitor/index.ts`
- `supabase/functions/demand-forecast/index.ts`
- `supabase/functions/edi-process/index.ts`
- `supabase/functions/export-data/index.ts`
- `supabase/functions/external-db-bridge/index.ts`
- `supabase/functions/function-slots/index.ts`
- `supabase/functions/generate-pdf-report/index.ts`
- `supabase/functions/generate-pick-list/index.ts`
- `supabase/functions/gerar-desafios-diarios/index.ts`
- `supabase/functions/health-check/index.ts`
- `supabase/functions/import-data/index.ts`
- `supabase/functions/import-products/index.ts`
- `supabase/functions/integration-amazon/index.ts`
- `supabase/functions/integration-ifood/index.ts`
- `supabase/functions/integration-mercado-livre/index.ts`
- `supabase/functions/integration-rappi/index.ts`
- `supabase/functions/integration-sap/index.ts`
- `supabase/functions/integration-totvs/index.ts`
- `supabase/functions/inventory-batch-adjust/index.ts`
- `supabase/functions/inventory-count/index.ts`
- `supabase/functions/inventory-reconcile/index.ts`
- `supabase/functions/inventory-release/index.ts`
- `supabase/functions/inventory-reserve/index.ts`
- `supabase/functions/inventory-snapshot/index.ts`
- `supabase/functions/inventory-sync/index.ts`
- `supabase/functions/inventory-transfer/index.ts`
- `supabase/functions/inventory-valuation/index.ts`
- `supabase/functions/invoice-generate/index.ts`
- `supabase/functions/kpi-calculator/index.ts`
- `supabase/functions/label-print/index.ts`
- `supabase/functions/location-utilization/index.ts`
- `supabase/functions/lot-tracking/index.ts`
- `supabase/functions/merge-pdfs/index.ts`
- `supabase/functions/mestres-sync/index.ts`
- `supabase/functions/metrics/index.ts`
- `supabase/functions/nfe-cancel/index.ts`
- `supabase/functions/nfe-correct/index.ts`
- `supabase/functions/nfe-distribution/index.ts`
- `supabase/functions/nfe-import/index.ts`
- `supabase/functions/nfe-manifest/index.ts`
- `supabase/functions/nfe-process/index.ts`
- `supabase/functions/nfe-validate/index.ts`
- `supabase/functions/notification-push/index.ts`
- `supabase/functions/notification-sms/index.ts`
- `supabase/functions/notification-whatsapp/index.ts`
- `supabase/functions/notifications/index.ts`
- `supabase/functions/notify-slack/index.ts`
- `supabase/functions/notify-user/index.ts`
- `supabase/functions/packing-cancel/index.ts`
- `supabase/functions/packing-confirm/index.ts`
- `supabase/functions/packing-repack/index.ts`
- `supabase/functions/packing-split/index.ts`
- `supabase/functions/packing-start/index.ts`
- `supabase/functions/payment-create/index.ts`
- `supabase/functions/picking-assign/index.ts`
- `supabase/functions/picking-batch/index.ts`
- `supabase/functions/picking-cancel/index.ts`
- `supabase/functions/picking-confirm/index.ts`
- `supabase/functions/picking-optimize/index.ts`
- `supabase/functions/picking-skip/index.ts`
- `supabase/functions/picking-split/index.ts`
- `supabase/functions/pix-generate/index.ts`
- `supabase/functions/previsao-demanda/index.ts`
- `supabase/functions/print-label/index.ts`
- `supabase/functions/process-queue/index.ts`
- `supabase/functions/process-sales-order/index.ts`
- `supabase/functions/produtos-sync/index.ts`
- `supabase/functions/push-notification/index.ts`
- `supabase/functions/quality-inspection/index.ts`
- `supabase/functions/queue-add/index.ts`
- `supabase/functions/queue-job/index.ts`
- `supabase/functions/queue-retry/index.ts`
- `supabase/functions/rate-limit/index.ts`
- `supabase/functions/rate-limiter/index.ts`
- `supabase/functions/receive-purchase-order/index.ts`
- `supabase/functions/receiving-cancel/index.ts`
- `supabase/functions/receiving-confirm/index.ts`
- `supabase/functions/receiving-create/index.ts`
- `supabase/functions/receiving-inspect/index.ts`
- `supabase/functions/receiving-putaway/index.ts`
- `supabase/functions/receiving-reject/index.ts`
- `supabase/functions/register-serial/index.ts`
- `supabase/functions/relatorios-agendados-enviar/index.ts`
- `supabase/functions/release-stock/index.ts`
- `supabase/functions/reorder-check/index.ts`
- `supabase/functions/reorder-suggestions/index.ts`
- `supabase/functions/report-custom/index.ts`
- `supabase/functions/report-daily/index.ts`
- `supabase/functions/report-export-excel/index.ts`
- `supabase/functions/report-export-pdf/index.ts`
- `supabase/functions/report-inventory-accuracy/index.ts`
- `supabase/functions/report-inventory/index.ts`
- `supabase/functions/report-monthly/index.ts`
- `supabase/functions/report-picking-performance/index.ts`
- … +144 (lista completa em `context.json`)

## Funções SQL `SECURITY DEFINER` (rodam com privilégio do dono, ignoram RLS)

- `aceitar_contagem_ciclica`
- `adicionar_xp`
- `ajustar_saldo_posicao`
- `aplicar_ajuste_estoque`
- `aplicar_aprovacao_movimentacao`
- `attach_user_to_default_tenant`
- `audit_sensitive_row_change`
- `audit_trigger_func`
- `calculate_lockout_duration`
- `cancelar_onda_separacao`
- `cancelar_tarefa_picking`
- `check_db_alert_thresholds`
- `check_login_lockout`
- `collect_challenge_reward`
- `concluir_tarefa_picking`
- `confirmar_armazenamento`
- `create_entity_version`
- `current_tenant_id`
- `custom_access_token_hook`
- `default_tenant_id`
- `definir_papel_usuario`
- `definir_status_usuario`
- `descontar_pontos`
- `editar_usuario`
- `effective_tenant_id`
- `fechar_execute_anon_funcao_nova`
- `get_automacoes_saude`
- `get_backend_health`
- `get_dashboard_metrics`
- `get_entity_history`
- `get_multi_warehouse_dashboard`
- `get_user_role`
- `handle_new_user`
- `has_role`
- `has_role_v2`
- `import_nfe`
- `incrementar_metrica_dashboard`
- `iniciar_onda_separacao`
- `iniciar_tarefa_picking`
- `inspecionar_recebimento`
- `is_tenant_admin`
- `is_tenant_member`
- `log_audit_event`
- `log_posicao_status_change`
- `marcar_lote_inspecao_rejeitada`
- `mfa_backup_codigo_consumir`
- `mfa_backup_codigos_gravar`
- `mfa_codigos_backup_contar`
- `move_stock`
- `mover_status_devolucao`
- `posicao_retorno_devolucao`
- `pular_item_picking`
- `record_failed_login`
- `refresh_dashboard_materialized_views`
- `registrar_checkin_diario`
- `registrar_devolucao`
- `registrar_movimentacao_produto`
- `registrar_versao_entidade`
- `release_expired_reservations`
- `reset_login_attempts`
- `resetar_operacoes_wms`
- `restore_entity_version`
- `revogar_sessoes_usuario`
- `sessoes_do_usuario`
- `sincronizar_onda_separacao`
- `sync_member_role_to_user_roles`
- `sync_posicao_status_por_saldo`
- `tg_estoque_posicao_fill_tenant`
- `tg_rastreamento_fill_tenant`
- `tg_user_roles_auditoria`
- `tg_user_roles_exige_admin`
- `tocar_feature_flag`
- `transferir_estoque`
- `trigger_atualizar_conquistas`
- `trigger_atualizar_desafios`
- `trigger_notificacao_recebimento`
- `trigger_xp_tarefa_completa`
- `trigger_xp_triagem`
- `trigger_xp_triagem_completa`
- `user_warehouse_id`
- `valida_lotes_romaneio_ativacao`
- `validate_ean13`

## Edge functions públicas (sem JWT — qualquer um chama)

- `alert-expiration`
- `calculate-kpis`
- `carrier-track`
- `nfe-import`
- `previsao-demanda`
- `produtos-sync`
- `mestres-sync`
- `reorder-check`
- `safety-stock`
- `scanner-ocr`
- `send-email-alert`
- `stock-alert`
- `webauthn-auth-options`
- `webauthn-auth-verify`
- `webauthn-register-options`
- `webhook-handler`
- `webhook-receiver`
- `carrier-webhooks`
- `shipping-track-webhook`
- `stripe-webhook`
- `webauthn-register-verify`

## Rotas protegidas no front

| Rota | Guard | Roles | Arquivo |
|---|---|---|---|
| / | ProtectedRoute |  | `src/components/auth/__tests__/ProtectedRoute.test.tsx` |
| /app | ProtectedRoute |  | `scripts/ai-context/gerar.unit.mjs` |
| /interna | ProtectedRoute |  | `src/components/auth/__tests__/ProtectedRoute.test.tsx` |
| /relatorios | ProtectedRoute |  | `src/components/auth/__tests__/ProtectedRoute.test.tsx` |

Guards usados: Protected, ProtectedRoute

Middleware matcher (Next.js): nenhum

## Grants / Revokes (agrupados por role e privilégio)

| Ação | Para/De | Privilégios | Objetos |
|---|---|---|---|
| grant | anon | select | `system_settings` |
| grant | authenticated | all | `system_settings` |
| grant | authenticated | execute | `incrementar_metrica_dashboard`, `descontar_pontos`, `log_audit_event`, `log_posicao_status_change`, `move_stock`, `registrar_checkin_diario`, `reset_login_attempts`, `check_login_lockout`, `collect_challenge_reward`, `validate_ean13`, `log_audit_event`, `descontar_pontos`, `incrementar_metrica_dashboard`, `validate_ean13`, `transferir_estoque` … +42 |
| grant | authenticated | insert | `audit_log` |
| grant | authenticated | insert, update, delete | `feature_flags` |
| grant | authenticated | select | `tenants`, `db_health_snapshots`, `suppliers`, `reorder_suggestions`, `stock_alerts`, `integration_logs`, `feature_flags`, `produtos_sync_estado`, `pagamentos`, `cadastros_parceiros`, `cadastros_contatos`, `colaboradores_espelho`, `entity_versions`, `webhook_events` |
| grant | authenticated | select, insert | `entity_versions`, `setores_checkpoint` |
| grant | authenticated | select, insert, update | `job_queue`, `inventario_config`, `alertas_config`, `recuperacao_materiais`, `convites_usuario` |
| grant | authenticated | select, insert, update, delete | `tenant_members`, `agv_devices`, `agv_missions`, `shipments`, `triagem_reprovacoes`, `suppliers`, `reorder_suggestions`, `stock_alerts` |
| grant | authenticated, anon, service_role | execute | `default_tenant_id`, `effective_tenant_id`, `effective_tenant_id` |
| grant | authenticated, service_role | execute | `registrar_checkin_diario`, `collect_challenge_reward`, `has_role`, `get_user_role`, `has_role_v2`, `get_current_user_permissions`, `get_current_user_permissions`, `log_audit_event`, `log_audit_event`, `get_backend_health`, `check_db_alert_thresholds`, `current_tenant_id`, `is_tenant_member`, `is_tenant_admin`, `get_dashboard_metrics` … +20 |
| grant | service_role | all | `job_queue`, `tenants`, `tenant_members`, `agv_devices`, `agv_missions`, `db_health_snapshots`, `suppliers`, `reorder_suggestions`, `stock_alerts`, `integration_logs`, `produtos_sync_estado`, `entity_versions`, `pagamentos`, `mestres_sync_estado`, `cadastros_parceiros` … +4 |
| grant | service_role | execute | `adicionar_xp`, `adicionar_xp`, `descontar_pontos`, `private_utils.validate_ean13`, `private_utils.calculate_lockout_duration`, `check_login_lockout`, `record_failed_login`, `reset_login_attempts`, `incrementar_metrica_dashboard`, `transferir_estoque`, `get_user_role`, `has_role_v2`, `has_role`, `has_role_v2`, `get_user_role` … +32 |
| grant | service_role | select | `mv_audit_daily`, `mv_alertas_severidade`, `mv_notificacoes_tipo`, `mv_audit_daily`, `mv_alertas_severidade`, `mv_notificacoes_tipo` |
| revoke | PUBLIC | all | `trigger_atualizar_desafios`, `trigger_notificacao_recebimento`, `aplicar_ajuste_estoque`, `reset_login_attempts`, `handle_triagem_completion`, `descontar_pontos`, `trigger_atualizar_conquistas`, `trigger_xp_triagem_completa`, `registrar_checkin_diario`, `adicionar_xp`, `check_login_lockout`, `handle_new_user`, `trigger_xp_tarefa_completa`, `collect_challenge_reward`, `move_stock` … +29 |
| revoke | PUBLIC | execute | `incrementar_metrica_dashboard`, `descontar_pontos`, `log_audit_event`, `log_posicao_status_change`, `move_stock`, `trigger_atualizar_desafios`, `trigger_notificacao_recebimento`, `trigger_atualizar_conquistas`, `trigger_xp_triagem_completa`, `aplicar_ajuste_estoque`, `registrar_checkin_diario`, `reset_login_attempts`, `adicionar_xp`, `check_login_lockout`, `handle_triagem_completion` … +29 |
| revoke | PUBLIC, anon | all | `has_role`, `get_user_role`, `has_role_v2`, `get_current_user_permissions`, `get_current_user_permissions`, `log_audit_event`, `log_audit_event`, `current_tenant_id`, `is_tenant_member`, `is_tenant_admin`, `get_dashboard_metrics`, `refresh_dashboard_materialized_views`, `check_db_alert_thresholds`, `get_multi_warehouse_dashboard`, `attach_user_to_default_tenant` … +11 |
| revoke | PUBLIC, anon | execute | `registrar_checkin_diario`, `collect_challenge_reward`, `collect_challenge_reward`, `registrar_checkin_diario`, `transferir_estoque`, `move_stock`, `incrementar_metrica_dashboard`, `log_audit_event`, `validate_ean13`, `get_backend_health`, `descontar_pontos`, `fechar_execute_anon_funcao_nova` |
| revoke | PUBLIC, anon, authenticated | all | `attach_user_to_default_tenant`, `tg_user_roles_exige_admin` |
| revoke | PUBLIC, anon, authenticated | execute | `adicionar_xp`, `handle_new_user`, `handle_triagem_completion`, `aplicar_ajuste_estoque`, `log_posicao_status_change`, `trigger_atualizar_conquistas`, `trigger_atualizar_desafios`, `trigger_notificacao_recebimento`, `trigger_xp_tarefa_completa`, `trigger_xp_triagem_completa`, `increment_version`, `update_updated_at_column`, `update_gamificacao_updated_at`, `adicionar_xp`, `descontar_pontos` … +13 |
| revoke | anon | all | `entity_versions`, `registrar_versao_entidade`, `restore_entity_version`, `feature_flags`, `tocar_feature_flag`, `confirmar_armazenamento`, `transferir_estoque`, `triagem_reprovacoes`, `log_audit_event`, `convites_usuario`, `registrar_movimentacao_produto`, `get_backend_health`, `entity_versions`, `saved_filters`, `sessoes_do_usuario` … +3 |
| revoke | anon | execute | `public`, `valida_lotes_romaneio_ativacao` |
| revoke | anon | select | `integration_logs` |
| revoke | anon, authenticated | all | `mv_audit_daily`, `mv_alertas_severidade`, `mv_notificacoes_tipo`, `produtos_sync_estado`, `mestres_sync_estado`, `cadastros_parceiros`, `cadastros_contatos`, `colaboradores_espelho` |
| revoke | anon, authenticated | execute | `adicionar_xp`, `descontar_pontos`, `incrementar_metrica_dashboard`, `aplicar_ajuste_estoque`, `trigger_atualizar_desafios`, `trigger_atualizar_conquistas`, `trigger_xp_triagem_completa`, `trigger_xp_tarefa_completa`, `trigger_notificacao_recebimento`, `log_posicao_status_change`, `handle_new_user`, `reset_login_attempts`, `record_failed_login`, `check_login_lockout` |
| revoke | anon, authenticated | insert, update, delete, truncate | `job_queue` |
| revoke | anon, authenticated, PUBLIC | all | `mv_audit_daily`, `mv_alertas_severidade`, `mv_notificacoes_tipo` |
| revoke | authenticated | all | `entity_versions`, `registrar_versao_entidade`, `tocar_feature_flag`, `transferir_estoque` |
| revoke | authenticated | delete | `stock_movements`, `lot_movements` |
| revoke | authenticated | execute | `check_login_lockout`, `record_failed_login`, `reset_login_attempts`, `incrementar_metrica_dashboard`, `transferir_estoque`, `get_user_role`, `has_role_v2`, `get_backend_health`, `transferir_estoque` |
| revoke | authenticated | insert, update, delete | `integration_logs` |
| revoke | authenticated | truncate, trigger, references, insert, update, delete | `webhook_events` |
| revoke | authenticated, anon | insert, update, delete, truncate | `audit_log`, `login_logs` |
| revoke | authenticated, anon, PUBLIC | execute | `has_role`, `has_role_v2`, `get_user_role`, `get_current_user_permissions` |
| revoke | public | all | `get_automacoes_saude`, `registrar_versao_entidade`, `restore_entity_version`, `feature_flags`, `tocar_feature_flag` |
| revoke | public, anon | all | `check_db_alert_thresholds`, `aceitar_contagem_ciclica`, `check_db_alert_thresholds` |
| revoke | public, anon | execute | `descontar_pontos`, `descontar_pontos` |
| revoke | public, anon, authenticated | all | `sync_posicao_status_por_saldo`, `marcar_lote_inspecao_rejeitada` |
| revoke | public, anon, authenticated | execute | `check_login_lockout`, `record_failed_login`, `reset_login_attempts`, `check_login_lockout`, `record_failed_login`, `reset_login_attempts`, `adicionar_xp`, `incrementar_metrica_dashboard`, `get_user_role`, `check_login_lockout`, `record_failed_login`, `reset_login_attempts`, `adicionar_xp`, `incrementar_metrica_dashboard`, `get_user_role` |

## Riscos de acesso detectados

| Tabela | Problema | Arquivos |
|---|---|---|
| `desafios_usuarios` | front faz INSERT mas nenhuma política RLS permite INSERT → vai falhar/retornar vazio para usuários | `src/services/gamificacaoService.ts` |
| `gamificacao_usuarios` | front faz INSERT mas nenhuma política RLS permite INSERT → vai falhar/retornar vazio para usuários | `src/services/gamificacaoService.ts` |
| `integration_logs` | acessada do front (1 arquivo(s)) sem RLS (não encontrado) | `src/pages/admin/AutomacoesPage.tsx` |
| `inventario_config` | front faz INSERT mas nenhuma política RLS permite INSERT → vai falhar/retornar vazio para usuários | `src/hooks/useInventarioConfig.ts` |
| `order_items` | front faz INSERT mas nenhuma política RLS permite INSERT → vai falhar/retornar vazio para usuários | `src/services/orderService.ts` |
| `order_items` | front faz DELETE mas nenhuma política RLS permite DELETE → vai falhar/retornar vazio para usuários | `src/services/orderService.ts` |
| `xp_historico` | front faz INSERT mas nenhuma política RLS permite INSERT → vai falhar/retornar vazio para usuários | `src/services/gamificacaoService.ts` |

## Multi-tenancy

- Chave de tenant: **`tenant_id`** presente em 79 tabela(s): `user_roles`, `posicoes_estoque`, `produtos`, `lotes`, `estoque_posicao`, `inventario_ciclos`, `inventario_contagens`, `inventario_config`, `ondas_separacao`, `tarefas`, `alertas_config`, `alertas_historico`, `regras_ponto_pedido`, `metricas_operacionais`, `metas_kpi`, `eventos_triagem`, `eventos_picking`, `rastreamento_historico`, `romaneios`, `romaneio_itens`, `comprovantes_entrega`, `gamificacao_usuarios`, `conquistas_definicoes`, `conquistas_usuarios`, `streaks_usuarios`, `streaks_historico`, `desafios_diarios`, `desafios_usuarios`, `xp_historico`, `trocas_devolucoes`, `notificacoes`, `audit_log`, `saved_filters`, `entity_versions`, `nfe_documents`, `nfe_items`, `custodia_transferencias`, `checkpoints_zona`, `ocorrencias_perda`, `aprovacoes_movimentacao`, `fornecedor_scores`, `relatorios_agendados`, `metricas_dashboard`, `gamificacao_loja`, `gamificacao_transacoes`, `orders`, `order_items`, `ajustes_estoque`, `inspecoes_qualidade`, `posicao_status_log`, `setores_checkpoint`, `recuperacao_materiais`, `categorias`, `armazens`, `clientes`, `serial_numbers`, `quality_inspections`, `products`, `locations`, `purchase_orders`, `receivings`, `receiving_items`, `inventory_lots`, `stock_movements`, `lot_movements`, `tenant_members`, `agv_devices`, `agv_missions`, `suppliers`, `reorder_suggestions`, `stock_alerts`, `integration_logs`, `shipments`, `system_settings`, `pagamentos`, `mestres_sync_estado`, `cadastros_parceiros`, `cadastros_contatos`, `triagem_reprovacoes`
- Cobertura: 71% das tabelas. Tabelas SEM a chave (verificar isolamento): `recebimentos`, `triagens`, `feature_flags`, `passkey_credentials`, `webauthn_challenges`, `permissions`, `geo_whitelist`, `password_reset_requests`, `query_telemetry`, `analytics_events`, `job_queue`, `db_health_snapshots`, `produtos_sync_estado`, `user_devices`, `ip_whitelist`, `colaboradores_espelho`, `convites_usuario`, `webhook_events`, `notifications`, `inventory_counts`, `inventory_count_items`, `stock_reservations`, `mv_alertas_severidade`, `mv_notificacoes_tipo`

## Soft delete (registros 'apagados' continuam na tabela — filtre!)

| Tabela | Coluna |
|---|---|
| `produtos` | `ativo` |
| `alertas_config` | `ativo` |
| `regras_ponto_pedido` | `ativo` |
| `metas_kpi` | `ativo` |
| `conquistas_definicoes` | `ativo` |
| `desafios_diarios` | `ativo` |
| `feature_flags` | `active` |
| `geo_whitelist` | `is_active` |
| `relatorios_agendados` | `ativo` |
| `gamificacao_loja` | `ativo` |
| `categorias` | `ativo` |
| `armazens` | `ativo` |
| `clientes` | `ativo` |
| `products` | `active` |
| `tenants` | `ativo` |
| `agv_devices` | `ativo` |
| `ip_whitelist` | `is_active` |
| `cadastros_parceiros` | `ativo` |
| `cadastros_contatos` | `ativo` |
| `colaboradores_espelho` | `ativo` |

## Auditoria (colunas de rastreio)

| Tabela | Colunas |
|---|---|
| `profiles` | `created_at`, `updated_at` |
| `user_roles` | `created_at` |
| `posicoes_estoque` | `created_at`, `updated_at` |
| `produtos` | `created_at`, `updated_at` |
| `lotes` | `created_at`, `updated_at` |
| `estoque_posicao` | `created_at`, `updated_at` |
| `inventario_ciclos` | `created_at`, `updated_at` |
| `inventario_contagens` | `created_at`, `updated_at` |
| `inventario_config` | `updated_at`, `updated_by` |
| `ondas_separacao` | `created_at`, `updated_at` |
| `tarefas` | `created_at`, `updated_at` |
| `alertas_config` | `created_at`, `updated_at` |
| `alertas_historico` | `created_at`, `updated_at` |
| `regras_ponto_pedido` | `created_at`, `updated_at` |
| `metricas_operacionais` | `created_at`, `updated_at` |
| `metas_kpi` | `created_at`, `updated_at` |
| `eventos_triagem` | `created_at`, `updated_at` |
| `eventos_picking` | `created_at` |
| `rastreamento_historico` | `created_at` |
| `romaneios` | `created_at`, `updated_at` |
| `romaneio_itens` | `created_at` |
| `comprovantes_entrega` | `created_at`, `updated_at` |
| `gamificacao_usuarios` | `created_at`, `updated_at` |
| `conquistas_definicoes` | `created_at` |
| `conquistas_usuarios` | `created_at`, `updated_at` |
| `streaks_usuarios` | `created_at`, `updated_at` |
| `streaks_historico` | `created_at` |
| `desafios_diarios` | `created_at` |
| `desafios_usuarios` | `created_at`, `updated_at` |
| `xp_historico` | `created_at` |
| `recebimentos` | `created_at`, `updated_at` |
| `triagens` | `created_at`, `updated_at` |
| `trocas_devolucoes` | `created_at`, `updated_at` |
| `notificacoes` | `created_at` |
| `audit_log` | `created_at` |
| `feature_flags` | `updated_at`, `updated_by` |
| `saved_filters` | `created_at`, `updated_at` |
| `passkey_credentials` | `created_at` |
| `webauthn_challenges` | `created_at` |
| `permissions` | `created_at` |
| `geo_whitelist` | `created_at`, `created_by` |
| `password_reset_requests` | `created_at`, `updated_at` |
| `login_attempts` | `created_at`, `updated_at` |
| `nfe_documents` | `created_at`, `updated_at` |
| `nfe_items` | `created_at` |
| `custodia_transferencias` | `created_at` |
| `checkpoints_zona` | `created_at` |
| `ocorrencias_perda` | `created_at`, `updated_at` |
| `aprovacoes_movimentacao` | `created_at`, `updated_at` |
| `fornecedor_scores` | `created_at`, `updated_at` |
| `relatorios_agendados` | `created_at`, `criado_por`, `updated_at` |
| `query_telemetry` | `created_at` |
| `metricas_dashboard` | `created_at`, `updated_at` |
| `gamificacao_loja` | `created_at` |
| `orders` | `created_at`, `updated_at` |
| `order_items` | `created_at` |
| `ajustes_estoque` | `created_at`, `updated_at` |
| `inspecoes_qualidade` | `created_at` |
| `posicao_status_log` | `created_at` |
| `setores_checkpoint` | `created_at` |
| `recuperacao_materiais` | `created_at` |
| `categorias` | `created_at`, `updated_at` |
| `armazens` | `created_at`, `updated_at` |
| `clientes` | `created_at`, `updated_at` |
| `serial_numbers` | `created_at`, `updated_at` |
| `quality_inspections` | `created_at`, `updated_at` |
| `products` | `created_at`, `updated_at` |
| `locations` | `created_at`, `updated_at` |
| `purchase_orders` | `created_at`, `updated_at` |
| `receivings` | `created_at`, `updated_at` |
| `receiving_items` | `created_at` |
| `inventory_lots` | `created_at` |
| `stock_movements` | `created_at` |
| `lot_movements` | `created_at` |
| `job_queue` | `created_at`, `created_by`, `updated_at` |
| `tenants` | `created_at`, `updated_at` |
| `tenant_members` | `created_at` |
| `agv_devices` | `created_at`, `updated_at` |
| `agv_missions` | `created_at`, `updated_at` |
| `db_health_snapshots` | `created_at` |
| `suppliers` | `created_at`, `updated_at` |
| `reorder_suggestions` | `created_at` |
| `stock_alerts` | `created_at` |
| `integration_logs` | `created_at` |
| `shipments` | `created_at`, `updated_at` |
| `system_settings` | `created_at`, `updated_at`, `updated_by` |
| `produtos_sync_estado` | `created_at`, `updated_at` |
| `pagamentos` | `created_at`, `updated_at` |
| `user_devices` | `created_at` |
| `login_logs` | `created_at` |
| `ip_whitelist` | `created_at`, `created_by` |
| `mestres_sync_estado` | `created_at`, `updated_at` |
| `cadastros_parceiros` | `created_at`, `updated_at` |
| `cadastros_contatos` | `created_at`, `updated_at` |
| `colaboradores_espelho` | `created_at`, `updated_at` |
| `triagem_reprovacoes` | `created_at` |
| `convites_usuario` | `criado_em` |
| `webhook_events` | `created_at` |
| `notifications` | `created_at` |
| `audit_logs` | `created_at` |
| `inventory_counts` | `created_at`, `created_by` |
| `inventory_count_items` | `created_at` |
| `import_logs` | `created_at` |

## Dados pessoais / sensíveis (LGPD — cuidado em logs, exports, prompts de IA)

| Tabela | Coluna |
|---|---|
| `profiles` | `email` |
| `comprovantes_entrega` | `latitude` |
| `comprovantes_entrega` | `longitude` |
| `audit_log` | `ip_address` |
| `login_attempts` | `email` |
| `login_attempts` | `ip_address` |
| `armazens` | `endereco` |
| `armazens` | `cep` |
| `clientes` | `email` |
| `clientes` | `telefone` |
| `clientes` | `endereco` |
| `clientes` | `cep` |
| `suppliers` | `email` |
| `user_devices` | `ip_address` |
| `login_logs` | `ip_address` |
| `ip_whitelist` | `ip_address` |
| `cadastros_contatos` | `email` |
| `cadastros_contatos` | `telefone` |
| `cadastros_contatos` | `celular` |
| `colaboradores_espelho` | `cpf` |
| `colaboradores_espelho` | `email` |
| `colaboradores_espelho` | `telefone` |
| `convites_usuario` | `email` |
| `audit_logs` | `ip_address` |

## Colunas de dinheiro (tipo importa: numeric ✅ / float ❌)

| Tabela | Coluna | Tipo |
|---|---|---|
| `inventario_ciclos` | `total_posicoes` | `INTEGER` |
| `ondas_separacao` | `total_tarefas` | `INTEGER` |
| `metricas_operacionais` | `taxa_aprovacao` | `NUMERIC` |
| `metricas_operacionais` | `taxa_ocupacao` | `NUMERIC` |
| `metas_kpi` | `valor_meta` | `NUMERIC` |
| `romaneios` | `total_volumes` | `INTEGER` |
| `romaneios` | `total_peso_kg` | `NUMERIC` |
| `romaneios` | `total_entregas` | `INTEGER` |
| `triagens` | `total_volumes` | `INTEGER` |
| `trocas_devolucoes` | `valor_unitario` | `NUMERIC` |
| `trocas_devolucoes` | `valor_total` | `NUMERIC` |
| `trocas_devolucoes` | `valor_credito` | `NUMERIC` |
| `nfe_documents` | `valor_total` | `DECIMAL(12,` |
| `nfe_documents` | `total_nfe` | `number` |
| `nfe_documents` | `total_products` | `number` |
| `nfe_items` | `valor_unitario` | `DECIMAL(12,` |
| `nfe_items` | `valor_total` | `DECIMAL(12,` |
| `nfe_items` | `total` | `number` |
| `ocorrencias_perda` | `valor_prejuizo` | `NUMERIC` |
| `fornecedor_scores` | `total_entregas` | `integer` |
| `metricas_dashboard` | `valor` | `INTEGER` |
| `gamificacao_loja` | `preco` | `INTEGER` |
| `gamificacao_transacoes` | `valor` | `INTEGER` |
| `purchase_orders` | `total` | `numeric(14` |
| `pagamentos` | `valor` | `numeric(14,` |
| `import_logs` | `total_records` | `INTEGER` |
| `mv_alertas_severidade` | `total` | `number` |
| `mv_audit_daily` | `total` | `number` |
| `mv_notificacoes_tipo` | `taxa_leitura_pct` | `number` |
