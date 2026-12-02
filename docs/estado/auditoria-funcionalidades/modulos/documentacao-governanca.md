# Documentação e governança

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 63            | 34       | 11                | 7                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. .lovable/plan.md 'certified Elite WMS interface' não sustentado

- **Fonte:** `docs/estado/EVIDENCIAS.md:410` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Afirmação de marketing sem certificação ou métrica continua no arquivo, inalterada
- **Evidência no HEAD:**
  - docs/.lovable/plan.md:35 ainda contém 'The system is now a certified Elite WMS interface.' — mesma linha, sem critério mensurável associado

### M2. Arquivo regras.md copiado do template

- **Fonte:** `docs/contexto/regras/manual/README.md:3; TEMPLATE-regras-de-negocio.md:3-4` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Regras de negócio manuais continuam não preenchidas a partir do template
- **Evidência no HEAD:**
  - ls docs/contexto/regras/manual/ retorna apenas README.md e TEMPLATE-regras-de-negocio.md — nenhum regras.md ou arquivo por área

### M3. Caminho sancionado de apply de migration indefinido

- **Fonte:** `docs/agentes/banco.md:127-129` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Decisão do dono sobre o meio de apply de migration continua pendente
  - Nenhum workflow aplica DDL, confirmado de novo no HEAD atual
- **Evidência no HEAD:**
  - docs/agentes/banco.md:126-129 ainda diz 'nenhum workflow aplica DDL... O último passo depende do dono definir o meio (MCP, painel ou db push com --db-url próprio). Não improvise.'
  - grep -rl 'apply_migration\|supabase db push\|CREATE TABLE\|ALTER TABLE' .github/workflows/: nenhum resultado — nenhum workflow aplica DDL

### M4. Certificados QA 'aprovado para publish 10/10' (v1 e v2)

