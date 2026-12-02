# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — scripts-operacao

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 1                  | 0        | 10         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F250. F250 — scripts/rls-fix-*.sql abrem profiles e user_roles com USING(true) fora de migration

- **Fonte:** `docs/qa/03-ACHADOS.md:2601` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Os dois .sql soltos continuam em scripts/, sem migration correspondente nem remoção
  - rls-audit.mjs ainda não falha especificamente em missingPolicy (comportamento mantido)
- **Evidência no HEAD:**
  - scripts/rls-fix-users.sql (presente no HEAD) cria 'profiles_select_authenticated' e 'user_roles_select_authenticated' FOR SELECT TO authenticated USING (true)
  - scripts/rls-fix-profile-update.sql (presente no HEAD) cria 'profiles_update_self' FOR UPDATE USING/WITH CHECK (id = auth.uid())
  - grep -rl "profiles_select_authenticated\|user_roles_select_authenticated\|profiles_update_self" supabase/migrations/ → nenhum resultado, confirmando que essas policies não existem em nenhuma migration

### F251. F251 — 23 scripts seed/probe sem pino de projeto e sem guarda de ambiente

- **Fonte:** `docs/qa/03-ACHADOS.md:2611` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 23 scripts valida SUPABASE_PROJECT_REF nem exige SEED_CONFIRMO_PRODUCAO=1
  - Nenhuma guarda de NODE_ENV antes de DELETE em massa
- **Evidência no HEAD:**
  - scripts/seed-aprovacoes.cjs:1-3,15 — createClient(process.env.VITE_SUPABASE_URL, process.env.SERVICE_ROLE_KEY) e .delete().gte('created_at','1900-01-01') sem check de projeto/ambiente
  - scripts/seed-inventario-geral.cjs:1-3,8 — mesmo padrão, apaga inventario_contagens inteira
  - ls scripts/_.cjs confirma os 23 arquivos (17 seed-_.cjs + 6 probe-*.cjs) ainda presentes

### F252. F252 — probe-*.cjs inserem linhas de teste em produção e limpam por valor, não por id

- **Fonte:** `docs/qa/03-ACHADOS.md:2621` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - probe-cols.cjs ainda limpa por valor
  - probe-triagem.cjs ainda não deleta nada
- **Evidência no HEAD:**
  - scripts/probe-cols.cjs:53 — await sb.from(t).delete().eq(col, probe[col]) onde probe[col]='x', apaga qualquer linha com esse valor, não a linha inserida
  - scripts/probe-triagem.cjs:9-18 — insere 3 payloads em eventos_triagem e nunca chama delete
  - scripts/probe-full.cjs:28-38 — insert().select() seguido de delete().eq('id', data[0].id) (esse é o padrão correto, mas os outros não seguem)

### F253. F253 — scripts exigem SERVICE_ROLE_KEY no .env, nome que .env.example proíbe/não declara

- **Fonte:** `docs/qa/03-ACHADOS.md:2631` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nome de variável SERVICE_ROLE_KEY usado pelos 23 scripts segue dessincronizado do .env.example
- **Evidência no HEAD:**
  - .env.example:2 — 'Apenas chaves publicáveis/anon. NUNCA coloque service_role aqui'
  - .env.example:32-34 — SUPABASE_SERVICE_ROLE_KEY só vive nos secrets das Edge Functions, nome diferente de SERVICE_ROLE_KEY
  - scripts/seed-aprovacoes.cjs:1,3 — require('dotenv').config({path:'.env'}) e process.env.SERVICE_ROLE_KEY, nome que não existe no template

### F254. F254 — npm run db:reset/db:migrate/db:seed miram o projeto linkado (produção) sem guarda

- **Fonte:** `docs/qa/03-ACHADOS.md:2641` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Alvos sem renomeação para *:local, sem SUPABASE_DB_URL, sem guarda contra host de produção
  - CLI supabase não fixada em devDependencies
- **Evidência no HEAD:**
  - package.json:39-41 — db:migrate='supabase db push', db:seed='supabase db seed', db:reset='supabase db reset', sem wrapper
  - supabase/config.toml:1 confirma project_id=ookjbflsnoefnsixrspc (projeto oficial/produção)
  - grep '"supabase"' package.json não retorna nada — CLI não está em dependencies/devDependencies

### F392. F392 — dep-audit.mjs sai verde (exit 0) quando a consulta de advisories falha e lê o endpoint de env sem allowlist

