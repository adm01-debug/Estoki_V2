# Gamificação

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 11            | 15       | 0                 | 1                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Componente Card de XP (XPCard.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:542` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Doc continua desatualizada: cita XPCard.tsx inexistente; a função é XPBar.tsx
- **Evidência no HEAD:**
  - ls src/components/gamificacao/: XPCard.tsx não existe; existem AchievementBadge, ConquistasSystem, DesafiosDiarios, PlacarLideres, XPBar etc.
  - grep -rln 'XPCard\|AchievementsList\|Leaderboard' src: zero ocorrências
  - src/pages/Gamificacao.tsx:13 importa XPBar e :103-107 renderiza <XPBar xp level xpForNextLevel> (função equivalente com outro nome)

### M2. Componente Lista de Conquistas (AchievementsList.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:543` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Doc continua apontando arquivo inexistente; equivalente funcional é ConquistasSystem.tsx
  - useConquistas.ts:140-141 só loga erro em console.error (DEV) — erro de carga não chega à UI
- **Evidência no HEAD:**
  - AchievementsList.tsx não existe em src/components/gamificacao/; grep em src: zero ocorrências
  - src/pages/Gamificacao.tsx:15 importa ConquistasSystem (lista equivalente)
  - src/components/gamificacao/ConquistasSystem.tsx:259 agrupa por categoria (retorna null em categoria vazia)

### M3. Componente Ranking (Leaderboard.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:544` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Doc desatualizada (Leaderboard.tsx inexistente; equivalente é PlacarLideres.tsx + placar/)
  - Para operador comum, a policy de conquistas_usuarios só devolve as próprias linhas, então a contagem de conquistas dos outros no ranking (useRanking.ts:57-61) sai zerada — NÃO VERIFICADO em produção (pg_policies)
- **Evidência no HEAD:**
  - Leaderboard.tsx não existe; grep em src: zero ocorrências
  - src/pages/Gamificacao.tsx:18 importa PlacarLideres
  - src/components/gamificacao/PlacarLideres.tsx:57-69 e :162-173 têm estado vazio ('Nenhum participante no ranking ainda')

### M4. Desafios diários

- **Fonte:** `README.md:26 \| README_PT.md:26` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem gatilho automático (cron) para gerar desafios diários
  - Edge sem Zod/withLogging
  - Sem GRANT explícito encontrado em desafios_diarios/desafios_usuarios
- **Evidência no HEAD:**
  - grep -rn "cron.schedule" supabase/migrations/*.sql \| grep -i "desafio\\|gerar": 0 resultados — nenhum cron
  - supabase/functions/gerar-desafios-diarios/index.ts:1-30 (lido): sem Zod, sem withLogging
  - gerar-desafios-diarios só aparece em .github/workflows/deploy-functions.yml:47-48 (deploy, não trigger) e src/pages/admin/SimulationPage.tsx:47-48 (botão admin manual)

### M5. Edge function generate-daily-challenges (Gerar Desafios Diários)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:550` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome divergente da doc (gerar-desafios-diarios)
  - Sem validação Zod e sem withLogging()
  - Sem cron/pg_net: geração depende do front (useDesafiosDiarios.ts:191) ou da página de simulação
  - exigirSessao só exige usuário logado, não papel: qualquer operador dispara a geração/desativação via service_role (index.ts:183,217-221)
  - Templates de desafios hardcoded no código
  - Teste só smoke (supabase/functions/health-check/index.test.ts:97-108)
- **Evidência no HEAD:**
  - supabase/functions/generate-daily-challenges não existe; a função real é supabase/functions/gerar-desafios-diarios/index.ts (270 linhas)
  - gerar-desafios-diarios/index.ts:4 importa exigirSessao e :178-179 recusa chamada sem sessão (401) — entrou em 8874e2a (#296), depois da auditoria antiga
  - gerar-desafios-diarios/index.ts:181 try e :262-268 catch com 500; :193-212 sai cedo se já há desafios do dia (idempotente)

### M6. Feature flag gamification (VITE_ENABLE_GAMIFICATION) default false

- **Fonte:** `docs/estado/EVIDENCIAS.md:461-471` · **Declarado:** dado como parcial · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dois sistemas de flag divergentes continuam coexistindo, nenhum controlando rota/menu de fato
- **Evidência no HEAD:**
  - src/config/environment.ts:59 gamification: import.meta.env.VITE_ENABLE_GAMIFICATION === "true" (default false) — sem mudança
  - src/config/feature-flags.tsx define outro FeatureFlags.gamification (default true em dev); grep getFeatureFlags( em src/ fora de feature-flags.tsx/index.ts: 0 ocorrências — continua sem consumidor real
  - src/routes/featureRoutes.tsx:178-186 rota /gamificacao sem qualquer gate de flag; src/config/menu.ts:37 item de menu sem gate

### M7. Página Dashboard de Gamificação (Gamificacao.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:541` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Erros de useConquistas/useDesafiosDiarios/useStreaks não chegam à UI, só console.error em DEV
  - ConquistasSystem.tsx esconde categoria vazia sem mensagem de vazio geral
- **Evidência no HEAD:**
  - src/routes/featureRoutes.tsx:26 lazy import de @/pages/Gamificacao e :178-186 rota path='gamificacao' com RouteErrorBoundary
  - src/config/menu.ts:37 item 'Gamificação' -> /gamificacao
  - src/pages/Gamificacao.tsx:25-30 agora usa error/refetch de useGamificacao e :43-54 renderiza <ErrorState onRetry> (entrou em cc47353, #250)

### M8. RPC adicionar_xp SECURITY DEFINER valida auth.uid()

- **Fonte:** `.qa-report/execucao-final*.md` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - adicionar_xp continua sem guarda de auth.uid() na 1ª linha do corpo (regra do AGENTS.md); proteção continua só via privilégio REVOKE/GRANT
- **Evidência no HEAD:**
  - supabase/migrations/20251220110629_640f1b8d-95e3-4d8b-8714-04cc69867b4b.sql:217-266 continua sendo a única CREATE OR REPLACE FUNCTION de adicionar_xp (grep confirma); corpo sem auth.uid()
  - supabase/migrations/20261125120000_SEC_guarda_xp_pontos.sql (lido integralmente): o comentário confirma que em 25/11/2026 adicionar_xp ainda era executável por qualquer usuário logado (regressão introduzida por 20261124120000_SEC_revoke_anon_execute.sql); a correção é de novo via REVOKE/GRANT (REVOKE ... FROM PUBLIC, anon, authenticated; GRANT ... TO service_role), não uma guarda no corpo da funçã
  - A mesma migration adiciona guarda interna (auth.uid()) só em descontar_pontos, não em adicionar_xp

### M9. Tabela conquistas_definicoes

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:564 e :1001` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum GRANT explícito em migrations (depende de default privileges do Supabase)
  - RLS/GRANT efetivo em produção NÃO VERIFICADO (pg_policies/information_schema)
- **Evidência no HEAD:**
  - supabase/migrations/20251220110629_640f1b8d-95e3-4d8b-8714-04cc69867b4b.sql:14 CREATE TABLE e :106 ENABLE ROW LEVEL SECURITY
  - supabase/migrations/20260317222315_eba763e3-4ed6-47d3-a81e-978955f1bbee.sql:101-104 troca o SELECT para TO authenticated USING(true) (já existia antes da auditoria antiga; a lacuna 'sem TO authenticated' estava errada)
  - supabase/migrations/20260404160950_95e75722-21d6-45e5-8c81-c795d0514125.sql:62-68 FOR ALL TO authenticated só has_role(admin)

### M10. Tabela conquistas_usuarios

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:565 e :1002` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum GRANT explícito em migrations
  - SELECT só das próprias linhas quebra a contagem de conquistas dos outros no ranking (src/hooks/useRanking.ts:57-61)
  - RLS em produção NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/migrations/20251220110629_640f1b8d-95e3-4d8b-8714-04cc69867b4b.sql:30 CREATE TABLE e :107 ENABLE RLS
  - supabase/migrations/20260317223432_ac2332bc-ab5d-4b8c-a333-61865244f08c.sql:8 DROP POLICY 'Users can manage their own achievements' (FOR ALL) — a fraude citada na auditoria antiga já não existia nas migrations
  - supabase/migrations/20260317223100_2b997bf8-1edb-400c-b958-6ccb2be15c7b.sql:9-12 SELECT TO authenticated só próprio usuário OR admin/supervisor

### M11. Tabela desafios_diarios

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:566 e :1003` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum GRANT explícito em migrations
  - Preenchimento diário segue dependente do front (src/hooks/useDesafiosDiarios.ts:191); sem cron
  - Edge usa service_role (index.ts:183) e aceita qualquer usuário logado, sem checar papel
  - RLS em produção NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/migrations/20251220110629_640f1b8d-95e3-4d8b-8714-04cc69867b4b.sql:66 CREATE TABLE e :110 ENABLE RLS
  - supabase/migrations/20260317222315_eba763e3-4ed6-47d3-a81e-978955f1bbee.sql:137-140 SELECT TO authenticated USING(ativo=true)
  - supabase/migrations/20260404160950_95e75722-21d6-45e5-8c81-c795d0514125.sql:71-77 FOR ALL TO authenticated has_role(admin)

### M12. Tabela desafios_usuarios

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:567 e :1004` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum GRANT explícito em migrations
  - Policy UPDATE deixa o usuário marcar concluido=true/progresso direto e depois coletar XP via collect_challenge_reward (fraude de gamificação)
  - RLS em produção NÃO VERIFICADO (migrations SEC de 27/11 podem não estar aplicadas)
- **Evidência no HEAD:**
  - supabase/migrations/20251220110629_640f1b8d-95e3-4d8b-8714-04cc69867b4b.sql:80-91 CREATE TABLE (progresso, concluido, xp_coletado) e :111 ENABLE RLS
  - supabase/migrations/20260317223432_ac2332bc-ab5d-4b8c-a333-61865244f08c.sql:10 DROP da policy FOR ALL
  - supabase/migrations/20260512154401_e6a926c0-7cb0-4327-8272-cbbcb8030f78.sql:57-60 cria policy FOR UPDATE USING(auth.uid()=user_id) sem WITH CHECK nem restrição de coluna

### M13. Tabela gamificacao_usuarios (XP e níveis)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:563 / :1000` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - Nenhum GRANT explícito para gamificacao_usuarios nas migrations (depende de default privileges do Supabase)
  - src/services/gamificacaoService.ts continua código morto (sem chamador em src/ fora do próprio re-export)
- **Evidência no HEAD:**
  - supabase/migrations/20251220110629_...sql:2 CREATE TABLE gamificacao_usuarios; :105 ENABLE RLS
  - src/components/gamificacao/GamificacaoLoja.tsx:91-94: fallback de UPDATE direto foi REMOVIDO, com comentário explicando que ele bypassava a guarda do banco; agora só lança erro se o RPC descontar_pontos falhar
  - src/services/index.ts:11 ainda reexporta gamificacaoService, mas grep por chamadores fora do próprio service continua vazio

### M14. Tabela xp_historico (histórico de XP ganho)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:570 / :1007` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Ainda nenhum GRANT explícito na tabela
  - Tela /gamificacao ainda não exibe o histórico de XP ao usuário
- **Evidência no HEAD:**
  - supabase/migrations/20251220110629_...sql:94 CREATE TABLE xp_historico
  - mesma migration:217 adicionar_xp insere em xp_historico; :325 chamada por registrar_checkin_diario

### M15. triagem_concluida é evento de gamificação em src/types/gamificacao.ts:19

- **Fonte:** `docs/agentes/regras-dominio.md:32-33` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Literal permanece apenas como tipo TS morto; nenhum produtor emite 'triagem_concluida'
- **Evidência no HEAD:**
  - src/types/gamificacao.ts:19 ainda tem "triagem_concluida" no union type TipoEventoXP
  - grep -rn "triagem_concluida" src/ supabase/migrations/*.sql: única ocorrência é o próprio arquivo de tipos
  - Triggers reais continuam gravando 'triagem' (não 'triagem_concluida'): confirmado no mesmo arquivo de migration citado no achado antigo, sem alteração

### M16. Gamificação sem dados: desafios_usuarios, gamificacao_transacoes, streaks_historico

- **Fonte:** `docs/estado/EVIDENCIAS.md:37-42` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Volume real de dados em produção não verificável sem acesso ao banco (fora do escopo desta auditoria estática)
- **Evidência no HEAD:**
  - Tabelas continuam existindo (migrations de 20251220110629 e 20260512175156, inalteradas)
  - Escritores confirmados ainda no código: src/components/gamificacao/GamificacaoLoja.tsx:80 insert gamificacao_transacoes; src/services/gamificacaoService.ts:110,127 upsert desafios_usuarios; src/hooks/useStreaks.ts:59 lê streaks_historico
  - Causa provável (idx 681, sem cron de geração de desafios) permanece parcial/não resolvida
