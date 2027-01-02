# 10 · ACESSO E SEGURANÇA — quem pode o quê

> Gerado automaticamente por AI Context Sync v1.3.2 · commit `9926ae5ad6` · branch `main` · 2027-01-02 12:32 UTC
> Não edite à mão — regras humanas vão em `manual/`.

## Perfis / roles identificados

`admin`, `assistant`, `denied`, `granted`, `operador`, `p`, `perm`, `permission`, `r`, `role`, `supervisor`, `system`, `update`, `user`

- Tabelas de perfil/permissão: `permissions`, `role_permissions`, `tenant_members`, `user_roles`
- Colunas de perfil: `cadastros_parceiros.papel` (text not null check (papel in ('cliente', 'fornecedor', 'transportadora'))), `convites_usuario.role` (public.app_role NOT NULL DEFAULT 'operador'), `role_permissions.role` (app_role NOT NULL), `tenant_members.papel` (TEXT NOT NULL DEFAULT 'member' CHECK (papel IN ('owner','admin','member'))), `user_roles.role` (app_role NOT NULL DEFAULT 'operador')
- Claims do JWT usados em políticas/funções: `email`, `role`
- Funções usadas dentro de políticas RLS (a regra real está no corpo delas — veja `06`): `effective_tenant_id`, `has_role`, `is_tenant_admin`, `is_tenant_member`, `user_warehouse_id`

## Matriz tabela × operação → quem pode (derivada das políticas RLS)