- **Fonte:** `docs/qa/03-ACHADOS.md:4088` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum código de saída/relatório distinto para 'auditoria não realizada' vs 'sem achado'
  - NPM_ADVISORY_REGISTRY ainda lido direto do ambiente sem allowlist
- **Evidência no HEAD:**
  - scripts/dep-audit.mjs:16 — `const REGISTRY = process.env.NPM_ADVISORY_REGISTRY ?? "https://registry.npmjs.org";` sem allowlist
  - scripts/dep-audit.mjs:61-63 — `} catch (err) { console.error(...); process.exit(0); // sem rede: não bloqueia o build }` ainda sai 0 em qualquer erro de fetch/HTTP, sem escrever .qa-report/dep-audit.md nesse caminho

### F393. F393 — publish.sh ainda comita/push na branch atual por padrão e GEN_CMD aponta para caminho inexistente

- **Fonte:** `docs/qa/03-ACHADOS.md:4098` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - BRANCH/MODE default continuam permitindo push direto na branch atual sem PR
  - GEN_CMD default aponta para caminho inexistente
  - Script e registro em automation.config.json não foram removidos
- **Evidência no HEAD:**
  - scripts/regras_negocio/publish.sh:18-21 — `BRANCH="${BRANCH:-$(git rev-parse --abbrev-ref HEAD)}"`, `MODE="${MODE:-push}"`, `GEN_CMD="${GEN_CMD:-python3 scripts/ai_context/generate.py --repo . --out $OUT_DIR}"` — defaults inalterados
  - scripts/ai-context/ (ls) contém README.md, cenarios.mjs, gerar.mjs, gerar.unit.mjs — não existe scripts/ai_context/generate.py (underscore); o caminho do GEN_CMD continua quebrado
  - scripts/automation.config.json:487-488 — ainda registra `"files": ["scripts/regras_negocio/publish.sh"], "manual": ["sh", "scripts/regras_negocio/publish.sh"]`

### F394. F394 — Job 'ler banco (somente leitura)' do db-manifesto.yml não força read-only na sessão psql

- **Fonte:** `docs/qa/03-ACHADOS.md:4108` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - psql-safe.mjs/psql-environment.mjs continuam sem injetar PGOPTIONS=-c default_transaction_read_only=on
  - A garantia de 'somente leitura' continua sendo só o conteúdo dos .sql, não um mecanismo
- **Evidência no HEAD:**
  - .github/workflows/db-manifesto.yml:32 — `name: Ler o banco (somente leitura)`; :94-96 chama `node scripts/db-audit/psql-safe.mjs ... -f <catalog\|manifest\|grants-baseline>.sql`
  - scripts/db-audit/psql-safe.mjs (arquivo completo lido) — não define PGOPTIONS nem default_transaction_read_only; só repassa args ao psql via withPsqlEnvironment
  - scripts/db-audit/psql-environment.mjs — `grep -n "read_only\\|PGOPTIONS"` só encontra o mapeamento genérico `['options','PGOPTIONS']`, nenhuma linha que force read-only

### F395. F395 — 26 scripts de banco sem chamador continuam no repo, catalogados como execução manual

- **Fonte:** `docs/qa/03-ACHADOS.md:4118` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Os 26 arquivos específicos do achado não foram removidos
  - Os registros 'legacy' em automation.config.json para esses scripts continuam presentes
- **Evidência no HEAD:**
  - `ls scripts/*.cjs scripts/*.ts \| grep -Ei "seed-\|probe-\|check-eventos-triagem\|apply_rls_helper\|test-db-connection"` ainda lista os 26 arquivos: 17 seed-_.cjs, 6 probe-_.cjs, check-eventos-triagem.cjs, apply_rls_helper.cjs, test-db-connection.ts
  - scripts/automation.config.json — `grep -c '"kind": *"legacy"'` agora retorna 87 (cresceu de 26 para 87), confirmando que o padrão de catalogar código morto como legado manual continua e se expandiu

### F430. F430 — Scripts .cjs dependem de dotenv não declarado em package.json

- **Fonte:** `docs/qa/03-ACHADOS.md:4491` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Declarar dotenv em devDependencies com versão fixa, ou remover/migrar os 25 scripts legados que o usam sem declaração.
- **Evidência no HEAD:**
  - `grep -n "dotenv" package.json` não retorna nada em dependencies/devDependencies
  - package-lock.json:5730 mostra `"dotenv": "^17.4.2"` apenas como entrada de árvore (dependência transitiva), igual ao achado
  - `grep -ln "require('dotenv')" scripts/*.cjs` ainda retorna 25 scripts dependendo do pacote não declarado
