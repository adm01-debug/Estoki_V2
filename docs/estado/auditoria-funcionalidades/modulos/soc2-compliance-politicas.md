# SOC 2 e políticas

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 6             | 13       | 23                | 5                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Acesso físico coberto por Supabase (anexar relatório SOC 2)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:62` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum relatório SOC 2 do Supabase anexado ao repo
  - docs/VENDORS.md continua não existindo
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:62 (HEAD atual): 'CC6.4 \| Acesso físico \| ➖ \| Coberto pelo Supabase (SOC 2 vendor) — anexar relatório' — texto idêntico ao da auditoria antiga
  - docs/SOC2_GAP_ANALYSIS.md:89 (HEAD atual) ainda diz 'Vendor list ausente — criar docs/VENDORS.md com SOC 2 report do Supabase, Google, Resend'
  - docs/VENDORS.md: não existe (confirmado por find repo-wide, fora node_modules)

### M2. Board oversight formal (cadência trimestral com founders)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:18` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum documento de governança com cadência trimestral com founders foi criado
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:18 (HEAD atual): 'CC1.2 \| Board oversight \| ❌ \| Gap: sem board formal; documentar cadência trimestral com founders' — inalterado
  - grep -i 'board\|trimestral\|governan' em docs/ não encontra documento de governança/cadência (só referências a 'revisão trimestral' do próprio doc em SOC2_GAP_ANALYSIS.md:165 e a KanbanBoard em src/)

### M3. CODE_OF_CONDUCT.md ausente

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:17` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo CODE_OF_CONDUCT.md continua não existindo
- **Evidência no HEAD:**
  - find repo-wide (fora node_modules) por 'CODE_OF_CONDUCT*' no HEAD 37217c6: nenhum resultado
  - docs/SOC2_GAP_ANALYSIS.md:17 continua 'CODE_OF_CONDUCT.md ausente — criar'

### M4. Canal formal de incidentes (runbook)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:28` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - docs/INCIDENT_RESPONSE.md não existe
  - Sem canal formal com contato, papéis e escalonamento, nem template de post-mortem
- **Evidência no HEAD:**
  - ls docs/INCIDENT_RESPONSE.md no HEAD 37217c6: 'No such type or directory' — continua ausente
  - docs/SOC2_GAP_ANALYSIS.md:30 (CC7.3) e correlatos continuam marcando 🟡 'Runbook ausente — criar docs/INCIDENT_RESPONSE.md'
  - docs/SECURITY.md:62-68 (inspeção indireta via leitura anterior do arquivo) continua só com lista genérica de passos, sem canal/papéis/escalonamento

### M5. Certificação SOC 2

- **Fonte:** `docs/ROADMAP.md:38` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum relatório de auditoria, política escrita ou janela de observação concluída
  - Alegação de marketing 'SOC 2 Compliant' na tela de login persiste sem certificação real
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md ainda só tem roadmap para Type II; linha 165 'Próxima revisão: 2026-10-23' (vencida) sem auditoria realizada
  - docs/SOC2_GAP_ANALYSIS.md:144 — cobertura global declarada ~74%, sem certificação
  - docs/policies/, CODE_OF_CONDUCT.md, docs/RACI.md, docs/VENDORS.md, docs/RISK_REGISTER.md, docs/INCIDENT_RESPONSE.md, docs/POSTMORTEM_TEMPLATE.md, PRIVACY_POLICY.md, TERMS.md: continuam inexistentes (ls falha para todos)