| Tabela | RLS | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|---|
| `agv_devices` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') |
| `agv_missions` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | public: (tenant_id = public.effective_tenant_id())<br>authenticated: requested_by = auth.uid() OR public.has_role(auth.uid(),'supervisor') OR public.has_role(auth.uid(),'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(),'admin') |
| `ajustes_estoque` | enabled | public: (tenant_id = public.effective_tenant_id())<br>public: EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor') )<br>authenticated: auth.uid() = operador_id | public: (tenant_id = public.effective_tenant_id())<br>public: auth.uid() = operador_id | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id()) |
| `alertas_config` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') |
| `alertas_historico` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) |
| `analytics_events` | enabled | authenticated: auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') | authenticated: user_id = auth.uid() | — | — |
| `aprovacoes_movimentacao` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: solicitante_id = auth.uid() OR aprovador_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), ' | public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() = solicitante_id | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id()) |
| `armazens` | enabled | authenticated: true<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') |
| `arquivo.products` | enabled | authenticated: true<br>authenticated: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>authenticated: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>authenticated: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)<br>authenticated: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL<br>authenticated: tenant_id = public.effective_tenant_id() |
| `audit_log` | enabled | authenticated: tenant_id = public.effective_tenant_id()<br>public: auth.role() = 'service_role'<br>public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name IN ('admin', 'super_<br>authenticated: (select auth.uid()) = user_id OR public.has_role((select auth.uid()), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id()<br>public: auth.role() = 'service_role'<br>public: true<br>service_role: true | authenticated: tenant_id = public.effective_tenant_id()<br>public: auth.role() = 'service_role' | authenticated: tenant_id = public.effective_tenant_id()<br>public: auth.role() = 'service_role' |
| `cadastros_contatos` | enabled | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: auth.uid() is not null | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() |
| `cadastros_parceiros` | enabled | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: auth.uid() is not null | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() |
| `categorias` | enabled | authenticated: true<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | authenticated: (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') |
| `chave_mestra_alvo` | enabled | — | — | — | — |
| `chave_mestra_registro` | enabled | — | — | — | — |
| `checkpoints_zona` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'operador') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() = operador_id | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `clientes` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor') ) | authenticated: (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | authenticated: (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') |
| `colaboradores_espelho` | enabled | authenticated: exists ( select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role in ('admin', 'supervisor') ) | — | — | — |
| `comprovantes_entrega` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') OR EXISTS ( SELECT 1 FROM public.romaneios r WHERE r.id = | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: EXISTS ( SELECT 1 FROM public.romaneios r WHERE r.id = romaneio_id AND r.responsavel_id = auth.uid() ) OR has_role(auth.uid() | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `conquistas_definicoes` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: ativo<br>authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') |
| `conquistas_usuarios` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `contratos_produzidos` | enabled | service_role: true | service_role: true | service_role: true | service_role: true |
| `convites_usuario` | enabled | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR lower(email) = lower(COALESCE(auth.jwt()<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `custodia_transferencias` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR operador_origem_id = auth.uid() OR opera | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: auth.uid() = operador_origem_id | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `db_health_snapshots` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | — | — | — |
| `desafios_diarios` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: ativo = true<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') |
| `desafios_usuarios` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() = user_id<br>public: auth.uid() = user_id | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id())<br>public: auth.uid() = user_id | public: (tenant_id = public.effective_tenant_id()) |
| `entity_versions` | enabled | public: true<br>authenticated: tenant_id = public.effective_tenant_id()<br>public: tenant_id = public.effective_tenant_id()<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) or has_role((select auth.uid()), 'supervisor'::app_role)<br>authenticated: tenant_id = effective_tenant_id() | public: auth.uid() = changed_by OR changed_by IS NULL<br>public: true<br>public: tenant_id = public.effective_tenant_id() and (changed_by is null or changed_by = auth.uid())<br>public: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = effective_tenant_id() | public: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = effective_tenant_id() | public: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = effective_tenant_id() |
| `estoque_posicao` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: true | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `evento_destinos` | enabled | service_role: true | service_role: true | service_role: true | service_role: true |
| `evento_fila_saude` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `evento_inbox` | enabled | service_role: true | service_role: true | service_role: true | service_role: true |
| `evento_inbox_erros` | enabled | service_role: true | service_role: true | service_role: true | service_role: true |
| `evento_publicacao_falha` | enabled | service_role: true | service_role: true | service_role: true | service_role: true |
| `eventos_picking` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: true | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: auth.uid() = operador_id | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `eventos_triagem` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: operador_id = (SELECT auth.uid())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: auth.uid() = operador_id | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: (operador_id = auth.uid()) AND (data_fim IS NULL) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `feature_flags` | enabled | public: active = true<br>public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name = 'admin' )<br>authenticated: true | public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name = 'admin' )<br>authenticated: public.is_tenant_admin(public.effective_tenant_id(), auth.uid()) | public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name = 'admin' )<br>authenticated: public.is_tenant_admin(public.effective_tenant_id(), auth.uid()) | public: EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name = 'admin' )<br>authenticated: public.is_tenant_admin(public.effective_tenant_id(), auth.uid()) |
| `fornecedor_scores` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `gamificacao_loja` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `gamificacao_transacoes` | enabled | public: (tenant_id = public.effective_tenant_id())<br>public: auth.uid() = user_id | public: (tenant_id = public.effective_tenant_id())<br>public: auth.uid() = user_id | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `gamificacao_usuarios` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `geo_whitelist` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `historico_reposicao` | enabled | authenticated, service_role: tenant_id IS NULL OR tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = public.effective_tenant_id() AND ( public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth. | authenticated, service_role: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() | authenticated, service_role: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() | authenticated, service_role: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() |
| `import_logs` | enabled | public: EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))<br>public: imported_by = auth.uid() | — | — | — |
| `inspecoes_qualidade` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'operador') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: inspecionado_por = auth.uid() | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `integration_configuracoes` | enabled | — | — | — | — |
| `integration_credenciais` | enabled | — | — | — | — |
| `integration_logs` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() |
| `inventario_ciclos` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') |
| `inventario_config` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id()) |
| `inventario_contagens` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: contado_por = auth.uid() | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: contado_por = auth.uid() OR recontado_por = auth.uid() | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `inventory_count_items` | enabled | public: true<br>public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' |
| `inventory_counts` | enabled | public: true<br>public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' |
| `inventory_lots` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL |
| `ip_whitelist` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) |
| `job_queue` | enabled | authenticated: public.has_role(auth.uid(), 'admin')<br>service_role: true | service_role: true | service_role: true | service_role: true |
| `locations` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: (warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role((SELECT auth.uid()), 'admin'::app_role)<br>authenticated: true | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: (warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role((SELECT auth.uid()), 'admin'::app_role)<br>authenticated: auth.uid() IS NOT NULL | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: (warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role((SELECT auth.uid()), 'admin'::app_role)<br>authenticated: auth.uid() IS NOT NULL | authenticated: public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: (warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role((SELECT auth.uid()), 'admin'::app_role)<br>authenticated: auth.uid() IS NOT NULL |
| `login_attempts` | enabled | anon: false<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>service_role: true<br>anon: false | authenticated, anon: false<br>service_role: true<br>authenticated: false<br>anon: false | authenticated, anon: false<br>service_role: true<br>authenticated: false<br>anon: false | authenticated, anon: false<br>service_role: true<br>authenticated: false<br>anon: false |
| `login_logs` | enabled | authenticated: auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: (auth.uid() = user_id) OR ((auth.jwt() ->> 'role'::text) = 'service_role'::text) | — | — |
| `lot_movements` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated, anon: false |
| `lotes` | enabled | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id()) |
| `mestres_sync_estado` | enabled | authenticated: tenant_id is null or tenant_id = public.effective_tenant_id() | authenticated: tenant_id is null or tenant_id = public.effective_tenant_id() | authenticated: tenant_id is null or tenant_id = public.effective_tenant_id() | authenticated: tenant_id is null or tenant_id = public.effective_tenant_id() |
| `metas_kpi` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') |
| `metricas_dashboard` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: true | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `metricas_operacionais` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `mv_alertas_severidade` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mv_audit_daily` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mv_notificacoes_tipo` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `n1` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `n2` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `n4` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `nfe_documents` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>service_role: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>service_role: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>service_role: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>service_role: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) |
| `nfe_items` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `notificacoes` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: user_id = auth.uid() OR ( user_id IS NULL AND ( public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervis | public: (tenant_id = public.effective_tenant_id())<br>authenticated: user_id = auth.uid()<br>authenticated: user_id = auth.uid() OR (user_id IS NULL AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor | public: (tenant_id = public.effective_tenant_id())<br>authenticated: user_id = auth.uid() | public: (tenant_id = public.effective_tenant_id()) |
| `notifications` | enabled | public: auth.role() = 'service_role'<br>public: auth.uid() = user_id<br>public: auth.role() = 'service_role' | public: auth.role() = 'service_role'<br>public: auth.role() = 'service_role' | public: auth.role() = 'service_role'<br>public: auth.uid() = user_id<br>public: auth.role() = 'service_role' | public: auth.role() = 'service_role'<br>public: auth.role() = 'service_role' |
| `ocorrencias_perda` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: reportado_por = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: auth.uid() = reportado_por | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `ondas_separacao` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `order_items` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'operador') | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `orders` | enabled | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>public: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor'))<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'operador') | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>public: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor')) | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>public: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor')) | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>public: EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor')) |
| `outbox` | enabled | service_role: true | service_role: true | service_role: true | service_role: true |
| `outbox_entregas` | enabled | service_role: true | service_role: true | service_role: true | service_role: true |
| `pagamentos` | enabled | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: true<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) AND tenant_id = public.effective_tenant_id() |
| `passkey_credentials` | enabled | authenticated: auth.uid() = user_id<br>service_role: true | service_role: true | service_role: true | authenticated: auth.uid() = user_id<br>service_role: true |
| `password_reset_requests` | enabled | authenticated: (select auth.uid()) = user_id OR public.has_role((select auth.uid()), 'admin'::app_role) | authenticated: auth.uid() = user_id AND user_email = (SELECT email FROM auth.users WHERE id = auth.uid()) | authenticated: public.has_role(auth.uid(), 'admin') | — |
| `pedidos_esperados` | enabled | authenticated: true<br>public: tenant_id = public.effective_tenant_id() | public: tenant_id = public.effective_tenant_id() | public: tenant_id = public.effective_tenant_id() | public: tenant_id = public.effective_tenant_id() |
| `permissions` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `posicao_status_log` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | public: (tenant_id = public.effective_tenant_id())<br>authenticated: operador_id = auth.uid() OR public.has_role(auth.uid(), 'admin') | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `posicoes_estoque` | enabled | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)<br>authenticated: true | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) |
| `products` | enabled | authenticated: true<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: auth.uid() IS NOT NULL<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: auth.uid() IS NOT NULL<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: auth.uid() IS NOT NULL<br>authenticated: tenant_id = public.effective_tenant_id() |
| `produtos` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: true | public: (tenant_id = public.effective_tenant_id())<br>public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>public: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) |
| `produtos_sync_estado` | enabled | authenticated: true | — | — | — |
| `profiles` | enabled | authenticated: (select auth.uid()) = id OR public.has_role((select auth.uid()), 'admin'::app_role) OR public.has_role((select auth.uid()), '<br>authenticated: profiles.id = auth.uid() OR public.is_tenant_member(public.effective_tenant_id(), profiles.id) OR NOT EXISTS ( SELECT 1 FROM  | authenticated: profiles.id = auth.uid() OR public.is_tenant_member(public.effective_tenant_id(), profiles.id) OR NOT EXISTS ( SELECT 1 FROM  | authenticated: (id = auth.uid())<br>public: auth.uid() = id<br>authenticated: profiles.id = auth.uid() OR public.is_tenant_member(public.effective_tenant_id(), profiles.id) OR NOT EXISTS ( SELECT 1 FROM  | authenticated: profiles.id = auth.uid() OR public.is_tenant_member(public.effective_tenant_id(), profiles.id) OR NOT EXISTS ( SELECT 1 FROM  |
| `prova_ante` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `prova_kit` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `prova_ret` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `prova_tent` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `purchase_orders` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL |
| `push_subscriptions` | enabled | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: user_id = auth.uid() OR public.is_tenant_admin(tenant_id, auth.uid()) | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: user_id = auth.uid() | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: user_id = auth.uid() | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: user_id = auth.uid() |
| `quality_inspections` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | public: (tenant_id = public.effective_tenant_id())<br>authenticated: inspector_id = auth.uid() | public: (tenant_id = public.effective_tenant_id())<br>authenticated: inspector_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'admin') |
| `query_telemetry` | enabled | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: user_id = auth.uid() | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: user_id = auth.uid() | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `r6` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `rastreamento_historico` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: operador_id = auth.uid() | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `recebimentos` | enabled | authenticated: true | authenticated: true | authenticated: true | — |
| `receiving_items` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL |
| `receivings` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL |
| `recuperacao_materiais` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `regras_ponto_pedido` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: true | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `relatorios_agendados` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `reorder_suggestions` | enabled | authenticated: ((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(aut<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: ((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(aut<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | authenticated: ((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(aut<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | authenticated: ((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(aut<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') |
| `role_permissions` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `romaneio_itens` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR EXISTS ( SELECT 1 FROM public.romaneios  | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `romaneios` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR responsavel_id = auth.uid() | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `saved_filters` | enabled | public: (tenant_id = public.effective_tenant_id())<br>public: auth.uid() = user_id OR is_shared = true<br>authenticated: auth.uid() = user_id<br>authenticated: is_shared = true | public: (tenant_id = public.effective_tenant_id())<br>public: auth.uid() = user_id<br>authenticated: auth.uid() = user_id | public: (tenant_id = public.effective_tenant_id())<br>public: auth.uid() = user_id<br>authenticated: auth.uid() = user_id | public: (tenant_id = public.effective_tenant_id())<br>public: auth.uid() = user_id<br>authenticated: auth.uid() = user_id |
| `serial_numbers` | enabled | authenticated: true<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR publi<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') or has_role(auth.uid(), 'operador') | authenticated: (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') |
| `setores_checkpoint` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `setores_tempos` | enabled | authenticated: tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id() | — | — | — |
| `setores_tempos_historico` | enabled | authenticated: tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id() | — | — | — |
| `shipments` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: tenant_id = effective_tenant_id() AND ( has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_ | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') |
| `stock_alerts` | enabled | authenticated: ((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(aut<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: ((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(aut<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | authenticated: ((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(aut<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') | authenticated: ((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(aut<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') |
| `stock_movements` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supe<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() IS NOT NULL | authenticated: public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated, anon: false |
| `stock_reservations` | enabled | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' | public: auth.role() = 'authenticated' |
| `streaks_historico` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() = user_id | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `streaks_usuarios` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() = user_id OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |
| `suppliers` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) or has_role((select auth.uid()), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) or has_role((select auth.uid()), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role((select auth.uid()), 'admin'::app_role) |
| `system_settings` | enabled | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() AND public.has_role(auth.uid(), 'admin')<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: tenant_id = public.effective_tenant_id() |
| `tarefas` | enabled | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: public.tarefas_pode('ler', responsavel_id, criado_por_id, time_id) | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: criado_por_id = public.tarefas_meu_colaborador_id() and regra_id is null and conclusao = 'manual' and (chave_idempotencia is  | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')<br>authenticated: operador_id = auth.uid()<br>authenticated: public.tarefas_pode('editar', responsavel_id, criado_por_id, time_id) | authenticated: ((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_rol<br>public: (tenant_id = public.effective_tenant_id())<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') |
| `tenant_members` | enabled | supabase_auth_admin: true<br>authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: user_id = auth.uid() OR public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin')<br>authenticated: public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | authenticated: tenant_id = public.effective_tenant_id()<br>authenticated: public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin') |
| `tenants` | enabled | authenticated: public.is_tenant_member(id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | — | authenticated: public.is_tenant_admin(id, auth.uid()) OR public.has_role(auth.uid(), 'admin') | — |
| `triagem_reprovacoes` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')<br>authenticated: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() | authenticated: EXISTS ( SELECT 1 FROM public.eventos_triagem t WHERE t.id = triagem_id AND t.operador_id = auth.uid() AND t.data_fim IS NULL<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')<br>authenticated: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')<br>authenticated: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() | authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')<br>authenticated: tenant_id IS NULL OR tenant_id = public.effective_tenant_id() |
| `triagens` | enabled | authenticated: true | authenticated: true | authenticated: true | — |
| `trocas_devolucoes` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: aberto_por = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) | public: (tenant_id = public.effective_tenant_id())<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id())<br>authenticated: public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') | public: (tenant_id = public.effective_tenant_id()) |
| `user_devices` | enabled | authenticated: auth.uid() = user_id<br>authenticated: auth.uid() = user_id | authenticated: auth.uid() = user_id | authenticated: auth.uid() = user_id | authenticated: auth.uid() = user_id |
| `user_roles` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: (select auth.uid()) = user_id OR public.has_role((select auth.uid()), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() OR user_id = (select auth.uid()) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) AND ( tenant_id = public.effective_tenant_id() OR ( tenant_id IS NULL A<br>authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) AND tenant_id = public.effective_tenant_id()<br>authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) AND tenant_id = public.effective_tenant_id()<br>authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: tenant_id = public.effective_tenant_id() |
| `volume_movimentos` | enabled | authenticated: tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id() | authenticated: tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id() | — | — |
| `volumes` | enabled | authenticated: tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()<br>authenticated: tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id() | authenticated: tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id() | authenticated: tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id() | authenticated: tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id() |
| `webauthn_challenges` | enabled | authenticated: (( SELECT auth.uid() AS uid) = user_id)<br>authenticated: (auth.uid() = user_id) AND (expires_at > now())<br>service_role: true | authenticated: (( SELECT auth.uid() AS uid) = user_id)<br>service_role: true | service_role: true | authenticated: (( SELECT auth.uid() AS uid) = user_id)<br>service_role: true |
| `webhook_events` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | — | — | — |
| `xp_historico` | enabled | public: (tenant_id = public.effective_tenant_id())<br>authenticated: auth.uid() = user_id | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) | public: (tenant_id = public.effective_tenant_id()) |

> `—` com RLS ligado = ninguém além de service_role. `sem RLS` = qualquer chave anon lê/escreve tudo.

## Onde o RLS é IGNORADO (service_role) — 405 arquivo(s)

- `docs/banco/aplicadas-sem-arquivo/20261202160000_WEBHOOK_events.sql`
- `docs/banco/aplicadas-sem-arquivo/20261210030000_OBS_watchdog_cron_alerta_26h.sql`
- `docs/banco/aplicadas-sem-arquivo/20261214023000_SEC090_integration_logs_leitura_admin.sql`
- `refs/edges-arquivadas/batch-import/index.ts`
- `scripts/ai-context/cenarios.mjs`
- `scripts/ai-context/gerar.unit.mjs`
- `scripts/ci/pg-bootstrap.sql`
- `scripts/db-audit/aplicar-pendentes.mjs`
- `scripts/db-audit/aplicar-pendentes.test.mjs`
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
- `src/hooks/useMalhaEventos.ts`
- `src/hooks/useWebhookEvents.ts`
- `src/pages/Automacoes.tsx`
- `supabase/functions/_shared/auth.ts`
- `supabase/functions/_shared/auth_test.ts`
- `supabase/functions/_shared/bulk.ts`
- `supabase/functions/_shared/bulk_test.ts`
- `supabase/functions/_shared/credencial-config.test.ts`
- `supabase/functions/_shared/distribuicaoTarefas.ts`
- `supabase/functions/_shared/escopo-tenant.ts`
- `supabase/functions/_shared/escopo-tenant_test.ts`
- `supabase/functions/_shared/promo-tarefas/bancoSupabase.ts`
- `supabase/functions/_shared/promo-tarefas/eventos.ts`
- `supabase/functions/_shared/schemas.ts`
- `supabase/functions/_shared/testing/contrato_universal_test.ts`
- `supabase/functions/_shared/testing/envio_pedido_test.ts`
- `supabase/functions/_shared/testing/movimentacao_papel_test.ts`
- `supabase/functions/_shared/testing/papel_tarefas_pedidos_test.ts`
- `supabase/functions/_shared/url-guard.ts`
- `supabase/functions/abc-analysis/index.ts`
- `supabase/functions/adjust-inventory/index.ts`
- `supabase/functions/admin-convidar-usuario/index.ts`
- `supabase/functions/agv-dispatch/index.ts`
- `supabase/functions/alert-expiration/index.ts`
- `supabase/functions/alert-monitor/index.ts`
- `supabase/functions/alert-pending-orders/index.ts`
- `supabase/functions/alert-quality/index.ts`
- `supabase/functions/alert-sla-breach/index.ts`
- `supabase/functions/alert-stock-low/alerta-repetido_test.ts`
- `supabase/functions/alert-stock-low/index.ts`
- `supabase/functions/alerta-divergencia-fornecedor/index.ts`
- `supabase/functions/analytics/index.ts`
- `supabase/functions/audit-log/index.ts`
- `supabase/functions/auth-login/index.ts`
- `supabase/functions/auth-session-list/index.ts`
- `supabase/functions/backend-health/index.ts`
- `supabase/functions/backup-database/index.ts`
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
- `supabase/functions/eventos-despachante/index.ts`
- `supabase/functions/eventos-inbox/index.ts`
- `supabase/functions/eventos-painel/index.ts`
- `supabase/functions/export-data/index.ts`
- `supabase/functions/external-db-bridge/index.ts`
- `supabase/functions/function-slots/index.ts`
- `supabase/functions/generate-pdf-report/index.ts`
- `supabase/functions/generate-pick-list/index.ts`
- `supabase/functions/gerar-desafios-diarios/index.ts`
- `supabase/functions/grant-xp/index.ts`
- `supabase/functions/grant-xp/index_test.ts`
- `supabase/functions/health-check/index.ts`
- `supabase/functions/import-data/index.ts`
- `supabase/functions/import-products/index.ts`
- `supabase/functions/integration-amazon/index.ts`
- `supabase/functions/integration-credenciais/index.ts`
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
- `supabase/functions/nfe-correct/index.ts`
- `supabase/functions/nfe-import/index.ts`
- `supabase/functions/nfe-manifest/index.ts`
- `supabase/functions/nfe-validate/index.ts`
- `supabase/functions/notification-push/index.ts`
- `supabase/functions/notification-whatsapp/index.ts`
- `supabase/functions/notifications/index.ts`
- `supabase/functions/notify-slack/index.ts`
- `supabase/functions/notify-user/index.ts`
- `supabase/functions/packing-cancel/index.ts`
- `supabase/functions/packing-confirm/index.ts`
- `supabase/functions/packing-repack/index.ts`
- `supabase/functions/packing-split/index.ts`
- `supabase/functions/packing-start/index.ts`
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
- `supabase/functions/produtos-sync/contract.test.ts`
- `supabase/functions/produtos-sync/index.ts`
- `supabase/functions/push-notification/index.ts`
- `supabase/functions/push-subscribe/index.ts`
- `supabase/functions/quality-inspection/index.ts`
- `supabase/functions/queue-add/index.ts`
- `supabase/functions/queue-job/index.ts`
- `supabase/functions/queue-process/index.ts`
- `supabase/functions/queue-retry/index.ts`
- `supabase/functions/rate-limit/index.ts`
- … +255 (lista completa em `context.json`)

## Funções SQL `SECURITY DEFINER` (rodam com privilégio do dono, ignoram RLS)

- `a2_publica_ocorrencia_aberta`
- `a3_publica_recebimento_conferido`
- `aceitar_contagem_ciclica`
- `adicionar_xp`
- `ajustar_saldo_posicao`
- `aplicar_ajuste_estoque`
- `aplicar_aprovacao_movimentacao`
- `armazenagem_saldo_na_origem`
- `attach_user_to_default_tenant`
- `audit_sensitive_row_change`
- `audit_trigger_func`
- `calcular_giro_mensal`
- `calculate_lockout_duration`
- `cancelar_onda_separacao`
- `cancelar_tarefa_armazenagem`
- `cancelar_tarefa_picking`
- `check_db_alert_thresholds`
- `check_login_lockout`
- `collect_challenge_reward`
- `compras_sem_lote`
- `concluir_conferencia_lote`
- `concluir_tarefa_armazenagem`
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
- `evento_inbox_ao_receber`
- `evento_inbox_processar`
- `eventos_cron_valido`
- `eventos_destino_ativar`
- `eventos_destino_salvar`
- `eventos_finalizar`
- `eventos_publicar`
- `eventos_receber`
- `eventos_reenfileirar`
- `eventos_reenviar_janela`
- `eventos_reprocessar_entrada`
- `eventos_reprocessar_sem_tratador`
- `eventos_republicar_sem_destino`
- `eventos_reservar_lote`
- `eventos_rota_testar`
- `eventos_segredo_destino`
- `eventos_tratador_do_sistema`
- `fechar_execute_anon_funcao_nova`
- `fn_romaneio_item_lote_exclusivo`
- `get_automacoes_saude`
- `get_backend_health`
- `get_dashboard_metrics`
- `get_entity_history`
- `get_multi_warehouse_dashboard`
- `get_user_role`
- `guarda_reconferencia_do_lote`
- `handle_new_user`
- `has_role`
- `has_role_v2`
- `import_nfe`
- `incrementar_metrica_dashboard`
- `indicadores_360_estoki`
- `informar_nota_lote`
- `iniciar_onda_separacao`
- `iniciar_tarefa_picking`
- `inspecionar_recebimento`
- `integration_configuracao_trocou_destino`
- `integration_credencial_ler`
- `integration_credencial_salvar`
- `is_tenant_admin`
- `is_tenant_member`
- `log_audit_event`
- `log_posicao_status_change`
- `lote_previsto_de_compra_emitida`
- `lotes_da_nota`
- `marcar_lote_inspecao_rejeitada`
- `mfa_backup_codigo_consumir`
- `mfa_backup_codigos_gravar`
- `mfa_codigos_backup_contar`
- `move_stock`
- `mover_status_devolucao`
- `pode_movimentar_estoque`
- `posicao_retorno_devolucao`
- `processar_evento_recebido`
- `publicar_ocorrencia_aberta`
- `publicar_ocorrencia_aberta_da_ocorrencia`
- `publicar_ocorrencia_da_triagem`
- `publicar_recebimento_conferido`
- `publicar_triagem_ok`
- `pular_item_picking`
- `push_subscriptions_definir_unidade`
- `rastreamento_registrar_movimento`
- `reabrir_nota_importada`
- `recalcular_giro_mensal`
- `record_failed_login`
- `refresh_dashboard_materialized_views`
- `registrar_checkin_diario`
- `registrar_chegada_lote`
- `registrar_devolucao`
- `registrar_movimentacao_produto`
- `registrar_versao_entidade`
- `release_expired_reservations`
- `reorder_gravar_historico`
- `reorder_registrar_decisao`
- `reprocessar_evento_recebido`
- `reset_login_attempts`
- `resetar_operacoes_wms`
- `restore_entity_version`
- `revogar_sessoes_usuario`
- `sessoes_do_usuario`
- `setores_tempos_guarda_historico`
- `sincronizar_onda_separacao`
- `sync_member_role_to_user_roles`
- `sync_posicao_status_por_saldo`
- `tg_estoque_posicao_fill_tenant`
- `tg_ocorrencia_aberta_da_ocorrencia`
- `tg_ocorrencia_corrigida`
- `tg_rastreamento_fill_tenant`
- `tg_triagem_avisa_reprovacao`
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
- `valida_lote_unico_romaneio_ativo`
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
- `auth-login`
- `webauthn-auth-options`
- `webauthn-auth-verify`
- `webauthn-register-options`
- `webhook-handler`
- `webhook-receiver`
- `carrier-webhooks`
- `shipping-track-webhook`
- `stripe-webhook`
- `webhook-replay`
- `webauthn-register-verify`
- `eventos-inbox`
- `eventos-despachante`
- `tarefas-api`
- `tarefas-inbox`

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
| grant | anon | all | `effective_tenant_id`, `current_tenant_id`, `default_tenant_id`, `is_tenant_admin`, `is_tenant_member` |
| grant | anon | maintain | `integration_logs`, `pagamentos`, `system_settings` |
| grant | anon | select | `system_settings` |
| grant | anon | select,maintain | `gamificacao_usuarios`, `streaks_usuarios`, `agv_devices`, `agv_missions`, `ajustes_estoque`, `alertas_config`, `alertas_historico`, `analytics_events`, `aprovacoes_movimentacao`, `armazens`, `audit_log`, `categorias`, `checkpoints_zona`, `clientes`, `comprovantes_entrega` … +70 |
| grant | anon | select,references,trigger,maintain | `webhook_events` |
| grant | anon, authenticated, service_role | execute | `indicadores_360_estoki`, `indicadores_360_estoki`, `indicadores_360_estoki` |
| grant | authenticated | all | `aceitar_contagem_ciclica`, `effective_tenant_id`, `ajustar_saldo_posicao`, `aplicar_ajuste_estoque`, `aplicar_aprovacao_movimentacao`, `attach_user_to_default_tenant`, `audit_sensitive_row_change`, `cancelar_onda_separacao`, `cancelar_tarefa_picking`, `check_db_alert_thresholds`, `collect_challenge_reward`, `concluir_tarefa_picking`, `concluir_triagem`, `confirmar_armazenamento`, `current_tenant_id` … +54 |
| grant | authenticated | execute | `import_nfe`, `log_audit_event`, `valida_lotes_romaneio_ativacao`, `registrar_tempo_triagem`, `concluir_conferencia_lote`, `import_nfe`, `lotes_da_nota`, `registrar_chegada_lote`, `informar_nota_lote`, `reabrir_nota_importada`, `cancelar_tarefa_armazenagem`, `armazenagem_saldo_na_origem`, `iniciar_ciclo_inventario`, `compras_sem_lote`, `compras_sem_lote` … +59 |
| grant | authenticated | insert | `audit_log` |
| grant | authenticated | insert, select | `prova_ret` |
| grant | authenticated | insert, update | `setores_tempos` |
| grant | authenticated | insert, update, delete | `feature_flags` |
| grant | authenticated | select | `cadastros_contatos`, `cadastros_parceiros`, `colaboradores_espelho`, `entity_versions`, `integration_logs`, `job_queue`, `login_logs`, `produtos_sync_estado`, `webhook_events`, `webhook_events`, `webhook_events`, `historico_reposicao`, `tarefa_feriados`, `tarefa_motivos_cancelamento`, `tarefas_kit` … +27 |
| grant | authenticated | select, insert | `tarefa_checklist`, `tarefa_comentarios`, `tarefa_anexos`, `volume_movimentos`, `tarefa_checklist`, `tarefa_comentarios`, `tarefa_anexos`, `entity_versions`, `setores_checkpoint`, `tarefa_checklist`, `tarefa_comentarios`, `tarefa_anexos` |
| grant | authenticated | select, insert, update | `push_subscriptions`, `volumes`, `presentes_catalogo`, `job_queue`, `inventario_config`, `alertas_config`, `recuperacao_materiais`, `convites_usuario` |
| grant | authenticated | select, insert, update, delete | `suppliers`, `reorder_suggestions`, `stock_alerts`, `integration_configuracoes`, `push_subscriptions`, `integration_configuracoes`, `tenant_members`, `agv_devices`, `agv_missions`, `shipments`, `triagem_reprovacoes`, `suppliers`, `reorder_suggestions`, `stock_alerts` |
| grant | authenticated | select,insert | `audit_log` |
| grant | authenticated | select,insert,delete,update | `gamificacao_usuarios`, `streaks_usuarios`, `agv_devices`, `agv_missions`, `ajustes_estoque`, `alertas_config`, `alertas_historico`, `analytics_events`, `aprovacoes_movimentacao`, `armazens`, `categorias`, `checkpoints_zona`, `clientes`, `comprovantes_entrega`, `conquistas_definicoes` … +71 |
| grant | authenticated | select,insert,update | `lot_movements`, `stock_movements` |
| grant | authenticated, anon, service_role | execute | `default_tenant_id`, `effective_tenant_id`, `effective_tenant_id` |
| grant | authenticated, service_role | execute | `publicar_triagem_ok`, `acesso_auditar`, `acesso_meu_time_id`, `tarefas_meu_colaborador_id`, `tarefas_pode`, `tarefas_pode_mudar_prazo`, `tarefas_eh_dia_util`, `tarefas_prazo_horas_uteis`, `tarefas_horas_uteis_entre`, `tarefas_feriados_do_espelho`, `tarefas_dia_util`, `tarefas_proximo_dia_util`, `tarefas_ultimo_dia_util_ate`, `tarefas_andar_dias_uteis`, `tarefas_somar_dias_uteis` … +150 |
| grant | authenticated, service_role | select | `pedidos_esperados` |
| grant | service_role | all | `aceitar_contagem_ciclica`, `effective_tenant_id`, `gamificacao_usuarios`, `adicionar_xp`, `ajustar_saldo_posicao`, `aplicar_ajuste_estoque`, `aplicar_aprovacao_movimentacao`, `attach_user_to_default_tenant`, `audit_sensitive_row_change`, `cancelar_onda_separacao`, `cancelar_tarefa_picking`, `check_db_alert_thresholds`, `check_login_lockout`, `collect_challenge_reward`, `concluir_tarefa_picking` … +216 |
| grant | service_role | execute | `valida_lotes_romaneio_ativacao`, `eventos_publicar`, `eventos_reservar_lote`, `eventos_finalizar`, `eventos_receber`, `eventos_reenfileirar`, `eventos_reprocessar_entrada`, `eventos_reenviar_janela`, `reprocessar_evento_recebido`, `webhook_event_registrar`, `webhook_event_marcar_processado`, `publicar_ocorrencia_aberta`, `publicar_ocorrencia_aberta_da_ocorrencia`, `publicar_recebimento_conferido`, `eventos_publicar` … +201 |
| grant | service_role | select | `evento_fila_saude`, `evento_fila_saude`, `evento_fila_motivos`, `evento_rota_saude`, `evento_rota_entrada`, `evento_fila_saude`, `evento_fila_motivos`, `evento_inbox_sem_tratador`, `evento_rota_saude`, `evento_rota_entrada`, `tarefa_inbox_sem_tratador`, `evento_fila_saude`, `evento_fila_motivos`, `evento_fila_saude`, `evento_fila_motivos` … +17 |
| grant | service_role | select, insert, update | `contratos_produzidos`, `contratos_produzidos`, `contratos_produzidos`, `contratos_produzidos`, `contratos_produzidos`, `contratos_produzidos` |
| grant | service_role | select, insert, update, delete | `webhook_events`, `integration_configuracoes`, `integration_credenciais`, `integration_configuracoes`, `integration_credenciais` |
| grant | service_role | usage | `evento_publicacao_falha_id_seq`, `evento_publicacao_falha_id_seq`, `evento_publicacao_falha_id_seq`, `acesso_auditoria_id_seq`, `evento_publicacao_falha_id_seq`, `evento_publicacao_falha_id_seq`, `acesso_auditoria_id_seq`, `evento_publicacao_falha_id_seq`, `acesso_auditoria_id_seq`, `evento_publicacao_falha_id_seq` |
| grant | supabase_auth_admin | all | `custom_access_token_hook` |
| grant | supabase_auth_admin | select | `tenant_members` |
| revoke | PUBLIC | all | `aceitar_contagem_ciclica`, `effective_tenant_id`, `adicionar_xp`, `ajustar_saldo_posicao`, `aplicar_ajuste_estoque`, `aplicar_aprovacao_movimentacao`, `attach_user_to_default_tenant`, `audit_sensitive_row_change`, `cancelar_onda_separacao`, `cancelar_tarefa_picking`, `check_db_alert_thresholds`, `check_login_lockout`, `collect_challenge_reward`, `concluir_tarefa_picking`, `concluir_triagem` … +121 |
| revoke | PUBLIC | execute | `valida_lotes_romaneio_ativacao`, `incrementar_metrica_dashboard`, `descontar_pontos`, `log_audit_event`, `log_posicao_status_change`, `move_stock`, `trigger_atualizar_desafios`, `trigger_notificacao_recebimento`, `trigger_atualizar_conquistas`, `trigger_xp_triagem_completa`, `aplicar_ajuste_estoque`, `registrar_checkin_diario`, `reset_login_attempts`, `adicionar_xp`, `check_login_lockout` … +31 |
| revoke | PUBLIC, anon | all | `publicar_triagem_ok`, `alcada_baixa_perda`, `atualizar_previsao_chegada`, `sincronizar_onda_separacao`, `log_audit_event`, `collect_challenge_reward`, `transferir_estoque`, `calcular_giro_mensal`, `recalcular_giro_mensal`, `has_role`, `get_user_role`, `has_role_v2`, `get_current_user_permissions`, `get_current_user_permissions`, `log_audit_event` … +21 |
| revoke | PUBLIC, anon | execute | `registrar_checkin_diario`, `collect_challenge_reward`, `collect_challenge_reward`, `registrar_checkin_diario`, `transferir_estoque`, `move_stock`, `incrementar_metrica_dashboard`, `log_audit_event`, `validate_ean13`, `get_backend_health`, `descontar_pontos`, `fechar_execute_anon_funcao_nova` |
| revoke | PUBLIC, anon, authenticated | all | `evento_inbox_erros`, `lote_previsto_de_compra_emitida`, `processar_evento_recebido`, `evento_inbox_ao_receber`, `reprocessar_evento_recebido`, `publicar_ocorrencia_aberta_da_ocorrencia`, `tg_ocorrencia_aberta_da_ocorrencia`, `tg_ocorrencia_aberta_da_ocorrencia`, `calcular_giro_mensal`, `recalcular_giro_mensal`, `volume_movimento_exige_bipe`, `setores_tempos_guarda_historico`, `ocorrencias_perda_calcula_alcada`, `tg_gamificacao_fill_tenant`, `rastreamento_registrar_movimento` … +7 |
| revoke | PUBLIC, anon, authenticated | execute | `adicionar_xp`, `handle_new_user`, `handle_triagem_completion`, `aplicar_ajuste_estoque`, `log_posicao_status_change`, `trigger_atualizar_conquistas`, `trigger_atualizar_desafios`, `trigger_notificacao_recebimento`, `trigger_xp_tarefa_completa`, `trigger_xp_triagem_completa`, `increment_version`, `update_updated_at_column`, `update_gamificacao_updated_at`, `adicionar_xp`, `descontar_pontos` … +13 |
| revoke | anon | all | `import_nfe`, `webhook_events`, `webhook_events`, `webhook_event_registrar`, `webhook_event_marcar_processado`, `import_nfe`, `integration_configuracoes`, `integration_credenciais`, `integration_configuracoes`, `integration_credenciais`, `import_nfe`, `import_nfe`, `entity_versions`, `registrar_versao_entidade`, `restore_entity_version` … +17 |
| revoke | anon | execute | `valida_lotes_romaneio_ativacao`, `public`, `valida_lote_unico_romaneio_ativo`, `valida_lotes_romaneio_ativacao` |
| revoke | anon | select | `integration_logs`, `public` |
| revoke | anon | usage | `public` |
| revoke | anon, authenticated | all | `arquivo`, `evento_publicacao_falha_id_seq`, `evento_publicacao_falha_id_seq`, `evento_publicacao_falha_id_seq`, `historico_reposicao`, `push_subscriptions`, `acesso_auditoria_id_seq`, `tarefa_feriados`, `tarefa_ferias`, `tarefa_motivos_cancelamento`, `indicadores_360_chaves`, `notificar_destinatarios_do_lote`, `trigger_notificacao_recebimento`, `evento_publicacao_falha_id_seq`, `evento_publicacao_falha_id_seq` … +18 |
| revoke | anon, authenticated | execute | `adicionar_xp`, `descontar_pontos`, `incrementar_metrica_dashboard`, `aplicar_ajuste_estoque`, `trigger_atualizar_desafios`, `trigger_atualizar_conquistas`, `trigger_xp_triagem_completa`, `trigger_xp_tarefa_completa`, `trigger_notificacao_recebimento`, `log_posicao_status_change`, `handle_new_user`, `reset_login_attempts`, `record_failed_login`, `check_login_lockout` |
| revoke | anon, authenticated | insert, update, delete, truncate | `job_queue` |
| revoke | anon, authenticated, PUBLIC | all | `mv_audit_daily`, `mv_alertas_severidade`, `mv_notificacoes_tipo` |
| revoke | authenticated | all | `integration_credenciais`, `integration_credenciais`, `entity_versions`, `registrar_versao_entidade`, `tocar_feature_flag`, `transferir_estoque` |
| revoke | authenticated | delete | `stock_movements`, `lot_movements` |
| revoke | authenticated | execute | `check_login_lockout`, `record_failed_login`, `reset_login_attempts`, `incrementar_metrica_dashboard`, `transferir_estoque`, `get_user_role`, `has_role_v2`, `get_backend_health`, `transferir_estoque` |
| revoke | authenticated | insert, update, delete | `integration_logs` |
| revoke | authenticated | truncate, trigger, references, insert, update, delete | `webhook_events` |
| revoke | authenticated | update | `acesso_usuario`, `acesso_usuario`, `acesso_usuario`, `acesso_usuario` |
| revoke | authenticated, anon | insert, update, delete, truncate | `audit_log`, `login_logs` |
| revoke | authenticated, anon, PUBLIC | execute | `has_role`, `has_role_v2`, `get_user_role`, `get_current_user_permissions` |
| revoke | public | all | `webhook_event_registrar`, `webhook_event_marcar_processado`, `tarefas_pode_configurar`, `tarefas_regra_salvar`, `tarefas_regra_remover`, `tarefas_robo_salvar`, `tarefas_robo_ligar`, `tarefas_pode_configurar_algum`, `tarefas_pode_aprovar_aviso`, `tarefas_modelo_aviso_salvar`, `tarefas_modelo_aviso_aprovar`, `tarefas_modelo_aviso_ligar`, `indicadores_360_estoki`, `indicadores_360_estoki`, `tarefas_pode_configurar` … +25 |
| revoke | public, anon | all | `concluir_conferencia_lote`, `acesso_auditar`, `acesso_meu_time_id`, `tarefas_meu_colaborador_id`, `tarefas_pode`, `tarefas_pode_mudar_prazo`, `tarefas_eh_dia_util`, `tarefas_prazo_horas_uteis`, `tarefas_horas_uteis_entre`, `tarefas_feriados_do_espelho`, `tarefas_dia_util`, `tarefas_proximo_dia_util`, `tarefas_ultimo_dia_util_ate`, `tarefas_andar_dias_uteis`, `tarefas_somar_dias_uteis` … +89 |
| revoke | public, anon | execute | `descontar_pontos`, `descontar_pontos` |
| revoke | public, anon, authenticated | all | `eventos_publicar`, `eventos_reservar_lote`, `eventos_finalizar`, `eventos_receber`, `eventos_reenfileirar`, `eventos_reprocessar_entrada`, `eventos_reenviar_janela`, `evento_fila_saude`, `publicar_ocorrencia_aberta`, `a2_publica_ocorrencia_aberta`, `publicar_recebimento_conferido`, `a3_publica_recebimento_conferido`, `eventos_publicar`, `eventos_reservar_lote`, `eventos_finalizar` … +255 |
| revoke | public, anon, authenticated | execute | `check_login_lockout`, `record_failed_login`, `reset_login_attempts`, `check_login_lockout`, `record_failed_login`, `reset_login_attempts`, `adicionar_xp`, `incrementar_metrica_dashboard`, `get_user_role`, `check_login_lockout`, `record_failed_login`, `reset_login_attempts`, `adicionar_xp`, `incrementar_metrica_dashboard`, `get_user_role` |
| revoke | public, anon, authenticated, service_role | all | `pode_movimentar_estoque`, `integration_configuracao_trocou_destino`, `numero_da_nota`, `travar_nota`, `comparar_nota`, `fechar_compra_pela_nota`, `registrar_ocorrencia_resolvida`, `ocorrencia_ja_resolvida`, `registrar_ocorrencia_resolvida`, `pedidos_esperados`, `registrar_pedido_formalizado` |

## Riscos de acesso detectados

| Tabela | Problema | Arquivos |
|---|---|---|
| `integration_configuracoes` | RLS ligado sem nenhuma política → só service_role acessa |  |
| `integration_credenciais` | RLS ligado sem nenhuma política → só service_role acessa |  |
| `setores_tempos` | front faz UPDATE mas nenhuma política RLS permite UPDATE → vai falhar/retornar vazio para usuários | `src/features/wms/services/temposService.ts` |

## Multi-tenancy

- Chave de tenant: **`tenant_id`** presente em 89 tabela(s): `gamificacao_usuarios`, `streaks_usuarios`, `agv_devices`, `agv_missions`, `ajustes_estoque`, `alertas_config`, `alertas_historico`, `aprovacoes_movimentacao`, `armazens`, `audit_log`, `cadastros_contatos`, `cadastros_parceiros`, `categorias`, `checkpoints_zona`, `clientes`, `comprovantes_entrega`, `conquistas_definicoes`, `conquistas_usuarios`, `custodia_transferencias`, `desafios_diarios`, `desafios_usuarios`, `entity_versions`, `estoque_posicao`, `eventos_picking`, `eventos_triagem`, `fornecedor_scores`, `gamificacao_loja`, `gamificacao_transacoes`, `inspecoes_qualidade`, `integration_logs`, `inventario_ciclos`, `inventario_config`, `inventario_contagens`, `inventory_lots`, `locations`, `lot_movements`, `lotes`, `mestres_sync_estado`, `metas_kpi`, `metricas_dashboard`, `metricas_operacionais`, `notificacoes`, `nfe_documents`, `nfe_items`, `ocorrencias_perda`, `ondas_separacao`, `order_items`, `orders`, `pagamentos`, `posicao_status_log`, `posicoes_estoque`, `produtos`, `purchase_orders`, `quality_inspections`, `rastreamento_historico`, `receiving_items`, `receivings`, `recuperacao_materiais`, `regras_ponto_pedido`, `relatorios_agendados`, `reorder_suggestions`, `romaneio_itens`, `romaneios`, `saved_filters`, `serial_numbers`, `setores_checkpoint`, `shipments`, `stock_alerts`, `stock_movements`, `streaks_historico`, `suppliers`, `system_settings`, `tarefas`, `tenant_members`, `triagem_reprovacoes`, `trocas_devolucoes`, `user_roles`, `xp_historico`, `arquivo.products`, `historico_reposicao`, `integration_configuracoes`, `integration_credenciais`, `push_subscriptions`, `pedidos_esperados`, `volumes`, `volume_movimentos`, `setores_tempos`, `setores_tempos_historico`, `products`
- Cobertura: 64% das tabelas. Tabelas SEM a chave (verificar isolamento): `analytics_events`, `colaboradores_espelho`, `convites_usuario`, `db_health_snapshots`, `feature_flags`, `geo_whitelist`, `ip_whitelist`, `job_queue`, `passkey_credentials`, `password_reset_requests`, `permissions`, `produtos_sync_estado`, `query_telemetry`, `user_devices`, `webauthn_challenges`, `webhook_events`, `evento_destinos`, `outbox`, `outbox_entregas`, `evento_inbox`, `evento_publicacao_falha`, `evento_inbox_erros`, `contratos_produzidos`, `notifications`, `inventory_counts`, `inventory_count_items`, `stock_reservations`, `recebimentos`, `triagens`, `chave_mestra_registro`, `chave_mestra_alvo`, `n1`, `n2`, `n4`, `r6`, `prova_ante`, `prova_ret`, `prova_tent`, `prova_kit`, `evento_fila_saude`, `mv_alertas_severidade`, `mv_notificacoes_tipo`

## Soft delete (registros 'apagados' continuam na tabela — filtre!)

| Tabela | Coluna |
|---|---|
| `agv_devices` | `ativo` |
| `alertas_config` | `ativo` |
| `armazens` | `ativo` |
| `cadastros_contatos` | `ativo` |
| `cadastros_parceiros` | `ativo` |
| `categorias` | `ativo` |
| `clientes` | `ativo` |
| `colaboradores_espelho` | `ativo` |
| `conquistas_definicoes` | `ativo` |
| `desafios_diarios` | `ativo` |
| `feature_flags` | `active` |
| `gamificacao_loja` | `ativo` |
| `geo_whitelist` | `is_active` |
| `ip_whitelist` | `is_active` |
| `metas_kpi` | `ativo` |
| `produtos` | `ativo` |
| `regras_ponto_pedido` | `ativo` |
| `relatorios_agendados` | `ativo` |
| `tenants` | `ativo` |
| `arquivo.products` | `active` |
| `evento_destinos` | `ativo` |
| `integration_configuracoes` | `ativo` |
| `push_subscriptions` | `ativo` |
| `setores_tempos` | `ativo` |
| `evento_fila_saude` | `ativo` |

## Auditoria (colunas de rastreio)

| Tabela | Colunas |
|---|---|
| `gamificacao_usuarios` | `created_at`, `updated_at` |
| `streaks_usuarios` | `created_at`, `updated_at` |
| `agv_devices` | `created_at`, `updated_at` |
| `agv_missions` | `created_at`, `updated_at` |
| `ajustes_estoque` | `created_at`, `updated_at` |
| `alertas_config` | `created_at`, `updated_at` |
| `alertas_historico` | `created_at`, `updated_at` |
| `aprovacoes_movimentacao` | `created_at`, `updated_at` |
| `armazens` | `created_at`, `updated_at` |
| `audit_log` | `created_at` |
| `cadastros_contatos` | `created_at`, `updated_at` |
| `cadastros_parceiros` | `created_at`, `updated_at` |
| `categorias` | `created_at`, `updated_at` |
| `checkpoints_zona` | `created_at` |
| `clientes` | `created_at`, `updated_at` |
| `colaboradores_espelho` | `created_at`, `updated_at` |
| `comprovantes_entrega` | `created_at`, `updated_at` |
| `conquistas_definicoes` | `created_at` |
| `conquistas_usuarios` | `created_at`, `updated_at` |
| `convites_usuario` | `criado_em` |
| `custodia_transferencias` | `created_at` |
| `db_health_snapshots` | `created_at` |
| `desafios_diarios` | `created_at` |
| `desafios_usuarios` | `created_at`, `updated_at` |
| `estoque_posicao` | `created_at`, `updated_at` |
| `eventos_picking` | `created_at` |
| `eventos_triagem` | `created_at`, `updated_at` |
| `feature_flags` | `updated_at`, `updated_by` |
| `fornecedor_scores` | `created_at`, `updated_at` |
| `gamificacao_loja` | `created_at` |
| `geo_whitelist` | `created_at`, `created_by` |
| `inspecoes_qualidade` | `created_at` |
| `integration_logs` | `created_at` |
| `inventario_ciclos` | `created_at`, `updated_at` |
| `inventario_config` | `updated_at`, `updated_by` |
| `inventario_contagens` | `created_at`, `updated_at` |
| `inventory_lots` | `created_at` |
| `ip_whitelist` | `created_at`, `created_by` |
| `job_queue` | `created_at`, `created_by`, `updated_at` |
| `locations` | `created_at`, `updated_at` |
| `login_attempts` | `created_at`, `updated_at` |
| `login_logs` | `created_at` |
| `lot_movements` | `created_at` |
| `lotes` | `created_at`, `updated_at` |
| `mestres_sync_estado` | `created_at`, `updated_at` |
| `metas_kpi` | `created_at`, `updated_at` |
| `metricas_dashboard` | `created_at`, `updated_at` |
| `metricas_operacionais` | `created_at`, `updated_at` |
| `notificacoes` | `created_at` |
| `nfe_documents` | `created_at`, `updated_at` |
| `nfe_items` | `created_at` |
| `ocorrencias_perda` | `created_at`, `updated_at` |
| `ondas_separacao` | `created_at`, `updated_at` |
| `order_items` | `created_at` |
| `orders` | `created_at`, `updated_at` |
| `pagamentos` | `created_at`, `updated_at` |
| `passkey_credentials` | `created_at` |
| `password_reset_requests` | `created_at`, `updated_at` |
| `permissions` | `created_at` |
| `posicao_status_log` | `created_at` |
| `posicoes_estoque` | `created_at`, `updated_at` |
| `produtos` | `created_at`, `updated_at` |
| `produtos_sync_estado` | `created_at`, `updated_at` |
| `profiles` | `created_at`, `updated_at` |
| `purchase_orders` | `created_at`, `updated_at` |
| `quality_inspections` | `created_at`, `updated_at` |
| `query_telemetry` | `created_at` |
| `rastreamento_historico` | `created_at` |
| `receiving_items` | `created_at` |
| `receivings` | `created_at`, `updated_at` |
| `recuperacao_materiais` | `created_at` |
| `regras_ponto_pedido` | `created_at`, `updated_at` |
| `relatorios_agendados` | `created_at`, `criado_por`, `updated_at` |
| `reorder_suggestions` | `created_at` |
| `romaneio_itens` | `created_at` |
| `romaneios` | `created_at`, `updated_at` |
| `saved_filters` | `created_at`, `updated_at` |
| `serial_numbers` | `created_at`, `updated_at` |
| `setores_checkpoint` | `created_at` |
| `shipments` | `created_at`, `updated_at` |
| `stock_alerts` | `created_at` |
| `stock_movements` | `created_at` |
| `streaks_historico` | `created_at` |
| `suppliers` | `created_at`, `updated_at` |
| `system_settings` | `created_at`, `updated_at`, `updated_by` |
| `tarefas` | `created_at`, `updated_at` |
| `tenant_members` | `created_at` |
| `tenants` | `created_at`, `updated_at` |
| `triagem_reprovacoes` | `created_at` |
| `trocas_devolucoes` | `created_at`, `updated_at` |
| `user_devices` | `created_at` |
| `user_roles` | `created_at` |
| `webauthn_challenges` | `created_at` |
| `webhook_events` | `created_at` |
| `xp_historico` | `created_at` |
| `arquivo.products` | `created_at`, `updated_at` |
| `evento_destinos` | `criado_em` |
| `evento_publicacao_falha` | `criado_em` |
| `contratos_produzidos` | `criado_em` |
| `historico_reposicao` | `criado_em` |
| `integration_configuracoes` | `atualizado_em`, `criado_em` |
| `integration_credenciais` | `atualizado_em` |
| `push_subscriptions` | `created_at`, `updated_at` |
| `pedidos_esperados` | `atualizado_em` |
| `volumes` | `created_at`, `criado_por`, `updated_at` |
| `volume_movimentos` | `created_at` |
| `setores_tempos` | `updated_at`, `updated_by` |
| `notifications` | `created_at` |
| `inventory_counts` | `created_at`, `created_by` |
| `inventory_count_items` | `created_at` |
| `import_logs` | `created_at` |
| `recebimentos` | `created_at`, `updated_at` |
| `triagens` | `created_at`, `updated_at` |
| `products` | `created_at`, `updated_at` |
| `chave_mestra_registro` | `criado_em` |
| `chave_mestra_alvo` | `criado_em` |

## Dados pessoais / sensíveis (LGPD — cuidado em logs, exports, prompts de IA)

| Tabela | Coluna |
|---|---|
| `armazens` | `endereco` |
| `armazens` | `cep` |
| `audit_log` | `ip_address` |
| `cadastros_contatos` | `email` |
| `cadastros_contatos` | `telefone` |
| `cadastros_contatos` | `celular` |
| `clientes` | `email` |
| `clientes` | `telefone` |
| `clientes` | `endereco` |
| `clientes` | `cep` |
| `colaboradores_espelho` | `cpf` |
| `colaboradores_espelho` | `email` |
| `colaboradores_espelho` | `telefone` |
| `comprovantes_entrega` | `latitude` |
| `comprovantes_entrega` | `longitude` |
| `convites_usuario` | `email` |
| `ip_whitelist` | `ip_address` |
| `login_attempts` | `email` |
| `login_attempts` | `ip_address` |
| `login_logs` | `ip_address` |
| `profiles` | `email` |
| `suppliers` | `email` |
| `user_devices` | `ip_address` |

## Colunas de dinheiro (tipo importa: numeric ✅ / float ❌)

| Tabela | Coluna | Tipo |
|---|---|---|
| `fornecedor_scores` | `total_entregas` | `integer` |
| `gamificacao_loja` | `preco` | `INTEGER` |
| `gamificacao_transacoes` | `valor` | `INTEGER` |
| `inventario_ciclos` | `total_posicoes` | `INTEGER` |
| `metas_kpi` | `valor_meta` | `NUMERIC` |
| `metricas_dashboard` | `valor` | `INTEGER` |
| `metricas_operacionais` | `taxa_aprovacao` | `NUMERIC` |
| `metricas_operacionais` | `taxa_ocupacao` | `NUMERIC` |
| `nfe_documents` | `valor_total` | `DECIMAL(12,` |
| `nfe_documents` | `total_nfe` | `number` |
| `nfe_documents` | `total_products` | `number` |
| `nfe_items` | `valor_unitario` | `DECIMAL(12,` |
| `nfe_items` | `valor_total` | `DECIMAL(12,` |
| `nfe_items` | `total` | `number` |
| `ocorrencias_perda` | `valor_prejuizo` | `NUMERIC` |
| `ondas_separacao` | `total_tarefas` | `INTEGER` |
| `pagamentos` | `valor` | `numeric(14,` |
| `purchase_orders` | `total` | `numeric(14` |
| `romaneios` | `total_volumes` | `INTEGER` |
| `romaneios` | `total_peso_kg` | `NUMERIC` |
| `romaneios` | `total_entregas` | `INTEGER` |
| `trocas_devolucoes` | `valor_unitario` | `NUMERIC` |
| `trocas_devolucoes` | `valor_total` | `NUMERIC` |
| `trocas_devolucoes` | `valor_credito` | `NUMERIC` |
| `import_logs` | `total_records` | `INTEGER` |
| `triagens` | `total_volumes` | `INTEGER` |
| `mv_alertas_severidade` | `total` | `number` |
| `mv_audit_daily` | `total` | `number` |
| `mv_notificacoes_tipo` | `taxa_leitura_pct` | `number` |