- **Fonte:** `.qa-report/execucao-final.md:38-40 \| .qa-report/execucao-final-v2.md:51-53` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - Os relatórios .qa-report continuam sem nenhuma errata/correção interna.
  - Nenhum pipeline executável reproduz o placar 10/10.
  - Correção à evidência original: verifiquei via github_list_runs_for_workflow (ci.yml, branch main) que a afirmação 'últimas 10+ execuções de 29/11/2026 todas success' é imprecisa — as 2 execuções mais recentes (runs #1266 e #1261, 2026-11-29 16:38 e 16:10) são 'failure'; só a partir da 3ª mais recente (#1258, 15:55) e anteriores é que aparecem todas 'success'. Isso não muda o veredito (a certificação continua sem evidência de execução real), mas o
  - Contagem de edge functions quebradas (52/248) permanece não reconfirmada, conforme docs/agentes/edge-functions.md linha ~18-19 ('medição datada... confirme no código').
- **Evidência no HEAD:**
  - .qa-report/execucao-final.md:40 'Sistema aprovado para publish com placar 10/10 consolidado' — inalterado (data 2026-07-15, git log mostra só um commit irrelevante de bump de dependência tocando o arquivo)
  - .qa-report/execucao-final-v2.md:53 mesma certificação, inalterada
  - .qa-report/execucao-final.md:12 e v2.md:11 'RLS coverage 76/76' — ainda contradito por docs/estado/EVIDENCIAS.md:408 '86' ❌ Refutado (linha inalterada)

### M5. Conclusão: sistema pronto para produção

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:210-220` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Contagem de 21 migrations agora ainda mais vencida (209 reais)
  - 100% cobertura Guards/HOCs/Workers, 273+ stories, 32 schemas Zod e 1.080+ testes continuam NÃO VERIFICADOS; contagem real de arquivos de teste (84) é uma fração do alegado
- **Evidência no HEAD:**
  - docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:210-220 inalterado: ainda lista '21 Migrations SQL', '0 TODOs', '1.080+ testes', 'O sistema está pronto para produção!'
  - ls supabase/migrations \| wc -l = 209 agora (não 21) — divergência cresceu em relação à auditoria antiga (163)
  - ls supabase/functions \| wc -l = 250 agora; find src -name '_.test._' = 84 arquivos de teste — ainda muito distante de '1.080+ testes' citado

### M6. Inventário de src/components, src/hooks e src/features não feito

- **Fonte:** `docs/estado/EVIDENCIAS.md:510-511` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum documento afirma que a auditoria funcionalidade-a-funcionalidade foi concluída; EVIDENCIAS.md continua dizendo explicitamente que não foi feita
  - O novo inventario/ia/* é automático (grafo de import/uso), não substitui análise humana de lógica/corretude por funcionalidade
- **Evidência no HEAD:**
  - docs/estado/EVIDENCIAS.md:512-513 (HEAD 37217c6) — texto idêntico ao citado na auditoria antiga (só deslocou 2 linhas): 'Esta auditoria não está pronta. O inventário funcionalidade-a-funcionalidade de src/components (46.570 linhas), src/hooks (15.212) e src/features (16.398) não foi feito.'
  - Existe inventário ESTRUTURAL automático novo desde 26/11/2026: inventario/ia/componentes.json (620 componentes, 163 órfãos), inventario/ia/hooks.json (305 hooks, com usado_por/tabelas/rpcs/edges/coberto_por_testes), gerado por scripts/ai-context/gerar.mjs — mas é grafo de referências, não a análise de correção por funcionalidade que o texto exige; o próprio EVIDENCIAS.md não foi atualizado para re
  - inventario/estado/rotas.json:8 'hooks_distintos': 73 (antes 68) — ainda é contagem agregada por tela, não auditoria por funcionalidade

### M7. Revisão trimestral do gap analysis (próxima 2026-10-23)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:165` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Revisão trimestral vencida sem execução nem mecanismo de disparo
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:165 — texto idêntico: 'Próxima revisão: 2026-10-23'
  - git log -- docs/SOC2_GAP_ANALYSIS.md mostra único commit 52b02f6 (12/11/2026, importação em massa) — nenhum commit de revisão desde então
  - Hoje é 29/11/2026: a data de revisão (23/10/2026) está mais de um mês vencida, sem nenhum registro de revisão

### M8. Template de regras de negócio (seções 1 a 9) preenchido em regras.md

- **Fonte:** `docs/contexto/regras/manual/TEMPLATE-regras-de-negocio.md:6-27` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - regras.md continua não existindo; 07-REGRAS-DE-NEGOCIO.md também não
- **Evidência no HEAD:**
  - `find docs/contexto/regras -type f` (rodado agora) retorna só manual/README.md e manual/TEMPLATE-regras-de-negocio.md — sem regras.md
  - `git log --oneline 1412962..37217c6 -- docs/contexto/regras/` = 0 commits — nada mudou

### M9. Visão: WMS open-source

- **Fonte:** `docs/ROADMAP.md:3-5` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - mesma contradição entre a visão do ROADMAP (vencido, conforme AGENTS.md) e a licença/README/package.json; nada mudou
- **Evidência no HEAD:**
  - docs/ROADMAP.md:5 ainda 'Construir o melhor sistema WMS open-source do Brasil.' (git log 1412962..HEAD -- docs/ROADMAP.md LICENSE: vazio)
  - LICENSE:1-2 ainda 'ESTOKI WMS — Licença Proprietária ... Todos os direitos reservados.'
  - package.json:3 "private": true

### M10. docs/ROADMAP.md Q1–Q4 2025 vencido / nunca reconciliado

- **Fonte:** `docs/estado/EVIDENCIAS.md:409 \| docs/agentes/regras-dominio.md:95` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - O arquivo ROADMAP.md continua sem aviso de 'vencido' nele mesmo; AGENTS.md (fora do arquivo) é que avisa 'docs/ROADMAP.md está vencido — não use', mas isso não corrige a página nem o link do README
- **Evidência no HEAD:**
  - docs/ROADMAP.md:7,27,34 ainda só tem '## 📅 Q1 2025' / 'Q2 2025' / 'Q3-Q4 2025', nenhum ano 2026
  - docs/ROADMAP.md:11-13 itens '- [ ]' ainda todos desmarcados
  - README.md:108 ainda linka 'Roadmap' para docs/ROADMAP.md sem nenhum aviso de vencido no próprio link ou arquivo

### M11. execucao-final-v4.md '10/10 nenhum gap' refutado

- **Fonte:** `docs/estado/EVIDENCIAS.md:408` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - O relatório .qa-report/execucao-final-v4.md continua sem nenhuma correção ou ressalva interna apontando a refutação documentada em EVIDENCIAS.md
- **Evidência no HEAD:**
  - .qa-report/execucao-final-v4.md:4 ainda '✅ 10/10 mantido — sem novos gaps'; :29 'Nenhum gap crítico ou importante' — inalterado
  - docs/estado/EVIDENCIAS.md:410 ainda mantém a linha de refutação: '10/10 · Nenhum gap crítico ou importante \| .qa-report/execucao-final-v4.md \| 3 achados 🔴 não listados \| ❌ Refutado' — inalterada desde a auditoria base

### M12. .env.example com 19 vars VITE_*

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:48` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - mesmas 4 lacunas do achado antigo: contagem errada (18≠19), VITE_BITRIX com nome errado, VITE_APP_URL e VITE_SUPABASE_PROJECT_ID não mapeadas no código
- **Evidência no HEAD:**
  - grep -c '^VITE_' .env.example = 18 (continuam 18, não 19; git log 1412962..HEAD -- .env.example: vazio)
  - .env.example:30 ainda 'VITE_BITRIX=""' (nome errado); src/config/environment.ts:68-69 continua lendo import.meta.env.VITE_BITRIX24_WEBHOOK_URL, ausente do .env.example
  - VITE_APP_URL (.env.example:11) e VITE_SUPABASE_PROJECT_ID (:6) continuam sem nenhum uso em src (grep -rhoE 'import\.meta\.env\.VITE_[A-Z0-9_]+' src não lista nenhum dos dois)

### M13. Afirmação global: 142 melhorias implementadas

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:4` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Contradição interna 142/117 não corrigida
  - Doc ainda referencia outro repositório
  - Fase 5 (Storybook) ainda não existe de fato, apesar de marcada ✅
- **Evidência no HEAD:**
  - docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:4 ainda afirma 'TODAS AS 142 MELHORIAS IMPLEMENTADAS'
  - mesmo arquivo, tabela de fases (linhas 14-21) ainda soma 117 (11+19+49+6+26+6), mesma contradição 142 vs 117
  - linha 5 ainda referencia o repositório github.com/adm01-debug/estoki (não Estoki_V2)

### M14. Auditoria técnica de riscos (CC3.2)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:36` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Risk register formal (docs/RISK_REGISTER.md) ainda não existe
  - Evidência de qual arquivo é a 'auditoria técnica' continua vaga
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:36 ainda marca CC3.2 como 🟡 'Auditoria técnica ✅; falta risk register formal'
  - mesmo arquivo:161 recomenda criar docs/RISK_REGISTER.md, mas find -iname 'RISK_REGISTER.md' não encontra o arquivo no HEAD
  - ESTADO_ATUAL.md continua sendo o candidato mais próximo de 'auditoria técnica', sem ser citado nominalmente no SOC2_GAP_ANALYSIS.md:36

### M15. Backend Lovable Cloud / Postgres e requisitos Node 20+/npm 10+

- **Fonte:** `README.md:50 \| README_PT.md:50 \| docs/ARCHITECTURE.md:31-32` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Requisito de versão continua só documental, sem engines/.nvmrc/.node-version
  - Se o backend é provisionado via Lovable Cloud continua não verificável estaticamente
- **Evidência no HEAD:**
  - README.md:50 ainda diz 'Requirements: Node.js 20+, npm 10+, a Supabase project (or Lovable Cloud backend)'
  - package.json sem campo "engines" (grep vazio)
  - ls .nvmrc .node-version: ambos ausentes

### M16. Backlog: Edge Functions (Zod + rate-limit + testes), SEO, a11y, cobertura, integrações

- **Fonte:** `.qa-report/simulacao-preventiva.md:22` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Rate-limit ainda em minoria das edge functions
  - Cobertura de teste de edge function ainda ínfima (3/247)
  - Helmet melhorou (7->13) mas ainda está longe de cobrir a maioria das páginas
  - a11y ainda só smoke, não gate de CI
- **Evidência no HEAD:**
  - grep -rl 'rate-limit\|rateLimit' supabase/functions/*/index.ts: 14 funções (mesmo número do achado antigo) de 247 funções no HEAD
  - supabase/functions/tests/ ainda tem só 3 arquivos (abc-analysis_test.ts, simulation_test.ts, webhook-handler_test.ts) para 247 funções
  - grep -rl 'Helmet' src --include=*.tsx: 13 arquivos agora (subiu de 7 no achado antigo), ainda muito abaixo de ~107 páginas

### M17. Bloco # docs: e # nao-e-bug: em cada workflow

- **Fonte:** `docs/estado/scripts-autonomos.md:68-70` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Mesmos 4 workflows (cd, ci, dependency-review, qa) sem bloco algum
  - Mesmos 2 workflows (automation-local, branch-hygiene-audit) com docs: mas sem nao-e-bug:
- **Evidência no HEAD:**
  - cd.yml:1-8, ci.yml:1-7, dependency-review.yml:1-8 e qa.yml:1-8 ainda sem bloco '# docs:'/'# nao-e-bug:' no cabeçalho
  - automation-local.yml:1-5 e branch-hygiene-audit.yml:1-9 ainda têm '# docs:' mas sem '# nao-e-bug:'
  - contexto.yml:1-10, db-manifesto.yml:1-9, inventario-estado.yml:1-7 e notifica-falha-main.yml:1-7 continuam com ambos os blocos completos

### M18. CHANGELOG.md unificado (Keep a Changelog + SemVer)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:49` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - mesmas 3 lacunas: contradição interna, ausência de versão SemVer, desatualizado
- **Evidência no HEAD:**
  - git log 1412962..HEAD -- CHANGELOG.md: vazio
  - CHANGELOG.md:5 ainda só '## [Unreleased]', sem nenhuma versão SemVer lançada
  - CHANGELOG.md:10 ainda diz consolidar docs/history/_, e :26 ('## Histórico') ainda manda voltar para docs/history/_.md — contradição mantida

### M19. CHANGELOG.md unificado consolidando docs/history/*

- **Fonte:** `CHANGELOG.md:10,26 \| docs/SOC2_GAP_ANALYSIS.md:28` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Conteúdo de docs/history/*.md continua não migrado — CHANGELOG.md só aponta para lá, não consolida de fato
  - Sem versões publicadas no CHANGELOG, só [Unreleased]
  - SOC2 CC2.2 continua 🟡
- **Evidência no HEAD:**
  - CHANGELOG.md:10 ainda diz '`CHANGELOG.md` unificado como fonte única de verdade (consolida `docs/history/*`)'
  - CHANGELOG.md:26 ainda só redireciona: 'Entradas anteriores estão consolidadas em `docs/history/*.md`'
  - CHANGELOG.md:5 segue só com '## [Unreleased]', nenhuma versão publicada

### M20. Dimensão do código: 248 edge functions com index.ts, 163 migrations, 38 scripts

- **Fonte:** `docs/estado/EVIDENCIAS.md:10-19` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela numérica de dimensão (scripts/migrations/functions/linhas) em si não foi corrigida, só ganhou ressalva no topo.
  - Linhas/arquivos de src/ (115.860/1.249) não reverificados nesta sessão.
- **Evidência no HEAD:**
  - docs/estado/EVIDENCIAS.md:6 — NOVO desde a auditoria base (confirmado via `git show 1412962:docs/estado/EVIDENCIAS.md`, que NÃO tinha essa linha): '🔄 Atualização 21/11/2026: o estado real medido ... está em docs/pendencias/_linha-de-base.md ... Este arquivo permanece como evidência histórica da auditoria de 16/08/2026.' — a tabela de dimensão agora é explicitamente marcada como histórica, não como
  - A tabela em si (linhas 10-18) continua com os números antigos (38 scripts, 163 migrations, 248 functions) sem correção
  - Contagem real hoje: ls scripts = 54 (não 38); ls supabase/migrations = 209 (não 163); ls supabase/functions/*/index.ts = 247 (próximo de 248)

### M21. Estrutura inspirada em Clean Architecture

- **Fonte:** `docs/ARCHITECTURE.md:175` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem camadas domínio/aplicação/infra separadas
  - UI continua acessando Supabase direto em 21 arquivos de src/components e src/pages
- **Evidência no HEAD:**
  - docs/ARCHITECTURE.md:175 ainda diz 'Estrutura inspirada em Clean Architecture adaptada para Vite + Serverless'
  - src/domain, src/application, src/infrastructure continuam inexistentes (ls falha)
  - grep -rl 'supabase.from(' src/components src/pages agora retorna 21 arquivos (era 18 na auditoria antiga) — violação da camada hook/service persiste e cresceu levemente

### M22. Fluxo em camadas UI → Hook → Supabase → RLS → Cache / hooks customizados e separação de interesses

- **Fonte:** `docs/ARCHITECTURE.md:7-60 \| docs/adr/0001-architecture-overview.md:23` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Padrão predominante continua violado em 21 arquivos (era 18) de src/components e src/pages que consultam Supabase direto
  - RLS em produção continua não verificável estaticamente nesta tarefa
- **Evidência no HEAD:**
  - docs/ARCHITECTURE.md:7-60 e docs/adr/0001-architecture-overview.md:23 inalterados
  - ls src/hooks = 270 entradas (era 286); ls src/services = 27 (era 26); grep -rc 'useQuery\|useMutation' src/hooks soma 109 ocorrências (mesmo número da auditoria antiga); grep -rl '@tanstack/react-query' src = 100 arquivos (era 76)
  - grep -rl 'supabase.from(' src/components src/pages = 21 arquivos (era 18) — violação da camada persiste e cresceu

### M23. Instalação via npm ci

- **Fonte:** `README.md:42-44` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - README ainda com URL/nome de diretório do clone errados
  - Convivência de 3 lockfiles sem packageManager declarado persiste
  - `npm ci` não foi executado nesta verificação (proibido); a evidência indireta do CI aponta para ok, mas não é confirmação local direta
- **Evidência no HEAD:**
  - README.md:41 ainda 'git clone https://github.com/adm01-debug/estoki.git'; :42 'cd estoki'; :43 'npm ci' — URLs/diretório ainda divergem do repo real (adm01-debug/Estoki_V2)
  - package-lock.json, bun.lock e bun.lockb continuam coexistindo (ls -la confirma os três arquivos no HEAD); package.json não declara `packageManager`
  - CI real no GitHub (ver idx 611) está hoje verde nas últimas 10+ execuções em main, o que é evidência forte de que `npm ci` funciona no runner do CI hoje — contradizendo a premissa antiga de 'npm ci quebrado' citada no AGENTS.md (datado de 12/11/2026, anterior ao HEAD)

### M24. Invariante: determinismo (data só no manifest)

- **Fonte:** `docs/estado/scripts-autonomos.md:35-36; inventario/estado/README.md:37-39` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - edges.json continua violando a invariante de determinismo declarada
  - tabelas-uso.json continua sendo gerado pelo script mas não commitado em inventario/estado/
  - README.md do inventário continua afirmando algo que o próprio arquivo edges.json contradiz
- **Evidência no HEAD:**
  - inventario/estado/edges.json ainda começa com '{"gerado_em":"2026-11-26T19:47:29.379Z",...}' — viola a invariante declarada
  - inventario/estado/README.md:44-49 (seção 'Por que rotas.json e edges.json não têm data') ainda afirma que ambos não têm data, contradito pelo arquivo real de edges.json
  - inventario/estado/rotas.json: grep -c gerado_em = 0 (esse arquivo cumpre a invariante)

### M25. Meta 38/38 com 10/10 em Segurança, Performance, RLS, Testes, i18n, SEO, Acessibilidade e CI/CD

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:84` · **Declarado:** dado como parcial · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Meta 38/38 não atingida: item 11 (SAP/TOTVS) permanece '[~]' por depender de credenciais reais de produção
  - Notas '10/10' por categoria continuam sem métrica automatizada e verificável no repositório
  - Item 34 do plano cita baseline 1311, mas o arquivo real (.i18n-hardcoded-baseline.json) já está em 1578 — documentação desatualizada
  - Itens que dependem de migrations aplicadas em produção (ex.: item 38, dashboard multi-filial) não são verificáveis estaticamente
- **Evidência no HEAD:**
  - docs/PLANO_MELHORIAS_2026.md:84 'Meta: 38/38 ✅ mantendo 10/10 ...'
  - grep '^- \[x\]' = 37 (no commit 1412962 eram 31); '^- \[~\]' = 1; '^- \[ \]' = 0
  - docs/PLANO_MELHORIAS_2026.md:22 item 11 SAP/TOTVS segue [~] (Fase 2 pendente de credenciais reais)

### M26. Nenhuma edição preventiva v4 conforme protocolo

- **Fonte:** `.qa-report/execucao-final-v4.md:27-29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Correção à evidência original: NÃO existe em ESTADO_ATUAL.md nenhuma seção 'Atualização 29/11/2026 — fechamento do backlog' citada no achado (grep -rn '29/11/2026' em todo o repo retorna vazio; `wc -l`/headings do arquivo mostram só a seção de 21/11/2026, cujo último commit tocando o arquivo é 4f1a984 de 21/11). Os números '6 crons ativos' e 'RLS 0 de 96' também não estão em ESTADO_ATUAL.md — lá consta '2 crons ativos' (linha 25); os números de 6
  - O relatório .qa-report-v4 continua sem nota/errata própria apontando a contradição histórica.
- **Evidência no HEAD:**
  - .qa-report/execucao-final-v4.md:24-28 — texto não mudou desde antes da auditoria antiga (git log do arquivo mostra só o commit de importação em massa 52b02f6); ainda afirma 'Sem 🔴/🟡 ... Nenhum gap crítico' sem nenhuma correção ou ressalva adicionada ao arquivo
  - Porém a contradição concreta citada (CI 0/8, 52/248 edges quebradas) é da seção HISTÓRICA de 16/08/2026 em ESTADO_ATUAL.md, que o próprio documento marca como superada: ESTADO_ATUAL.md:12-50 ('Atualização 21/11/2026') e :10-33 nova ('Atualização 29/11/2026 — fechamento do backlog') mostram CI real verde (confirmado também via GitHub Actions: runs recentes em main com conclusion=success, ex. run 46

### M27. Nenhuma falha crítica na simulação preventiva

- **Fonte:** `.qa-report/simulacao-preventiva.md:24` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - Mesma correção do item 627: a seção 'Atualização 29/11/2026' citada como evidência não existe em ESTADO_ATUAL.md — só há a de 21/11/2026 (último commit no arquivo: 4f1a984, 21/11).
  - simulacao-preventiva.md continua sem correção/errata própria.
  - Não existe processo que valide esse tipo de relatório contra medição real antes de aceitá-lo como prova.
- **Evidência no HEAD:**
  - .qa-report/simulacao-preventiva.md:24 — texto inalterado desde antes da auditoria (mesmo histórico de git log que o item 627)
  - A contradição original (CI 0/8, 21% edges quebradas) vinha da seção de 16/08/2026 de ESTADO_ATUAL.md, hoje explicitamente superada por duas atualizações (21/11 e 29/11/2026) que mostram CI verde (confirmado via GitHub Actions ao vivo) e a maioria dos riscos ✅ RESOLVIDO

### M28. Onboarding técnico no README

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:20` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Clone/badges ainda citam o repositório errado
  - Ainda manda rodar npm ci, que AGENTS.md declara quebrado
  - Trilha de segurança ainda não existe
- **Evidência no HEAD:**
  - README.md:3-5 — badges continuam apontando para 'adm01-debug/estoki/actions/...' (repo errado)
  - README.md:39-44 — 'git clone https://github.com/adm01-debug/estoki.git', 'cd estoki' e 'npm ci' continuam lá, idênticos
  - docs/SOC2_GAP_ANALYSIS.md:20 — CC1.4 continua 🟡 'Onboarding técnico existe (README); trilha de segurança ausente', texto inalterado

### M29. Ordem arquivo → PR → merge → deploy → aplicar DDL

- **Fonte:** `docs/agentes/banco.md:59-61` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - supabase/schema-manifest.json não existe no HEAD (confirmado, `ls` falha).
  - O workflow de aplicar DDL é pontual (system_settings/picking), não um pipeline genérico para toda migration.
  - main continua sem proteção que force revisão antes de aplicar DDL fora de ordem.
- **Evidência no HEAD:**
  - docs/agentes/banco.md:59-61 e AGENTS.md:91 continuam com o texto idêntico ('Nenhum workflow aplica DDL... é manual')
  - NOVO desde 24/11/2026 (PR #275, commit ff117d9): .github/workflows/migrations-producao.yml, workflow_dispatch com modo=aplicar (exige confirmacao='APLICAR') que roda scripts/db-audit/aplicar-pendentes.mjs e de fato aplica DDL pendente em produção — isso contradiz parcialmente a frase 'nenhum workflow aplica DDL', embora ainda seja 100% manual/gated, não automático por PR/merge
  - Confirmado ao vivo via GitHub API: branch main sem proteção (required_approving_review_count: 0, enforce_admins: false) e 0 rulesets — a falta de enforcement real da ordem continua

### M30. PLANO_MELHORIAS_2026 P0 #5 e #6 concluídos

- **Fonte:** `CHANGELOG.md:20` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - O '76/76' do rls-audit.mjs continua sendo contagem estática de migrations, não do banco real (que tem 96 tabelas)
  - Afirmação de typecheck sem erros continua sem re-execução comprovada nesta sessão
- **Evidência no HEAD:**
  - CHANGELOG.md:20 e docs/PLANO_MELHORIAS_2026.md:13-14 — texto idêntico ('typecheck sem erros; 7/7 budgets' e 'RLS audit 76/76 tabelas')
  - grep 'tabela_insegura_teste' em supabase/migrations/ — ainda 0 ocorrências (confirma que a tabela nunca existiu como migration, igual antes)
  - .qa-report/rls-audit.md (regerado em 28/11/2026) ainda diz 'Tabelas ativas em public: 76' — mas a medição real do banco em ESTADO_ATUAL.md (atualização 29/11/2026) agora diz 96 tabelas, 0 sem RLS — o descompasso estático-vs-real que o achado apontava persiste, só que com números diferentes (76 estático × 96 real, antes era 76 × 86)

### M31. Playbook de rollback documentado

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:12` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum playbook de rollback no repo
  - cd.yml sem rollback; deploy.md:44 e SOC2_GAP_ANALYSIS.md:75 apontam para conteúdo inexistente
  - Procedimento de rollback na Vercel (promote de deployment anterior) não escrito; 0 tags
- **Evidência no HEAD:**
  - docs/PLANO_MELHORIAS_2026.md:12 segue afirmando 'playbook de rollback documentado' no cd.yml
  - git ls-files \| grep -i rollback: vazio (nenhum playbook dedicado)
  - grep -i rollback .github/workflows/cd.yml: nenhuma ocorrência

### M32. README cita stack real: Vitest 3, Capacitor 8, 212/212 Zod, 245 Edge Functions

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:48` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - README nunca atualizado; contagem de funções (247 real vs 245 no texto) e cobertura Zod pelo critério atual (103, não 212) mais distantes do texto do que antes
  - Vitest 3 no README continua contradizendo vitest ^5.1.0 instalado
- **Evidência no HEAD:**
  - git log 1412962..HEAD -- README.md README_PT.md: vazio — nenhum commit tocou esses arquivos; textos intactos ('245 Edge Functions' README.md:11, 'Zod on 212/212' :33, 'Vitest 3' :34 e :60)
  - find supabase/functions -mindepth 2 -maxdepth 2 -name index.ts \| grep -v _shared \| wc -l = 247 (não 245)
  - package.json:221 ainda "vitest": "^5.1.0" (não Vitest 3); package.json:72 "@capacitor/core": "^8.6.0" confere com 'Capacitor 8'

### M33. Registro: scripts/regras_negocio/publish.sh

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:107` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Script standalone mantido sem uso real neste repositório, exatamente como antes
- **Evidência no HEAD:**
  - scripts/regras_negocio/publish.sh ainda existe, executável, 9004 bytes
  - docs/AUTOMACAO_LOCAL.md:107 (linha correspondente na tabela atual) continua: 'Sem chamador literal; manter manual e revisar parâmetros/ambiente antes de executar.'
  - scripts/regras_negocio/README.md — continua afirmando 'publish.sh — publicação genérica ... neste repo não é usado: o job publicar do contexto.yml monta a branch contexto e o índice.'

### M34. Repo adm01-debug/Estoki_V2 privado, main padrão

- **Fonte:** `docs/agentes/github-ci.md:8-10` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Repo continua público com histórico contendo senha de produção em scripts/apply_rls_helper.cjs (não lido/impresso aqui por regra de segredo) — gravidade mantida
- **Evidência no HEAD:**
  - github_get_repo (API ao vivo, agora com acesso ao repo): 'private': false, 'visibility': 'public' — confirma a divergência: repo é PÚBLICO, contra docs/agentes/github-ci.md e AGENTS.md ('privado')
  - github_get_branch_protection em 'main': required_approving_review_count: 0, enforce_admins: false; github_list_rulesets: [] — confirma 'main sem branch protection e sem ruleset', exatamente como o AGENTS.md já afirma
  - default_branch: 'main', homepage: 'https://estoki-v2.vercel.app' — conferem

### M35. Repositório de referência adm01-debug/estoki

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:5` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - README.md e README_PT.md ainda citam o repositório errado (arquivado) para clone e badges de CI/QA/CD — defeito de documentação não corrigido.
- **Evidência no HEAD:**
  - github_get_repo('adm01-debug','estoki') agora responde (sessão tem acesso): repo EXISTE, private: true, archived: true, criado em 2025-12-16 — resolve a incerteza 'NÃO VERIFICADA (403)' do achado antigo
  - README.md:3-5 (badges) e README.md:41 ('git clone https://github.com/adm01-debug/estoki.git') continuam apontando para esse repo arquivado em vez de adm01-debug/Estoki_V2 — o defeito de documentação em si não foi corrigido

### M36. Revisão da allowlist a cada bump de major

- **Fonte:** `docs/SECURITY.md:167; .dep-audit-allowlist.json:2` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Regra continua só textual: nenhum workflow ou script força a revisão a cada bump de major
- **Evidência no HEAD:**
  - grep por 'major\|revis\|expir\|bump' em scripts/dep-audit.mjs — nenhuma ocorrência, igual antes
  - .dep-audit-allowlist.json:2 e docs/SECURITY.md:167 continuam com a mesma frase textual sem mecanismo
  - docs/SECURITY.md:160-167 detalha as entradas (vite, esbuild, zod, basic-ftp, extract-zip) sem qualquer campo de data/expiração ou versão-alvo para disparar revisão

### M37. Roadmap

- **Fonte:** `README.md:108 \| README_PT.md:108` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Conteúdo do roadmap continua em datas 2025, não reconciliado com 2026
- **Evidência no HEAD:**
  - README.md:108 e README_PT.md:108 (lidos agora) ainda linkam docs/ROADMAP.md
  - docs/ROADMAP.md:7 ainda tem seção '## 📅 Q1 2025' (lido agora)
  - AGENTS.md:123 ainda diz '`docs/ROADMAP.md` está vencido — não use.'

### M38. Simulação preventiva Fase 0 sobre backlog de 38 itens

- **Fonte:** `.qa-report/simulacao-preventiva.md:1-3` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Números continuam desatualizados (76 tabelas vs 95 reais hoje; 245 edge functions vs 248 hoje)
- **Evidência no HEAD:**
  - .qa-report/simulacao-preventiva.md:1-24 (lido agora) idêntico ao antigo, inclusive 'RLS coverage ✅ 76/76' e 'Edge Functions com Zod ⚠️ 0/245'
  - `git log --oneline 1412962..37217c6 -- .qa-report/simulacao-preventiva.md` = 0 commits

### M39. Tabela completa de scripts de QA no README

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:48` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - mesmas 3 lacunas do achado antigo: faltam audit:deps:prod e automation:_; qa:all descrito como 'Full local quality gate' sem avisar que não cobre audit:zod/i18n:_; linha de npm test repete 'Vitest 3'
- **Evidência no HEAD:**
  - git log 1412962..HEAD -- README.md: vazio — tabela em README.md:52-67 inalterada
  - package.json:33 'qa:all' ainda = lint && typecheck && test:coverage && build && size && qa:rls && audit:deps (sem audit:zod nem i18n:*)
  - package.json:46 audit:deps:prod e linhas 60-68 (automation:doctor/test/check/heal/nightly/graph/status/install-hooks/uninstall-hooks) continuam fora da tabela do README

### M40. Tabela-resumo das 6 fases (117 itens)

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:13-21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Contradição interna (117 vs 142) permanece; documento aponta para outro repositório (adm01-debug/estoki)
- **Evidência no HEAD:**
  - docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:4 (lido agora) ainda diz 'TODAS AS 142 MELHORIAS IMPLEMENTADAS'; linhas 13-21 somam 117 (11+19+49+6+26+6)
  - `git log --oneline 1412962..37217c6 -- docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md` = 0 commits

### M41. Versão suportada 1.0.x

- **Fonte:** `docs/SECURITY.md:5-7` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Divergência entre versão do pacote (0.0.0) e política de segurança (1.0.x) persiste
- **Evidência no HEAD:**
  - docs/SECURITY.md:5-7 (lido agora) ainda declara tabela com '1.0.x \| ✅'
  - package.json:4 (lido agora) ainda '"version": "0.0.0"'
  - `git tag` (rodado agora) = vazio, nenhuma tag 1.0.x

### M42. rls-audit.md diz 76 tabelas (real 86)

- **Fonte:** `docs/estado/EVIDENCIAS.md:406` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Artefato .qa-report/rls-audit.md continua desatualizado em 76 (script estático não é regenerado e commitado fora do CI)
  - docs/estado/EVIDENCIAS.md não foi atualizado para refletir a contagem real atual (95)
- **Evidência no HEAD:**
  - .qa-report/rls-audit.md:3 ainda diz '76' (lido agora, idêntico)
  - `git log --oneline 1412962..37217c6 -- .qa-report/rls-audit.md` = 0 commits — artefato não mudou desde a auditoria antiga
  - docs/estado/EVIDENCIAS.md:406 (lido agora) ainda refuta '76' contra '86'; arquivo teve só 1 commit desde então (não relacionado a essa linha)

### M43. summary.md desatualizado e regenerado

- **Fonte:** `.qa-report/simulacao-preventiva.md:21` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Arquivo commitado não foi regenerado desde a auditoria antiga; continua com 76 tabelas
- **Evidência no HEAD:**
  - .qa-report/summary.md:17 (lido agora) ainda diz '- Tabelas ativas em `public`: **76**'; linha 11 ainda 'npm audit ⏭️ skipped'
  - `git log --oneline 1412962..37217c6 -- .qa-report/summary.md` = 0 commits

### M44. tabelas-uso.json (não versionado)

- **Fonte:** `inventario/estado/README.md:12` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - tabelas-uso.json standalone continua nunca gerado por npm script nem pelo workflow semanal — só manualmente com stdin preenchido.
- **Evidência no HEAD:**
  - package.json:53 (lido agora) ainda 'inventario:edges': 'node scripts/inventario/gerar-repo.mjs < /dev/null' — stdin vazio, nunca gera tabelas-uso.json
  - .github/workflows/inventario-estado.yml linha 'Inventario de edge functions: run: node scripts/inventario/gerar-repo.mjs < /dev/null' (lido agora) — mesmo problema, nenhum caminho real alimenta stdin com nomes de tabela
  - scripts/inventario/gerar-repo.mjs:69-83 (lido agora) só escreve tabelas-uso.json se stdin não-TTY tiver nomes — nunca ocorre nos dois chamadores acima

### M45. Índice de documentação no README com links válidos

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:48` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - mesmas 3 lacunas do achado antigo
- **Evidência no HEAD:**
  - git log 1412962..HEAD -- README.md: vazio
  - README.md:3-5 (badges) e :42 (git clone) ainda apontam para github.com/adm01-debug/estoki; git remote -v confirma origin = https://github.com/adm01-debug/Estoki_V2
  - docs/OBSERVABILIDADE.md (189 linhas) continua fora do índice; só docs/OBSERVABILITY.md (56 linhas) é linkado em README.md:106

### M46. Baseline: 1.222 arquivos em src/

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:63` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Contagem atual (1281) diverge do baseline (1222) e o doc não foi atualizado; valor histórico não confirmável no clone raso
- **Evidência no HEAD:**
  - docs/PLANO_MELHORIAS_2026.md:63 declara 'Arquivos src/ \| 1.222'
  - find src -type f \| wc -l no HEAD 37217c6 = 1281 (git ls-files src = 1281)
  - git rev-parse --is-shallow-repository = true: não dá para reconstruir a contagem na data do baseline

### M47. Conclusão v3: estável, liberado para publicação

- **Fonte:** `.qa-report/execucao-final-v3.md:53` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Relatório continua sem artefato executável/runner que reproduza o placar; depende de estado de produção não re-medido nesta verificação (proibida leitura de produção)
- **Evidência no HEAD:**
  - .qa-report/execucao-final-v3.md:53 'Sistema estável, sem regressões desde v2. Liberado para publicação.' — inalterado
  - .qa-report/execucao-final-v3.md:8 'Fase 1' ainda trata `context canceled` do simulation-test como validado/esperado, sem reabrir a questão
  - git log do arquivo mostra só um commit de bump de dependência (52b02f6), sem alteração de conteúdo

### M48. Escrita somente via MCP GITHUB - MCP - FOREVER (github_push_files)

- **Fonte:** `docs/agentes/github-ci.md:11-14` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Regra de processo não testável sem escrever no repo (vedado nesta verificação) — permanece NÃO VERIFICADO, como antes
- **Evidência no HEAD:**
  - docs/agentes/github-ci.md:11-14 mantém a mesma afirmação: 'Escrita: somente MCP GITHUB - MCP - FOREVER ... O MCP padrão do GitHub devolve 403 em write'
  - mcp__GITHUB_-_MCP_-_FOREVER__github_push_files e também um mcp__github__* (MCP padrão) estão disponíveis nesta sessão; testar o 403 exigiria escrita, proibida nesta tarefa

### M49. Métrica: 0 PRs pendentes

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:173` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Mesma limitação de sempre: é afirmação histórica datada, não pretende refletir o estado atual
- **Evidência no HEAD:**
  - docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:173 e :217 — texto idêntico, documento histórico de 30/12/2024, não tocado desde então (git log mostra só o commit de importação em massa 52b02f6)
  - O número de PRs abertas hoje depende do GitHub no momento da consulta, não é estático no repo

### M50. Scores v4 10/10 (Segurança, Performance, RLS, Índices, Health)

- **Fonte:** `.qa-report/execucao-final-v4.md:31-50` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Score autodeclarado continua sem script/medição reprodutível no repo
- **Evidência no HEAD:**
  - .qa-report/execucao-final-v4.md:33-45 (lido agora) idêntico — tabela 10/10 e 'Certificação 10/10 mantida.' na linha 50
  - `git log --oneline 1412962..37217c6 -- .qa-report/execucao-final-v4.md` = 0 commits — arquivo não mudou

### M51. Sem gaps críticos/importantes; nada a corrigir (v3)

- **Fonte:** `.qa-report/execucao-final-v3.md:29-31` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Afirmação baseada em advisors de produção, não reproduzível pelo repo
- **Evidência no HEAD:**
  - .qa-report/execucao-final-v3.md:29-31 (lido agora) idêntico: 'Nenhum gap crítico ou importante detectado. Nada para corrigir na Fase 4.'
  - `git log --oneline 1412962..37217c6 -- .qa-report/execucao-final-v3.md` = 0 commits

### M52. homepage do repo estoki-v2.vercel.app fora dos domínios Vercel

- **Fonte:** `docs/agentes/deploy.md:15-22` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Depende de configuração externa (GitHub/Vercel) e teste HTTP real, bloqueado nesta sessão — continua não verificável estaticamente, e a contradição em si não foi resolvida
- **Evidência no HEAD:**
  - docs/agentes/deploy.md:14 (linha atual) 'homepage do repo no GitHub \| https://estoki-v2.vercel.app — não consta nos domínios do projeto'
  - docs/agentes/deploy.md:19-21 'Isto é uma contradição não resolvida ... qual é a produção viva hoje é NÃO VERIFICADO'
  - AGENTS.md (seção Serviços, atual) repete a mesma conclusão: 'live: false, últimos deploys BLOCKED: qual é a produção viva é NÃO VERIFICADO e a escolha é do dono'
