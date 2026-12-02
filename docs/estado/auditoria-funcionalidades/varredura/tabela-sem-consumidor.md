# Tabelas sem consumidor

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 11 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 8.

### V1. Multi-tenant no front inexistente: useCurrentTenant é o único leitor de tenant_members/tenants e está morto

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** useUserTenants/useCurrentTenant leem tenant_members com join em tenants (espelhando public.current_tenant_id()). É o único arquivo de src que referencia tenant_members ou tenants, e não tem importador — nenhuma tela mostra/troca tenant.
- **O que falta:**
  - Nenhuma tela mostra ou troca tenant; hook segue sem importador
- **Evidência no HEAD:**
  - src/hooks/useCurrentTenant.ts:17 export function useUserTenants(), :44 useCurrentTenant() ainda existem e leem tenant_members/tenants
  - grep -rln "useCurrentTenant\|useUserTenants" src/ (excluindo o próprio arquivo) → 0 resultados

### V2. Sem UI nem endpoint para criar tenant ou gerenciar membros

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** tenants só tem GRANT SELECT para authenticated e nenhuma policy de INSERT/DELETE. O único tenant é o 'default' do seed. Nenhuma tela ou edge function grava em tenants ou tenant_members. ESTADO_ATUAL.md confirma que a tabela tenants não é acessada.
- **O que falta:**
  - Nenhuma rota em src/routes/*, nenhuma edge function com INSERT/UPDATE em tenants ou tenant_members
  - tenant_members_manage_admin (FOR ALL) já permitia escrita por admin desde a migration original — o bloqueio é só falta de UI/endpoint, como já apontado no achado antigo
- **Evidência no HEAD:**
  - grep -rn "tenant_members\|from(\"tenants\")" src supabase/functions: só src/hooks/useCurrentTenant.ts:23 (SELECT) e os tipos gerados em src/integrations/supabase/types.ts
  - src/pages/admin/SettingsPage.tsx:71 usa 'tenant_id' só como onConflict de upsert de config, não é tela de gestão de tenant/membros
  - supabase/migrations/20261122132000_WMS9_fix_tenant_trigger_e_backfill.sql:1-22 recria o trigger trg_attach_user_default_tenant (que nunca existira em produção) e faz backfill — mas continua sem UI/endpoint de escrita para humano criar tenant ou alterar papel de membro

### V3. Tabela triagens (fila de triagem) só tem seed e nenhum consumidor

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** 20251220114813 cria triagens com enum status_triagem (aguardando, em_triagem, ressalva, conserto, descarte...) e semeia linhas; nenhum .from("triagens") existe em src/ nem em edge functions. A triagem real usa eventos_triagem, que não tem status nem os estados ressalva/conserto/descarte.
- **O que falta:**
  - Nenhum caminho de código usa a tabela triagens; eventos_triagem (a tabela real) não tem status nem os estados ressalva/conserto/descarte
- **Evidência no HEAD:**
  - grep -rn "\.from(\"triagens\")" src/ supabase/functions/ → nenhuma ocorrência (continua sem consumidor)
  - supabase/migrations/20251220114813_create_triagens_table.sql:13-20 enum status_triagem (aguardando, em_triagem, ressalva, conserto, descarte...) continua só na tabela órfã
  - src/services/qualityService.ts:7,29,43 continua usando .from("eventos_triagem")

### V4. audit_logs (plural) sem consumidor após RENAME, e aplicar_ajuste_estoque gravava nela até o fix

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Nenhum código em src/ ou supabase/functions referencia audit_logs. A própria migration 20260712221346:1 reconhece que aplicar_ajuste_estoque escrevia em 'audit_logs (tabela inexistente)'. Os três CREATE de audit_logs continuam no repo como resíduo.
- **O que falta:**
  - Os CREATEs residuais de audit_logs (plural) continuam no repo sem nenhum consumidor; nenhum commit desde 1412962 removeu esse resíduo.
- **Evidência no HEAD:**
  - grep -rn "'audit_logs'" src supabase/functions (fora de types.ts) -> 0 ocorrências, igual a antes
  - supabase/migrations/20260512184350_7521ec5d-dede-4abe-af59-a1a559379106.sql:72 INSERT INTO public.audit_logs — inalterado (git log 1412962..HEAD vazio)
  - supabase/migrations/20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:2,18 redireciona para public.audit_log (singular) — inalterado

### V5. regras_ponto_pedido sem nenhum consumidor nem rotina

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Tabela de regras de ponto de pedido com RLS, mas nenhum código (src ou edge) a lê; nenhuma rotina periódica calcula reposição a partir dela.
- **O que falta:**
  - Nenhum código (src ou edge) lê regras_ponto_pedido; nenhuma rotina periódica calcula reposição a partir dela
- **Evidência no HEAD:**
  - `grep -rln regras_ponto_pedido src/ supabase/functions/ \| grep -v types.ts` → vazio: continua sem nenhum consumidor fora do types.ts gerado
  - supabase/migrations/20251216161138_...sql:56 ainda cria a tabela com RLS, mas nada a lê

### V6. Tabela recebimentos só tem dados de seed; app usa lotes

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A migration de recebimentos insere 4 linhas de exemplo e nenhum código de src/ lê ou grava a tabela (o fluxo usa lotes). Único consumidor é a edge generate-pdf-report. A tabela triagens referencia recebimentos.id, ficando também desligada do fluxo real.
- **O que falta:**
  - Fluxo real de recebimento continua 100% em lotes; recebimentos continua sem nenhum consumidor de escrita/leitura do app
  - Os dois únicos consumidores (generate-pdf-report e backup-database) são só relatório/backup, não o fluxo operacional
- **Evidência no HEAD:**
  - supabase/migrations/20251220114459_create_recebimentos_table.sql:92 INSERT INTO public.recebimentos (seed) continua
  - src/services/receivingService.ts:11,42,57 continua usando .from("lotes")
  - supabase/functions/generate-pdf-report/index.ts:33 .from("recebimentos") continua único consumidor de relatório

### V7. Tabelas criadas sem nenhum consumidor em src/ ou supabase/functions: produtividade_operador, regras_ponto_pedido, inventario_config, setores_checkpoint, recuperacao_materiais, quality_inspections, triagens, inventory_counts e inventory_count_items

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** grep -rnw do nome entre aspas em src/ e supabase/functions (sem types.ts) dá 0 ocorrências para cada uma (triagens só aparece como texto ou union de tipos). Nas migrations também não são usadas por função SQL chamada pelo código, apenas por policies, triggers de updated_at e seed. quality_inspections duplica o conceito de inspecoes_qualidade (20260512191837:1), e triagens duplica eventos_triagem.
- **O que falta:**
  - 5 das 9 tabelas originais (produtividade_operador, regras_ponto_pedido, quality_inspections, inventory_counts, inventory_count_items — mais 'triagens', que só existe como chave de cache) continuam sem consumidor real.
- **Evidência no HEAD:**
  - setores_checkpoint e recuperacao_materiais: src/features/quality/services/consertoService.ts:68,93,128,143,157 agora consulta essas tabelas; consumida por src/pages/SetorConserto.tsx, carregada pela rota real em src/routes/wmsRoutes.tsx:43,334 — commit 7663d53 (#356)
  - inventario_config: src/hooks/useInventarioConfig.ts:70,95,100 agora consulta a tabela; consumida por src/components/inventario/InventarioConfigTab.tsx, usado em src/pages/InventarioCiclico.tsx — commit 1a01222 (#354)
  - triagens: grep confirma que o único uso é como queryKey/string em src/features/quality/hooks/useTriagens.ts:24,39,44 — a consulta real é em 'eventos_triagem' (src/features/quality/hooks/useTriagens.ts:8,24), não na tabela 'triagens'; continua sem consumidor real

### V8. inventario_config: frequência de contagem cíclica e limites de alerta nunca lidos

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** frequencia_zona_a/b/c (7/14/30 dias), alerta_posicao_ociosa_dias e alerta_vencimento_dias pressupõem geração periódica de ciclos/alertas, mas nenhum código lê inventario_config. Contagem cíclica por curva ABC não é programada.
- **O que falta:**
  - frequencia_zona_a/b/c (7/14/30 dias) continuam sem leitor — nenhuma geração automática de ciclos por curva ABC
  - alerta_posicao_ociosa_dias e alerta_vencimento_dias continuam sem leitor fora do CRUD da tela de configuração
- **Evidência no HEAD:**
  - src/hooks/useInventarioConfig.ts:60-97 agora lê/grava inventario_config de verdade (antes a tabela não tinha nenhum consumidor)
  - src/hooks/useInventarioCiclico/index.ts:16-32 agora busca `threshold_divergencia` de inventario_config e usa `divergenciaExcedeTolerancia` para decidir divergência — esse campo passou a ser realmente consumido
  - `grep -rn "frequencia_zona\\|alerta_posicao_ociosa_dias\\|alerta_vencimento_dias" src/ supabase/functions/ --include=*.ts --include=*.tsx \| grep -v __tests__ \| grep -v useInventarioConfig.ts \| grep -v InventarioConfigTab.tsx` → só aparições em src/integrations/supabase/types.ts (tipos gerados): nenhum código de negócio lê esses 5 campos