### M6. DPO designado

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:131` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Designação documentada do DPO/encarregado continua não existindo
  - Contato público do encarregado continua ausente
- **Evidência no HEAD:**
  - grep -rn -i '\bdpo\b\|encarregado' --include=*.md . (fora node_modules) no HEAD atual: único resultado é a própria linha de autoafirmação em docs/SOC2_GAP_ANALYSIS.md:131 'P8 \| Monitoramento/enforcement \| ✅ \| DPO + audit log'
  - Nenhum outro documento nomeia encarregado/DPO nem traz canal de contato do titular (LGPD art. 41)

### M7. DR drill trimestral e RTO/RPO documentados

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:101,151` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Documento de RTO/RPO
  - Registro de DR drill executado
  - Agenda/automação trimestral de drill
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:101 continua 'Gap: realizar DR drill trimestral e documentar RTO/RPO' (❌)
  - docs/SOC2_GAP_ANALYSIS.md:151 (roadmap Q2) ainda lista isso como pendente
  - find docs -iname '_drill_' -o -iname '_rto_' -o -iname '_rpo_' não retorna nada; nenhum workflow .github/workflows/*.yml com nome de drill

### M8. Gap SOC 2: DR drill (exercício de recuperação de desastre)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:29` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem runbook de DR, sem RTO/RPO documentados e sem registro de exercício executado
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:101 — A1.3 ainda ❌: 'realizar DR drill trimestral e documentar RTO/RPO'
  - docs/SOC2_GAP_ANALYSIS.md:151 — DR drill ainda previsto só para Q2 do roadmap (não executado)
  - find por _runbook_/_drill_/_disaster_ (fora node_modules): nenhum arquivo encontrado

### M9. Gap SOC 2: políticas escritas

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:29` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma das 6 políticas existe
  - Das ações imediatas do doc, só o security.txt foi executado (e isso já era verdade no audit antigo)
- **Evidência no HEAD:**
  - ls docs/policies falha: 'No such file or directory'
  - docs/SOC2_GAP_ANALYSIS.md:53/158 e :150 — ainda prevê criar docs/policies/ com 6 políticas (ISP, AC, CM, Vendor, IR, BCP) só no Q1 do roadmap, não executado
  - CODE_OF_CONDUCT.md, docs/RACI.md, docs/VENDORS.md, docs/RISK_REGISTER.md, docs/INCIDENT_RESPONSE.md, docs/POSTMORTEM_TEMPLATE.md: todos continuam inexistentes (ls falha para cada um)

### M10. Gap SOC 2: portal do titular LGPD

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:29` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Faltam rota/tela, edge functions data-export e data-erase, docs/PRIVACY_POLICY.md e TERMS.md
  - P2 (modal de consentimento LGPD) e P4 (política de retenção) continuam 🟡 no mesmo tema
- **Evidência no HEAD:**
  - grep -rniE 'lgpd\|titular\|data[-_]subject\|data-export\|data-erase\|direito.*esquecimento' em src/ e supabase/functions/: zero arquivos relevantes
  - find -iname '_lgpd_\|_gdpr_\|_privacy_\|_titular_\|_data-export_\|_data-erase_' (fora node_modules): nada encontrado
  - ls supabase/functions \| grep -iE 'data.export\|data.erase\|lgpd\|privacy': nenhuma edge function com esse nome

### M11. Matriz RACI docs/RACI.md

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:19,159` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - docs/RACI.md não existe
  - docs/VENDORS.md não existe
- **Evidência no HEAD:**
  - ls docs/RACI.md -> No such file or directory
  - docs/SOC2_GAP_ANALYSIS.md:19 ainda diz 'docs/RACI.md ausente — criar matriz RACI (Eng/Sec/Ops)'
  - ls docs/VENDORS.md -> No such file or directory (docs/SOC2_GAP_ANALYSIS.md:89,159 também ainda pendente)

### M12. PII marcado (mem://security/pii-and-data-hardening)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:107` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - Schema formal de classificação de dados (public/internal/confidential/restricted) continua inexistente
  - Referência mem:// permanece não verificável no código
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:107 continua citando 'mem://security/pii-and-data-hardening' (memória externa, não verificável no repo) e 🟡 'falta data classification schema formal'
  - grep -rn 'data_classification\\|classifica' supabase/migrations/ não encontrou coluna/schema formal de classificação de dados (busca feita neste checkout)
  - Nenhum docs/_CLASSIFICACAO_ ou arquivo equivalente novo

### M13. Política de retenção escrita

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:127` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum documento de política de retenção em docs/
  - Job de purga por retenção continua ausente
- **Evidência no HEAD:**
  - ls docs/policies -> No such file or directory
  - docs/SOC2_GAP_ANALYSIS.md:108,127 continuam 'job de retenção pendente' / 'Política de retenção não escrita'

### M14. Políticas escritas em docs/policies/ (ISP, Access Control, Change Mgmt, Vendor, IR, BCP/DR) incl. accountability/audit

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:21,53,150,157` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Pasta docs/policies/ inexistente; nenhuma das 6 políticas escrita
- **Evidência no HEAD:**
  - ls docs/policies -> No such file or directory
  - ls docs/ atual: ARCHITECTURE.md, AUTOMACAO_LOCAL.md, OBSERVABILIDADE.md, OBSERVABILITY.md, PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md, PLANO_200_ETAPAS_UX_NAVEGACAO.md, PLANO_MELHORIAS_2026.md, PLUGIN_SDK.md, ROADMAP.md, SECURITY.md, SOC2_GAP_ANALYSIS.md + subpastas adr/agentes/contexto/estado/history/pendencias/qa — nenhuma pasta policies/
  - docs/SOC2_GAP_ANALYSIS.md:21,53,150,157 continuam marcando as 6 políticas como ausentes/planejadas

### M15. Procedimento/runbook de resposta a incidentes (docs/INCIDENT_RESPONSE.md)

- **Fonte:** `docs/SECURITY.md:63-72 \| docs/SOC2_GAP_ANALYSIS.md:74` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - docs/INCIDENT_RESPONSE.md não existe
  - docs/POSTMORTEM_TEMPLATE.md não existe
- **Evidência no HEAD:**
  - ls docs/INCIDENT_RESPONSE.md docs/POSTMORTEM_TEMPLATE.md -> No such file or directory
  - docs/SOC2_GAP_ANALYSIS.md:74 continua 'Runbook ausente — criar docs/INCIDENT_RESPONSE.md'; :75/:160 idem para post-mortem template
  - docs/SECURITY.md ainda tem só a seção '## Incidentes' genérica (verificado: arquivo existe mas sem docs/INCIDENT_RESPONSE.md dedicado)

### M16. Risk register formal docs/RISK_REGISTER.md

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:36,161` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo docs/RISK_REGISTER.md não existe
  - Threat model documentado (SOC2_GAP_ANALYSIS.md:37) também continua ausente
- **Evidência no HEAD:**
  - ls docs/RISK_REGISTER.md -> No such file or directory
  - docs/SOC2_GAP_ANALYSIS.md:36,161 continuam 'falta risk register formal' / 'Registrar risk register inicial em docs/RISK_REGISTER.md'

### M17. Roadmap Q4: observation window 6 meses, Type I preliminar → Type II

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:153` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum artefato de auditoria SOC 2 no repo; pré-requisitos Q1-Q3 ainda não existem
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:153 ainda descreve só o plano Q4, sem artefato de execução
  - Pré-requisitos Q1-Q3 (docs/policies/, docs/RACI.md, docs/RISK_REGISTER.md, docs/PRIVACY_POLICY.md, docs/TERMS.md) continuam todos ausentes neste checkout (confirmado acima)

### M18. TERMS.md

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:124,152` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - TERMS.md e docs/PRIVACY_POLICY.md continuam inexistentes no repo
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:124 ('Criar docs/PRIVACY_POLICY.md + TERMS.md') e :152 (mesma ação no roadmap Q3) continuam de pé, P1 Notice ainda ❌
  - find/ls na raiz e em docs/ não encontrou TERMS.md nem docs/PRIVACY_POLICY.md

### M19. Template de post-mortem docs/POSTMORTEM_TEMPLATE.md

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:75,160` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo docs/POSTMORTEM_TEMPLATE.md não existe em nenhum lugar do repo
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:75 (CC7.4: 'falta post-mortem template') e :160 ('Criar template de post-mortem em docs/POSTMORTEM_TEMPLATE.md') continuam pedindo a criação
  - find . -iname '_postmortem_' (fora node_modules/.git) não retornou nenhum arquivo

### M20. Threat model documentado

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:37` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum documento de threat model (THREAT_MODEL.md ou seção equivalente) existe em docs/ ou na raiz
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:37 ainda diz 'sem threat model documentado' (CC3.3 = 🟡)
  - find . -iname '_threat_' (fora node_modules/.git) não retornou nenhum arquivo

### M21. Trilha de treinamento de segurança

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:20` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum material ou trilha de treinamento de segurança existe no repo
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:20 ainda diz 'trilha de segurança ausente' (CC1.4 = 🟡)
  - find . -iname '_training_' (fora node_modules/.git) não retornou nenhum arquivo

### M22. Vendor list docs/VENDORS.md com SOC 2 reports

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:89,152,159` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - docs/VENDORS.md continua inexistente; nenhum SOC 2 report de Supabase/Google/Resend anexado
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:89 ('Vendor list ausente — criar docs/VENDORS.md'), :152 e :159 continuam pedindo a criação
  - ls docs/VENDORS.md falhou ('No such file'); find . -iname '_vendor_' não retornou nada

### M23. docs/PRIVACY_POLICY.md

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:124,152` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - docs/PRIVACY_POLICY.md e TERMS.md continuam não existindo
  - Nenhuma rota/página de política de privacidade ou termos na UI
- **Evidência no HEAD:**
  - ls docs/PRIVACY_POLICY.md e TERMS.md no HEAD 37217c6: 'No such file or directory' nos dois
  - find repo-wide (fora node_modules) por '_privacy_' e '_TERMS.md_': nenhum arquivo correspondente
  - docs/SOC2_GAP_ANALYSIS.md:124 (HEAD atual) continua 'P1 \| Notice \| ❌ \| Criar docs/PRIVACY_POLICY.md + TERMS.md'

### M24. Canal de reporte de vulnerabilidade por email

- **Fonte:** `docs/SECURITY.md:9-19` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Domínio ainda inconsistente entre docs/SECURITY.md (.com) e security.txt/LICENSE (.app)
  - Policy/Canonical de security.txt (estoki.app) não batem com o domínio real de produção do CI (estoki-v2.vercel.app)
  - Rotas /security e /security/hall-of-fame continuam sem implementação na UI
  - SECURITY.md continua ausente na raiz/.github para o GitHub exibir nativamente
  - NÃO VERIFICADO: se a caixa de email é monitorada (fora do código)
- **Evidência no HEAD:**
  - public/.well-known/security.txt (HEAD atual): 'Contact: mailto:security@estoki.app', 'Canonical: https://estoki.app/.well-known/security.txt', 'Policy: https://estoki.app/security', 'Acknowledgments: https://estoki.app/security/hall-of-fame' — já não aponta mais para o domínio Lovable 'cart-bloom-connect', e passou a usar o mesmo domínio .app do LICENSE:23
  - docs/SECURITY.md:14 continua 'Envie email para: security@estoki.com' — mismatch de domínio (.com vs .app) persiste entre SECURITY.md e security.txt/LICENSE
  - Policy/Canonical em security.txt ainda apontam para estoki.app, não para o domínio de produção do CI (.github/workflows/cd.yml:51,90 usa https://estoki-v2.vercel.app)

### M25. Checklist: credenciais não expostas no código

- **Fonte:** `docs/SECURITY.md:57` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - docs/SECURITY.md:57 não foi atualizado para refletir a correção no código
  - Nenhum scanner de segredo (gitleaks/trufflehog/etc.) no CI
  - AGENTS.md:18 (HEAD atual) ainda cita a senha exposta como fato presente, desatualizado frente ao commit 4df3f7b
- **Evidência no HEAD:**
  - git log --oneline -- scripts/apply_rls_helper.cjs mostra commit 4df3f7b 'fix(seguranca): remove senha DB exposta + bloqueia webauthn sem JWT (F072/F007/F042) (#191)', datado 2026-11-23, DEPOIS da baseline (1412962, 20/11/2026) e ANTES do HEAD atual (confirmado por git merge-base --is-ancestor nos dois sentidos)
  - Mensagem do commit 4df3f7b: 'F072: scripts/apply_rls_helper.cjs usava URL com senha em texto claro no repositorio. Substituido por DATABASE_URL via .env.'
  - git log -p -- scripts/apply_rls_helper.cjs \| grep -c '^-.*postgresql://' = 1, confirmando remoção de uma linha com string de conexão

### M26. Cobertura SOC 2 global ~74%

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Número sem fórmula de ponderação reproduzível
  - Evidências desatualizadas (contagens de Zod/RLS/edge functions, security.txt, npm audit) continuam erradas e a defasagem cresceu
  - Revisão trimestral prevista para 2026-10-23 continua vencida sem atualização
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:144 — 'Global (média ponderada) ~74%' inalterado
  - docs/SOC2_GAP_ANALYSIS.md:139-143 — percentuais por dimensão (83/70/60/95/55) sem fórmula de ponderação, inalterados
  - docs/SOC2_GAP_ANALYSIS.md:76 e :100 — ainda cita 'Zod 212/212' e 'RLS 76/76' como evidência, mas AGENTS.md (checado neste HEAD) registra 248 edge functions e a contagem real em supabase/functions/ hoje é maior ainda (evidência cresceu mais desatualizada)

### M27. Coleta mínima (email/nome)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:126` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - profiles continua coletando avatar_url e departamento além de email/nome, contradizendo a afirmação 'só o necessário' de docs/SOC2_GAP_ANALYSIS.md:126
  - Continua sem inventário de dados pessoais documentado
- **Evidência no HEAD:**
  - supabase/migrations/20251216141003_be18c84e-38e4-4274-bec8-f15d12e7fefe.sql:5-11 (HEAD atual): CREATE TABLE public.profiles com id, nome, email, created_at, updated_at; :14 ENABLE ROW LEVEL SECURITY
  - supabase/migrations/20260315150034_04742597-2888-4264-9c0f-07418253cc0a.sql:1-3 (HEAD atual): ALTER TABLE public.profiles ADD COLUMN avatar_url, departamento — ainda presente, nenhuma migration posterior remove essas colunas
  - grep -rl 'ALTER TABLE public.profiles\|CREATE TABLE public.profiles' supabase/migrations/ só retorna esses dois arquivos — nada mudou na estrutura de profiles desde a auditoria antiga

### M28. Escopo da análise: produção Lovable Cloud + Edge Functions + repo GitHub

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:3` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Escopo declarado no SOC2_GAP_ANALYSIS.md (Lovable) diverge ainda mais de cd.yml, hoje 100% Vercel
  - docs/agentes/deploy.md:9-11 com citações de linha que não batem mais com cd.yml
  - Produção viva continua NÃO VERIFICADA (sem acesso de rede a nenhum dos domínios nesta sessão)
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:3 continua 'Escopo: produção Lovable Cloud + Edge Functions + repo GitHub'
  - .github/workflows/cd.yml:1 agora se chama 'CD - Deploy Vercel' e não cita Lovable em nenhuma linha (grep -n lovable cd.yml vazio); cd.yml:49-51,81-90,115-117 fazem deploy e smoke test só contra https://estoki-v2.vercel.app
  - docs/agentes/deploy.md:9-11 ainda cita 'cd.yml:56 e cd.yml:77' como prova de hospedagem Lovable, mas cd.yml:56 hoje é 'VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}' e cd.yml:77 é o smoke test do estoki-v2.vercel.app — as citações de linha não provam mais o que afirmam

### M29. Linter Supabase de 17 para 10 WARNs

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:42` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Contagem atual de WARNs em produção (ookjbflsnoefnsixrspc): NÃO VERIFICADO (exige MCP supabase-estoki/linter, não disponível/autorizado nesta sessão)
  - Nenhum workflow executa o linter do Supabase; nada impede regressão acima de 10 WARNs além de revisão manual
  - Regra de regressão de SECURITY.md:108-110 continua só convenção, sem guard automatizado
- **Evidência no HEAD:**
  - docs/SECURITY.md:78-111 — baseline 17→10 ainda documentado, com os 10 WARNs aceitos e a regra de regressão, texto inalterado desde 1412962
  - supabase/migrations/20260726161907_d9e2dad7-6254-4fc2-a1ec-3490475ef55d.sql — arquivo sem commits no intervalo 1412962..HEAD (git log vazio): REVOKEs intactos
  - grep -rn 'linter' .github/workflows/*.yml — nenhum resultado: nenhum workflow roda o linter do Supabase

### M30. SLA formal de resposta a deficiências (CC4.2)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:45` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Só existe SLA automatizado para alertas de Code Scanning; nenhuma política escrita em docs/ (docs/policies/ inexistente) cobre SLA geral de deficiências/incidentes (Sentry, audit log)
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:45 ainda diz 'falta SLA formal de resposta' (CC4.2 = 🟡)
  - scripts/ci/sla-code-scanning.mjs continua existindo, com script unit scripts/ci/sla-code-scanning.unit.mjs ao lado
  - .github/workflows/branch-hygiene-audit.yml continua referenciando a verificação de SLA de Code Scanning

### M31. Secret SUPABASE_ACCESS_TOKEN

- **Fonte:** `docs/estado/scripts-autonomos.md:101` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Resolvido: SUPABASE_MANAGEMENT_TOKEN confirmado cadastrado via API do GitHub (não é mais incerteza)
  - Ainda não verificável estaticamente se a chamada real à Supabase Management API em produção funciona (exige rodar o workflow)
- **Evidência no HEAD:**
  - .github/workflows/inventario-estado.yml:45 agora é 'SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_MANAGEMENT_TOKEN \|\| secrets.SUPABASE_ACCESS_TOKEN }}' (fallback entre dois nomes de secret) — mudou desde a evidência antiga que citava só secrets.SUPABASE_ACCESS_TOKEN direto
  - inventario-estado.yml:43 comenta: 'O secret do repo e SUPABASE_MANAGEMENT_TOKEN; o nome SUPABASE_ACCESS_TOKEN (o que [o script espera]...)' — ou seja, o próprio workflow documenta a divergência de nome, mas sem o secret ainda só gera warning (linha 48-49) em vez de falhar
  - scripts/inventario/gerar-banco.mjs:335,349,358 continuam lendo process.env.SUPABASE_ACCESS_TOKEN

### M32. Sumário de cobertura SOC 2 (Security 83%, A1 70%, C1 60%, PI1 95%, Privacy 55%, global ~74%)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:137-144` · **Declarado:** dado como parcial · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Percentuais seguem sendo estimativa textual sem script/checklist que os calcule
  - docs/policies/, RACI.md, VENDORS.md, POSTMORTEM_TEMPLATE.md, RISK_REGISTER.md, PRIVACY_POLICY.md e TERMS.md continuam inexistentes
  - Documento não foi revisado desde a auditoria antiga (mesmo texto, mesma desatualização do item já feito)
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:137-144 — tabela de percentuais idêntica à da auditoria antiga (Security 83%, A1 70%, C1 60%, PI1 95%, Privacy 55%, Global ~74%)
  - docs/SOC2_GAP_ANALYSIS.md:155-161 ainda lista as 5 ações imediatas pendentes, incluindo item 2 (security.txt) que já existe em public/.well-known/security.txt, mas o documento não foi atualizado para marcá-lo feito
  - docs/policies/, docs/RACI.md, docs/VENDORS.md, docs/POSTMORTEM_TEMPLATE.md, docs/RISK_REGISTER.md confirmados ausentes (ls falhou para todos)

### M33. Tabela audit_log (TODO resolvido)

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:150` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem GRANT explícito sobre audit_log em nenhuma migration
  - Policy permissiva 'System can insert audit_log' (WITH CHECK true, sem TO) nunca é removida por nome — como policies permissivas são OR'd, ela convive com a policy restritiva de 2026-06-19, então o fechamento do INSERT a service_role não está garantido só pelas migrations
  - Migration da policy SELECT depende de tabela 'roles' nunca criada via CREATE TABLE em supabase/migrations — não reproduz em banco limpo; estado real em produção (pg_policies) permanece NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/migrations/20251230000001_create_audit_log_table.sql:4 CREATE TABLE audit_log, :25 ENABLE ROW LEVEL SECURITY, :28 policy SELECT admin (depende de tabela 'roles'), :40-42 policy 'System can insert audit_log' FOR INSERT WITH CHECK (true), sem TO <role>
  - grep em todas as migrations por 'GRANT.*audit_log' não retornou nenhuma linha — continua sem GRANT explícito
  - A policy 'System can insert audit_log' nunca é referenciada em nenhum outro arquivo de migration (grep -l só retorna o arquivo original) — nunca foi dropada; supabase/migrations/20260619183230_f9687bf2-...sql:1-5 só dropa policies de outros nomes ('Users can insert audit logs', 'Authenticated can insert audit logs', 'audit_log_insert', 'Anyone can insert audit logs') antes de criar 'Only service r

### M34. Triggers gravando em audit_log (auditabilidade)

- **Fonte:** `docs/ARCHITECTURE.md:238` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Cobertura de triggers limitada a 3 tabelas na migration principal; afirmação de '100% coberto' não se sustenta para todas as tabelas sensíveis
  - Aplicação em produção NÃO VERIFICADA
- **Evidência no HEAD:**
  - supabase/migrations/20260715174907_1610e522-0ec7-43d5-93ed-38c625a19cb0.sql:2 audit_sensitive_row_change(); :67-79 CREATE TRIGGER em ajustes_estoque, orders, gamificacao_transacoes
  - supabase/migrations/20260715174925_f05c7df1-16ec-4eb2-bede-01d6dd3fb627.sql:1 REVOKE EXECUTE ... FROM PUBLIC, anon, authenticated
  - Outras migrations também inserem em audit_log: 20260513140135, 20260619152035, 20260619152232, 20260712221346 (confirmadas por grep -l)

### M35. `public/.well-known/security.txt` conforme RFC 9116

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:29` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Policy (/security) e Acknowledgments (/security/hall-of-fame) continuam apontando para rotas inexistentes em src/routes (só há /seguranca, página diferente, sem programa de bug bounty)
  - NÃO VERIFICADO: se security@estoki.app existe e se o arquivo é servido em produção (depende de DNS/deploy real)
- **Evidência no HEAD:**
  - public/.well-known/security.txt:4 — Canonical agora é https://estoki.app/.well-known/security.txt (domínio próprio, antes cart-bloom-connect.lovable.app)
  - git log 0b4c930 'fix(seo): canonical e metadados no domínio próprio' — corrigiu security.txt e openapi.json para estoki.app
  - public/.well-known/security.txt:5-6 — Policy e Acknowledgments apontam para https://estoki.app/security e https://estoki.app/security/hall-of-fame

### M36. security.txt para reporte de vulnerabilidades (public/.well-known/security.txt)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:29,150,158 \| README.md:77 \| README_PT.md:77` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Rotas /security e /security/hall-of-fame citadas no security.txt não existem em src/
  - Página pública /status não existe como rota
  - docs/SOC2_GAP_ANALYSIS.md:29 continua tratando o arquivo como inexistente
  - Caixa security@estoki.app não verificável estaticamente
- **Evidência no HEAD:**
  - public/.well-known/security.txt:1-6 hoje usa o domínio próprio: 'Contact: mailto:security@estoki.app', 'Canonical: https://estoki.app/.well-known/security.txt', 'Policy: https://estoki.app/security', 'Acknowledgments: https://estoki.app/security/hall-of-fame' — já não é mais cart-bloom-connect.lovable.app (commit 0b4c930, 'fix(seo): canonical e metadados no domínio próprio, tema único (#260)', con
  - src/components/common/SEO.tsx:11 'const FALLBACK_BASE_URL = "https://estoki.app"' — mesmo domínio do security.txt, resolvendo a divergência de domínios apontada na auditoria antiga
  - Mas grep -rn '"/security"' src/routes/publicRoutes.tsx e em todo src/ não encontra nenhuma rota /security nem /security/hall-of-fame nem /status — os links de Policy/Acknowledgments em security.txt continuam apontando para rotas que não existem no app

### M37. Disclosure apenas a processadores contratados

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:129` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - docs/VENDORS.md continua ausente
  - Contratos/DPA continuam não verificáveis estaticamente a partir do repo
- **Evidência no HEAD:**
  - docs/VENDORS.md continua não existindo (find repo-wide, fora node_modules)
  - docs/SOC2_GAP_ANALYSIS.md:131 (HEAD atual) continua marcando P6 'Disclosure a terceiros' como ✅ 'Apenas processadores contratados', enquanto :89 continua dizendo 'Vendor list ausente' — mesma contradição interna do doc
  - git log -1 --format=%ci -- docs/SOC2_GAP_ANALYSIS.md = 2026-11-12 (antes da baseline de 20/11) — o doc não foi tocado nos 224 commits desde a auditoria antiga

### M38. Evidência SOC 2: PITR (point-in-time recovery)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Nada no repo comprova PITR ligado no projeto Supabase; depende de dado de produção (Management API), não verificável estaticamente
  - Sem registro de teste de restauração
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:76 e :100 — continuam afirmando 'Supabase PITR + backups automáticos' sem link ou evidência commitada
  - scripts/supabase_snapshot/snapshot.py:969-970 — ainda coleta backups_config (pitr_enabled, walg_enabled) via Management API, mas nenhuma saída foi commitada no repo (nenhum _snapshot_.json/*.md encontrado); arquivo foi modificado em 22/11/2026 (git log) mas a lacuna de evidência não commitada persiste
  - src/lib/backup.ts:1-30 — continua só backup em localStorage/export JSON no navegador, sem relação com PITR

### M39. Scanners de segurança / supabase--linter com 4-5 WARN falsos-positivos

- **Fonte:** `.qa-report/execucao-final.md:9; .qa-report/execucao-final-v2.md:14,48; .qa-report/execucao-final-v3.md:20; .qa-report/ex` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Continua sem job de CI que gere a contagem de WARN; os 4 arquivos .qa-report são snapshots estáticos de 2026-07-15, não regenerados nos 224 commits
  - Divergência entre 5 (execucao-final.md), 4 (v2/v3/v4) e 10 (docs/SECURITY.md) persiste sem reconciliação
  - Nota '10/10' continua autodeclarada, sem artefato reproduzível no CI
- **Evidência no HEAD:**
  - .qa-report/execucao-final.md:9 ainda diz '5 findings, todos warn já classificados como falso-positivos' (data 2026-07-15, arquivo não mudou)
  - .qa-report/execucao-final-v2.md:14 e :48 ainda dizem '4 warnings restantes' / 'Confirmar warning count = 4'
  - .qa-report/execucao-final-v3.md:20 e execucao-final-v4.md:17 ainda dizem '4 WARN'

### M40. Secret DESTINO_URL

- **Fonte:** `docs/estado/scripts-autonomos.md:102` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Confirmar no GitHub (Settings > Secrets) se DESTINO_URL está cadastrado; sem isso o cron semanal continua passando verde sem medir nada
- **Evidência no HEAD:**
  - .github/workflows/db-manifesto.yml:53 'DESTINO_URL: ${{ secrets.DESTINO_URL }}'; :56-60 sem o secret o cron (linha 20, '13 6 * * 1') fica verde com '::warning::DESTINO_URL ausente', e só falha (::error) no workflow_dispatch
  - scripts/db-audit/check-catalog-fresh.mjs:127 'validarDestino(process.env.DESTINO_URL, identidadeEsperada)' confirma o consumo
  - Se o secret está cadastrado no GitHub Actions é NÃO VERIFICÁVEL por leitura estática do repo (precisaria da API de secrets do GitHub, que não expõe valor nem existência completa de forma confiável aqui)

### M41. Secret SUPABASE_DB_URL

- **Fonte:** `docs/estado/scripts-autonomos.md:100` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Confirmar no GitHub se SUPABASE_DB_URL está cadastrado e se aponta para ookjbflsnoefnsixrspc
- **Evidência no HEAD:**
  - .github/workflows/contexto.yml:171 'SUPABASE_DB_URL: ${{ secrets.SUPABASE_DB_URL }}'; :174-178 sem o secret o cron (linha 28, '23 */6 * * *') fica verde com warning, só falha no dispatch
  - scripts/supabase_snapshot/snapshot.py:79 lê SUPABASE_DB_URL; :900 'SET default_transaction_read_only = on'; :1709 mensagem de erro se ausente
  - Existência/valor real do secret no GitHub Actions continua NÃO VERIFICÁVEL por leitura estática do repo
