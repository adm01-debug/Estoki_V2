# Auditoria técnica — Estoki V2 (28/11/2026)

> **Nota geral ponderada: 3,7/10.** Base auditada: `main` @ `fb3ee77` (28/11/2026 18:58 BRT).
> Somente leitura: nada foi alterado no repositório nem em produção durante a auditoria.
> Fonte do banco: `inventario/estado/banco.json`, medido em 28/11/2026 21:57 UTC pelo workflow
> "Inventario do estado real" (Management API). Versão navegável (privada):
> https://claude.ai/artifact/5WMSKr8HW8ze3af518kdcf
>
> O prompt de auditoria define 20 dimensões (o título dele diz 22); as 20 foram auditadas.
> Etiquetas usadas: **VIVO** = confirmado em produção no dia · **NÃO VERIFICADO** = sem acesso para
> provar · **DONO** = exige decisão do dono (DDL, CI, segredo, custo).

O sistema compila, passa nos 450 testes e tem RLS em 100% das tabelas. O que derruba a nota está em
três frentes: o repositório está público com credenciais no histórico, existe uma porta aberta de
criação de conta em produção, e os fluxos de estoque (putaway, conferência, movimentação) gravam saldo
sem transação e, em vários pontos, sobrescrevem em vez de somar.

## Verificado e ativo no dia da auditoria

1. **Repositório público com credenciais.** A API do GitHub retorna `"visibility":"public"` (o
   `AGENTS.md` afirma que é privado). A senha do banco de produção esteve em
   `scripts/apply_rls_helper.cjs` de 13/08 a 23/11 (commit `a11a5dc4`, removida em `4df3f7b0`) e
   continua no histórico. `.mcp.json:4` publica a URL do gateway MCP do banco com o token no caminho.
   Rotação: NÃO VERIFICADA.
2. **Qualquer pessoa cria conta interna.** A edge `auth-register` está publicada e ativa (versão 13).
   O código chama `auth.admin.createUser({ email_confirm: true })` com `service_role` sem exigir sessão
   (`supabase/functions/auth-register/index.ts:30-39`); o trigger `handle_new_user` dá papel `operador`
   e tenant padrão. Basta a chave pública do bundle.
3. **Formulários de cadastro não mostram erro.** Reproduzido com as versões instaladas:
   `@hookform/resolvers` 3.10.0 com `zod` 4.6.7 lança `ZodError` em vez de devolver o erro do campo.
   Afeta `ProdutoFormDialog`, `BoxForm` e `PortaPaleteForm`.
4. **Movimentação com destino provavelmente quebrada.** A última versão de `move_stock` usa
   `ON CONFLICT (posicao_id, lote_id)` (`supabase/migrations/20260619152035_…sql:179`), mas a única
   UNIQUE de `estoque_posicao` é `(posicao_id, produto_id, lote_id)`. O Postgres recusa com erro 42P10.
   Chamada por `src/services/movimentacaoService.ts:70`. Corpo da função em produção: VERIFICAR NO BANCO.

## Fase 0 — Inventário do sistema

| Item             | Estado em 28/11/2026                                                                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Repositório      | `adm01-debug/Estoki_V2`, **público**, 6.350 commits, 302 nos últimos 30 dias (277 de uma conta)                                                              |
| Frontend         | Vite 6.4.6, React 18.3, TS 5.8 strict, React Router 7, TanStack Query 5, Tailwind 4, Zod 4.6, PWA (Workbox)                                                  |
| Backend          | Supabase, Postgres 17.11, Edge Functions Deno (Zod v3), pg_cron, Storage                                                                                     |
| Integrações      | Mercado Livre, Correios, SAP/TOTVS (`_shared/erp.ts`), Bitrix24 via env pública (em descomissionamento), login Google (Lovable), Sentry (inoperante), Vercel |
| Ambientes        | Só produção (`ookjbflsnoefnsixrspc`). Sem staging. CI, E2E e PR apontam para produção                                                                        |
| Código           | 1.275 arquivos `.ts/.tsx`, 130.482 linhas em `src/`; 649 arquivos inalcançáveis (54,7%)                                                                      |
| Banco (produção) | 95 tabelas, 321 policies, 60 triggers, 84 funções, 3 views, 46,9 MB, 34 tabelas vazias                                                                       |
| Volume real      | `produtos` 20.860, `locations` 384, `posicoes_estoque` 164, `tarefas` 66, `audit_log` 66 linhas                                                              |
| Rotas            | 93 rotas folha: 77 em `src/pages`, 16 em `src/features`                                                                                                      |
| Edge Functions   | 247 no repo, 75 publicadas, 172 sem deploy; o front chama 7 edges, 13 RPCs e faz 397 `.from()`                                                               |
| Automação        | 6 jobs pg_cron ativos, 0 falhas em 24 h; 19 workflows GitHub                                                                                                 |
| Migrations       | 209 arquivos; ledger de produção com 122 registros (máx. `20261130130000`)                                                                                   |
| Último deploy    | CD Vercel: sucesso 28/11 21:58 UTC; edges: sucesso 21:53 UTC                                                                                                 |

## Gates executados na auditoria

| Comando                              | Resultado             | Leitura                                                                                                                   |
| ------------------------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                             | OK                    | Só falha ao baixar o binário do Cypress (rede). O erro de peer descrito no `AGENTS.md` não ocorreu (npm 10.9.9, Node 22). |
| `eslint .`                           | 0 erros, 1.014 avisos | 492 variáveis não usadas, 453 `any`, 41 react-refresh, 28 exhaustive-deps. Aviso não barra.                               |
| `npm run typecheck`                  | OK                    | Sem erro de tipo.                                                                                                         |
| `vitest run --coverage`              | 450/450               | 84 arquivos. Cobertura 19,6% linhas, 24,9% branches, 17,0% funções, medida só em services e lib. Gate em 6/8/5/6.         |
| `npm run build`                      | OK com envs           | Sem envs a guarda de `vite.config.ts` aborta de propósito. Gera 254 sourcemaps em `dist/assets`.                          |
| `size-limit`                         | 7/7, no limite        | Entrada 233,9 de 240 KB gzip (97%); exceljs 254,8/270; recharts 156,1/170; jspdf 133,1/140.                               |
| `scripts/rls-audit.mjs`              | OK                    | Estático (lê migrations). Produção confirma 0 tabelas sem RLS.                                                            |
| `scripts/dep-audit.mjs --level=high` | 0 advisories          | 1.298 pacotes. Dependabot: 0 alertas abertos. Secret scanning: 0 alertas.                                                 |
| CI na `main` (GitHub)                | 12 ok, 3 falhas       | Últimas 5 h de "CI Pipeline". 1.476 execuções de workflow na `main` desde 21/11.                                          |

## Fase 2 — Scorecard

| #   | Dimensão             | Nota    | Peso | Gap principal para 10/10                                                         |
| --- | -------------------- | ------- | ---- | -------------------------------------------------------------------------------- |
| 1   | Arquitetura          | 4       | ×2   | Duas arquiteturas de página e 36 de 77 páginas falando direto com o banco        |
| 2   | Autenticação         | 3       | ×3   | `auth-register` publicada cria conta confirmada; MFA não é exigido               |
| 3   | Autorização          | 4       | ×3   | 127 edges com `service_role` sem checar quem chama; escrita `USING(true)`        |
| 4   | Banco de dados       | 5       | ×2   | Migrations não reconstroem o banco; sem CHECK de saldo ≥ 0                       |
| 5   | CI/CD                | 5       | ×1   | Nenhum check obrigatório na `main`; admin passa por cima da proteção             |
| 6   | Data integrity       | 3       | ×3   | Saldo gravado sem transação e sobrescrito; `move_stock` com ON CONFLICT inválido |
| 7   | Documentação         | 4       | ×1   | Instruções dos agentes divergem do código em 15+ pontos                          |
| 8   | Infraestrutura       | 3       | ×1   | Sem staging; headers de segurança só em `<meta>`, que o navegador ignora         |
| 9   | Logging / monitoring | 3       | ×1   | Erro do front não chega ao Sentry; 2 de 247 edges com log estruturado            |
| 10  | Observabilidade      | 2       | ×1   | Sem correlação front → edge → banco; sem SLO; Web Vitals descartados             |
| 11  | Lógica de negócio    | 3       | ×1   | Conferência não é cega e inventa posição; máquina de estados sem uso             |
| 12  | Manutenibilidade     | 3       | ×1   | 54,7% do código de produção inalcançável; 13 dependências sem uso                |
| 13  | Operacionalidade     | 3       | ×1   | Sem rollback documentado; 30 de 32 edges com `fetch` sem timeout                 |
| 14  | Performance          | 6       | ×1   | 109 consultas sem limite; orçamento de bundle não barra PR                       |
| 15  | Qualidade de código  | 4       | ×1   | 1.014 avisos de lint que não barram; 24 `catch` vazios                           |
| 16  | Segurança            | 3       | ×3   | Repo público com senha do banco no histórico e token do gateway MCP              |
| 17  | Testes               | 4       | ×2   | Hooks 3 de 271 testados; nenhum teste real de RLS; contratos Deno fora do CI     |
| 18  | Tipagem              | 5       | ×2   | 171 `as any`, 44 nas chamadas ao Supabase; tipos não regenerados em PR           |
| 19  | Validação            | 4       | ×2   | Resolver de formulário quebrado; 22 de 26 formulários sem schema                 |
| 20  | Operações (processo) | 3       | ×1   | Sem CODEOWNERS, template de PR, rotina de hotfix ou post-mortem                  |
|     | **Nota ponderada**   | **3,7** | Σ33  | Críticas (×3) 13/40; altas (×2) 22/50; padrão (×1) 39/110 → 122 ÷ 33             |

## Fase 1 — Análise por dimensão

### D01 · Arquitetura — 4/10 (peso ×2)

**Evidências**

- 93 rotas folha: 77 carregam `src/pages`, 16 carregam `src/features` (17%). `/` e `/dashboard` são
  duas telas de dashboard diferentes (`src/App.tsx:15-17`).
- Importam o client Supabase direto: 36 de 77 páginas, 52 de 271 hooks, 17 componentes. Topo:
  `pages/warehouses/WarehousesPage.tsx` com 8 chamadas.
- O front faz 397 `.from()` diretos contra 13 RPCs e 7 edges: a regra de negócio vive no cliente.
- Camadas violadas: `lib → pages/features` 18× (`lib/prefetch.ts:12-16`), `lib → hooks/components`
  15× (`lib/crud/index.ts`).
- 1 ciclo de import em runtime (`components/trocas/index.ts ↔ RegistroCard.tsx`); contando imports
  dinâmicos, um componente fortemente conexo de 23 arquivos.
- `lib/schemas.ts` (5 linhas) sombreia `lib/schemas/index.ts`; o mesmo com `lib/validations.ts`.
- 1 ADR (`docs/adr/0001`). `docs/ARCHITECTURE.md` cita 5 arquivos que não existem.

**Gaps para 10/10:** uma só arquitetura de página; acesso a dado só por service/hook ou RPC; `lib`
sem dependência de UI; ADRs das decisões vivas.

**Ações**

- Mover os `.from()` de `src/pages/**` para `src/services/*Service.ts`, começando pelas 10 páginas com
  mais chamadas.
- Tirar os imports de UI de `lib/prefetch.ts` e `lib/crud/index.ts`.
- Apagar os stubs `lib/schemas.ts` e `lib/validations.ts`.
- Escrever ADR 0002 (onde fica regra de estoque) e reescrever `docs/ARCHITECTURE.md`.

### D02 · Autenticação — 3/10 (peso ×3)

**Evidências**

- Supabase Auth (e-mail/senha) + Google via `@lovable.dev/cloud-auth-js`
  (`src/integrations/lovable/index.ts:15-31`). Token em `localStorage`, `autoRefreshToken: true`
  (`src/integrations/supabase/client.ts:17-22`).
- `auth-register` publicada (**VIVO**): `createUser({ email_confirm: true })` com `service_role`, sem
  `exigirSessao`. Só rate limit em memória (`_shared/rate-limit.ts:4`).
- MFA decorativo: TOTP enrola (`hooks/useMFA.ts:56`), mas `needsMFAVerification` não tem chamador, a
  rota `/2fa` é inalcançável, `AuthGuard.tsx:11-27` só checa `user`, nenhuma policy usa `aal`.
  `webauthn-auth-verify` responde `verified:true` sem elevar a sessão.
- Sem lockout nem captcha: as RPCs de bloqueio foram revogadas
  (`20261126140000_SEC_login_rpc_service_role.sql`).
- `supabase/config.toml` não tem seção `[auth]`: senha mínima, confirmação de e-mail, rotação de
  refresh e MFA vivem só no dashboard (NÃO VERIFICADO).
- Front: login aceita senha de 6 caracteres (`components/auth/authSchema.ts:5`);
  `ResetPassword.tsx:18-24` não valida força.
- Logout correto: global com fallback local (`AuthContext.tsx:117-127`). Sem logout por inatividade
  (`hooks/useIdle.ts` sem uso).

**Gaps para 10/10:** nenhum caminho cria conta sem convite; MFA obrigatório para admin/supervisor,
checado no servidor (aal2); lockout ou captcha; política de senha versionada; sessão ociosa expira.

**Ações**

- Despublicar `auth-register` ou exigir `exigirSessao` + papel admin (o app não a chama).
- `AuthGuard.tsx`: checar `getAuthenticatorAssuranceLevel` e mandar para `/2fa`; policies sensíveis
  com `(auth.jwt()->>'aal')='aal2'`.
- `config.toml`: `[auth]` com senha ≥ 10, `enable_confirmations`, `[auth.captcha]`,
  `[auth.mfa.totp]`.
- Ligar `useIdle` ao `AuthContext`.

### D03 · Autorização — 4/10 (peso ×3)

**Evidências**

- Ponto forte: 95 de 95 tabelas com RLS e ao menos 1 policy (**VIVO**); 0 policies `anon`
  permissivas; `user_roles` só admin escreve; `profiles` sem coluna de papel.
- 247 edges: 198 usam `service_role`; 71 chamam a guarda de `_shared/auth.ts`; 7 checam papel; **127
  usam service_role sem checar quem chama**. Viva entre elas: `auth-register`.
- `stock-movement` e `receiving-putaway` (**VIVO**) exigem só uma sessão qualquer e escrevem com
  service_role, contornando a RLS que restringe `estoque_posicao` a admin/supervisor.
- Latentes (não publicadas, a um deploy de distância): `delete-file` apaga qualquer arquivo de
  qualquer bucket; `cleanup-sessions` com `POST {}` apaga `rastreamento_historico` com mais de 24 h.
- Policies `true`: 73 vivas pelas migrations; escrita para qualquer autenticado em `suppliers`,
  `stock_alerts`, `reorder_suggestions`, `shipments`, `recebimentos`, `triagens`; INSERT `true` em
  `audit_log` (o DROP de `20260519174114:3` usa nome errado).
- 3 funções `SECURITY DEFINER` sem guarda e executáveis por `anon` em produção: `default_tenant_id`,
  `is_tenant_admin`, `is_tenant_member` (**VIVO**).
- Sem trilha de auditoria em mudança de papel (`user_roles` sem trigger).

**Gaps para 10/10:** toda edge com service_role checa sessão e papel; escrita por papel, nunca
`true`; trilha imutável cobrindo papéis; deploy de edge sem guarda é barrado.

**Ações**

- `stock-movement` / `receiving-putaway`: exigir papel supervisor e chamar RPC.
- Migration (DONO): trocar escrita `true` por `has_role(auth.uid(),'supervisor')`; apagar a policy
  "System can insert audit_log"; trigger `audit_sensitive_row_change` em `user_roles`; guarda nas 3
  definer de tenant.
- `deploy-functions.yml` (DONO): recusar slug com service_role sem `exigirSessao*`.
- Apagar do repo os stubs com service_role.

### D04 · Banco de dados — 5/10 (peso ×2)

**Evidências**

- Tipos corretos: 275 `timestamptz` e nenhum `timestamp` sem fuso; dinheiro em NUMERIC; nenhum float.
  89% das colunas FK com índice (121/136). 0 tabelas sem PK em produção.
- 209 migrations no repo × 122 registros no ledger de produção (**VIVO**); 13 migrations criam objetos
  que não existem no banco.
- A série não roda num banco vazio: FK para `products` antes de criar (`20240115000003_…:21-22`),
  tipo recriado (`20251220131534_…:2`), `saved_filters` criada 3× (`20260317184851_…:1`), policy em
  tabela inexistente (`20260317222315_…:177`).
- 9 migrations com data futura (`20261129…` a `20261130…`): uma migration criada hoje ordena antes
  delas.
- Nenhum CHECK de saldo ≥ 0 em `estoque_posicao.quantidade` nem `lotes.quantidade_atual`.
- Só 48 de 151 FKs com `ON DELETE` explícito; CASCADE em `estoque_posicao.posicao_id` apaga saldo junto
  com a posição.
- 9 pares PT × EN do mesmo conceito (`produtos/products`, `lotes/inventory_lots`,
  `audit_log/audit_logs`…). `seed.sql` insere em 5 tabelas que não existem.
- Cadeia de triggers de 3 níveis: triagem → XP → desafios/conquistas; falha da gamificação desfaz a
  triagem.

**Gaps para 10/10:** série que reconstrói o banco (testada em CI); ledger = arquivos; uma tabela por
conceito; CHECK em saldos; `ON DELETE` explícito; seed válido; backup com restore testado.

**Ações**

- (DONO) Baseline: dump do schema de produção como migration 0, arquivar as quebradas, job de CI que
  aplica a série num Postgres vazio.
- (DONO) `CHECK (quantidade >= 0) NOT VALID` em `estoque_posicao` e `lotes`, validar após limpeza.
- (DONO) FK de saldo para `RESTRICT`; índices das 15 FKs sem índice.
- Reescrever `supabase/seed.sql` contra as tabelas reais.

### D05 · CI/CD — 5/10 (peso ×1)

**Evidências**

- 19 workflows. `qa.yml:194-203` barra 10 checks na PR (lint, typecheck, test, build, rls, i18n,
  deno, deps, e2e, integridade). `dependency-review.yml` barra severidade alta.
- Proteção da `main` (API): PR obrigatório com **0 aprovações**, histórico linear, **nenhum check
  obrigatório**, `enforce_admins: false`. Os agentes operam com a conta admin, então a proteção não
  vale para eles.
- `notifica-falha-main.yml:16` observa "CD — Staging & Production"; o nome real é "CD - Deploy
  Vercel" (`cd.yml:1`). Falha de deploy nunca vira aviso.
- `cd.yml:69-71` sai com sucesso se o `VERCEL_TOKEN` for inválido.
- Deploy de edge (`deploy-functions.yml`) e DDL (`migrations-producao.yml`) são manuais, com palavra
  de confirmação e backup para rollback.
- 5 de 75 `uses:` fixados por SHA; 4 workflows sem `permissions:`; 8 sem `timeout-minutes`.
- Sem CODEOWNERS, sem template de PR; `semantic-release` declarado e não instalado.

**Gaps para 10/10:** merge só com Quality Gate verde, inclusive para admin; staging antes de produção;
actions fixadas por SHA; notificação cobrindo CD e E2E real.

**Ações**

- `notifica-falha-main.yml:16`: nome correto + "QA Checklist (PR)" + "E2E real (produção)".
- (DONO) Ruleset na `main`: check `Quality Gate` obrigatório e `enforce_admins`.
- (DONO) `permissions: contents: read` e `timeout-minutes` nos 4 workflows; fixar actions por SHA.
- `cd.yml:69-71`: token inválido = falha.

### D06 · Data integrity — 3/10 (peso ×3)

**Evidências**

- O front faz 149 escritas diretas em 54 tabelas contra 13 RPCs; as edges, 127 escritas contra 11
  RPCs.
- Bem feito: `concluir_tarefa_picking` com `FOR UPDATE` e FEFO (`20261123100000_…:77-109`);
  `move_stock` trava o lote e só debita se houver saldo.
- `move_stock`: ON CONFLICT sem constraint correspondente (ver item 4 do topo). `transferir_estoque`:
  mesmo defeito e grava `product_id` de `produtos` numa FK para `products`.
- `usePutaway.ts:72-123`: fecha a tarefa antes de mexer no estoque; o upsert grava `quantidade: qty` e
  **sobrescreve** o saldo do destino; trilha com `tipo_evento` fora do enum.
- `movimentacaoService.ts:85-111` e `ConferenciaRecebimento.tsx:176-200`: também sobrescrevem, em 2
  escritas sem transação.
- `stock-movement` e `receiving-putaway` (**VIVO**): ler → calcular → gravar, perda de atualização em
  concorrência.
- Optimistic locking morto: coluna `version` em 6 tabelas, 0 escritas comparam versão. Nenhuma chave
  de idempotência. A fila offline descarta falha sem aviso (`useOfflineCache.ts:63-74`).
- Quatro fontes de saldo (`estoque_posicao`, `lotes`, `products`, `inventory_lots`). Ajuste sem
  `lote_id` é aprovado sem efeito.
- Nenhum `deleted_at`; 27 deletes físicos. Sem auditoria em `estoque_posicao`, `lotes`, `tarefas`.
  `rastreamento_historico` aceita UPDATE/DELETE de supervisor.

**Gaps para 10/10:** toda mudança de saldo numa RPC com lock; uma fonte de saldo; CHECK ≥ 0; trilha
imutável com trigger; idempotência e exclusão lógica.

**Ações**

- (DONO) RPCs `concluir_putaway` e `conferir_recebimento` com `FOR UPDATE` e
  `quantidade = quantidade + EXCLUDED.quantidade`; trocar as chamadas em `usePutaway.ts`,
  `ConferenciaRecebimento.tsx`, `movimentacaoService.ts`, `EndereçamentoAutomatico.tsx`.
- (DONO) Corrigir ON CONFLICT de `move_stock` para `(posicao_id, produto_id, lote_id)`; corrigir ou
  remover `transferir_estoque`.
- (DONO) Trigger de auditoria em `estoque_posicao`/`lotes`; tirar UPDATE/DELETE de
  `rastreamento_historico`.

### D07 · Documentação — 4/10 (peso ×1)

**Evidências**

- Volume bom: `AGENTS.md`, 6 guias em `docs/agentes/`, 11 pendências, inventário gerado por script,
  OpenAPI em `public/openapi.json` (248 paths).
- Divergências medidas (documento → código): "repo privado" → público; "163 migrations" → 209; "248
  funções" → 247; "só migrate-helper com verify_jwt=false" → 14 funções e migrate-helper não existe;
  "cobertura 12/55/25/12" → 6/8/5/6; "baseline i18n 739" → 1.578; "Vite 5" → 6.4.6; "3 workflows" →
  19; "nenhum workflow aplica DDL" → `migrations-producao.yml` aplica; "senha em
  `apply_rls_helper.cjs:18`" → removida, está no histórico; "main sem branch protection" → existe,
  sem checks.
- `README.md` cita Vite 5, Tailwind 3, Vitest 3; sem seção de deploy/rollback.
- CHANGELOG só com `[Unreleased]`. 1 ADR. Sem diagrama ER, dicionário de dados, runbook de incidente
  ou post-mortem.

**Gaps para 10/10:** instruções de agente batendo com o código; ER e dicionário de dados; runbooks de
deploy, rollback e incidente; CHANGELOG versionado.

**Ações**

- Um PR único corrigindo os pontos acima em `AGENTS.md`, `docs/agentes/*.md`, `README*.md`,
  `.github/toolchain.json`.
- Gerar `docs/banco/er.md` (mermaid) a partir do snapshot que `db-manifesto.yml` já produz.
- Criar `docs/agentes/rollback.md` e `incidente.md`.

### D08 · Infraestrutura / DevOps — 3/10 (peso ×1)

**Evidências**

- Um único projeto Supabase; CI, PR e E2E apontam para produção (`ci.yml:42`, `qa.yml:121`).
- `vercel.json` tem 7 linhas, sem `headers`. HSTS, nosniff e Permissions-Policy estão em `<meta>`
  (`index.html:36-49`), que o navegador ignora. Sem proteção contra clickjacking. CSP com
  `'unsafe-eval' 'unsafe-inline'`.
- O build gera 254 sourcemaps em `dist/assets` sem passo que os remova: o código-fonte vai junto para a
  hospedagem.
- `Dockerfile` quebrado: `npm ci --only=production` e depois `vite build` (devDependency),
  `COPY nginx.conf` inexistente, Node 18.
- `src/config/environment.ts:69-73` lê `VITE_BITRIX24_WEBHOOK_URL` e `VITE_CORREIOS_API_KEY`: se
  definidas, entram no bundle público (NÃO VERIFICADO).
- Sem IaC. Capacitor em modo PoC com `cleartext` e `allowMixedContent`.

**Gaps para 10/10:** staging separado; headers servidos pelo host; segredos fora de `VITE_*`;
container funcional ou removido; backup off-site e DR testados.

**Ações**

- `vercel.json`: bloco `headers` com CSP, `X-Frame-Options: DENY`, HSTS, nosniff, Permissions-Policy e
  `Cache-Control: immutable` em `/assets`.
- Apagar `dist/**/*.map` no build (ou subir ao Sentry e apagar).
- Levar Correios para edge e tirar `VITE_CORREIOS_API_KEY` do bundle; remover
  `VITE_BITRIX24_WEBHOOK_URL` sem substituir (Bitrix24 sai do ecossistema).
- (DONO) Projeto Supabase de staging (custo mensal).

### D09 · Logging / monitoring — 3/10 (peso ×1)

**Evidências**

- `src/utils/logger.ts:50-56` só envia ao Sentry via `window.Sentry`, que nunca é atribuído; o build
  remove `console` (`vite.config.ts:166`). Resultado: `logger.error` não registra nada em produção.
- O `connect-src` do CSP (`index.html:43`) não libera o Sentry: mesmo com DSN, os eventos seriam
  bloqueados.
- `_shared/logger.ts` gera JSON com `requestId`, mas só 2 de 247 edges usam `withLogging`.
- `health/index.ts:14` responde "healthy" fixo, sem consultar o banco. Nenhum uptime externo.
- `db-alert-monitor` grava em `alertas_historico` e não avisa ninguém.
- Positivo: Sentry com scrub de PII (`src/lib/sentry.ts:13-27`); `/metrics` protegido por token ou
  admin; 6 crons sem falha em 24 h.

**Gaps para 10/10:** erros do front chegando ao Sentry; log estruturado em 100% das edges; alerta
roteado para uma pessoa; health real e uptime externo.

**Ações**

- `src/utils/logger.ts`: chamar `captureException` de `@/lib/sentry`; liberar o host de ingest no CSP;
  configurar `VITE_SENTRY_DSN`.
- Envolver as edges publicadas em `withLogging`.
- `health`: ping real ao banco; ligar um monitor externo nele.
- `db-alert-monitor`: enviar via `send-email-alert`.

### D10 · Observabilidade — 2/10 (peso ×1)

**Evidências**

- Sem correlação: o front não envia `x-request-id`/`traceparent`; `_shared/cors.ts:36-37` não aceita
  esses headers; `trace()` de `_shared/telemetry.ts` tem 0 usos.
- Web Vitals enviados para `/api/vitals` (`src/lib/web-vitals.ts:174`), rota que não existe; ainda
  mede FID, não INP.
- Métricas RED só em `/metrics`; nenhum dashboard versionado. 0 SLO/SLI, 0 runbook.
- Dois sistemas de feature flag; nenhum ponto do app é controlado por flag.

**Gaps para 10/10:** trace ponta a ponta; SLOs com error budget; runbook por alerta; flags remotas em
uso.

**Ações**

- Wrapper de `functions.invoke` que gera `x-request-id`; aceitar no CORS.
- Web Vitals via edge existente; migrar para `onINP`.
- `docs/slo.md`: login, picking-confirm, p95.
- Remover um dos dois sistemas de flag.

### D11 · Lógica de negócio — 3/10 (peso ×1)

**Evidências**

- `src/lib/state-machines.ts` define transições de lote, tarefa, onda, entrega e contagem e tem 0
  importadores; o banco não guarda transição de status.
- Conferência (`features/receiving/pages/ConferenciaRecebimento.tsx`): mostra a quantidade esperada ao
  operador (contraria a conferência cega de `docs/agentes/regras-dominio.md`); `handleScanLocation`
  (135-150) pega a 1ª posição livre, engole o erro e mostra "Local Validado".
- Inventário cíclico (`hooks/useInventarioCiclico/index.ts:195-225`): sem contagem prévia grava sistema
  = 0 e "concluído", e a divergência some.
- Picking é o ponto forte: RPC com lock e FEFO por validade.
- Regra duplicada: curva ABC em 3 cópias no front + edge; reposição em 3 edges + 1 RPC, nenhuma chamada
  pelo front.
- Datas: `LoteDetailDialog.tsx:66` faz `new Date("2026-12-01")` sobre coluna DATE; em São Paulo exibe
  30/11 (validade um dia antes). `toISOString().split("T")[0]` em 17 arquivos vira o dia seguinte após
  21h.
- Número fixo em tela viva: `MapaCalorOcupacao.tsx:7-11` (92/45/78/30%) em `/estoque`;
  `Romaneios.tsx:321` "+12%".
- `useTrocasDevolucoes.ts:92`: `valor_unitario * quantidade` em float sem arredondar.

**Gaps para 10/10:** regras críticas no banco, testadas; máquina de estados aplicada; datas sem
deslocamento de fuso; zero número inventado em tela.

**Ações**

- Conferência cega, leitura real da etiqueta, gravação por RPC.
- `registrarContagem`: ler o saldo real e marcar divergência.
- `parseISO` para colunas DATE; eliminar `toISOString().split`.
- Remover os dados fixos de `MapaCalorOcupacao` e `Romaneios`.
- (DONO) Ligar `assertTransition` nos fluxos e espelhar em trigger.

### D12 · Manutenibilidade — 3/10 (peso ×1)

**Evidências**

- 649 de 1.186 arquivos de produção (54,7%, 35.779 linhas) não são alcançáveis a partir de `main.tsx`:
  209 de 271 hooks, 17 de 26 services, 32 de 33 schemas Zod.
- 261 arquivos acima de 150 linhas; 68 acima de 300. Maiores telas: `TriagemPage.tsx` 702,
  `FormularioTriagem.tsx` 692, `Romaneios.tsx` 668.
- Duplicação: 3 hooks de exportação, 5 módulos de validadores, 2 `use-toast`.
- 13 dependências sem uso (react-hot-toast, dayjs, zustand, jotai, axios, ky, yup,
  @react-pdf/renderer, pdf-lib, jsqr, immer, lodash-es…), mais cypress e @percy/cypress.
- i18n: 3 de 643 `.tsx` usam `useTranslation`; 1.578 textos fixos no baseline.

**Gaps para 10/10:** zero código morto; uma lib por propósito; componentes pequenos; débito técnico
rastreado.

**Ações**

- Apagar os inalcançáveis em lotes por pasta, com typecheck verde a cada lote.
- Remover as 13 dependências mortas.
- Ligar `noUnusedLocals` depois da limpeza.

### D13 · Operacionalidade — 3/10 (peso ×1)

**Evidências**

- Deploy de edge reproduzível com backup para rollback (`deploy-functions.yml:89-112`).
- Rollback do front: nenhum procedimento no repo. Migrations: nenhum "down"; só 11 de 209 descrevem
  como desfazer.
- Retry, timeout e circuit breaker só em `_shared/erp.ts:58-81` (2 edges). 30 de 32 edges com `fetch`
  não têm timeout (ai-\*, integrações de marketplace, notify-slack…).
- Front: `circuit-breaker.ts` em 3 arquivos, ErrorBoundary em 12, React Query em `offlineFirst`.
- `qa.yml`: se o E2E falha, o log culpa o dep-audit (`:202`).

**Gaps para 10/10:** rollback em menos de 5 min, escrito; timeout em toda chamada externa; migrations
reversíveis; runbooks por cenário.

**Ações**

- `_shared/http.ts` com `fetchWithTimeout` e retry, extraído de `erp.ts`; aplicar nas 30 edges.
- `docs/agentes/rollback.md`: rollback Vercel + `deploy-functions` + SQL compensatório.
- `qa.yml:126,131`: `if: always()`.

### D14 · Performance — 6/10 (peso ×1)

**Evidências**

- 91 rotas em `lazy()`; `manualChunks` mínimo (o `AGENTS.md` proíbe ampliar por causa do crash de
  `forwardRef`).
- 7 orçamentos de bundle, todos dentro; entrada em 97% do limite. Só barram no `cd.yml:37`, não na PR.
- QueryClient: `staleTime` 5 min, `gcTime` 10 min, sem refetch no foco (`AppProviders.tsx:29-45`).
- 109 de 249 `.from().select()` sem `.limit`/`.range`: o PostgREST corta em 1.000 linhas sem aviso.
  Ex.: `useCurvaABC.ts:49`, com `produtos` em 20.860 linhas.
- Virtualização em 5 listas; debounce em 10 arquivos. O PWA pré-carrega 5,6 MB.
- `public/openapi.json` (350 KB) servido a qualquer visitante.

**Gaps para 10/10:** paginação em toda lista; orçamento barrando a PR; Web Vitals medidos de verdade;
EXPLAIN nas top queries.

**Ações**

- `.range()`/`.limit(500)` nos 109 pontos, começando pelas consultas em `produtos`.
- `qa.yml:200`: incluir `size` no gate.
- Tirar `openapi.json` do `public/`.

### D15 · Qualidade de código — 4/10 (peso ×1)

**Evidências**

- ESLint: 0 erros e 1.014 avisos; `no-explicit-any` e `no-unused-vars` como `warn`; sem
  `--max-warnings`; sem `no-console`. 27 `eslint-disable`.
- Prettier roda em `ci.yml:27-28`, não no gate da PR. Sem hook de commit; `.lintstagedrc` e
  `.lintstagedrc.json` mortos.
- 158 blocos catch: 24 vazios (ex.: `ConferenciaRecebimento.tsx:145`, `useMFA.ts:176`).
- 0 `console.log`, 86 `console.error`, 0 TODO/FIXME. 36 `Math.random`, nenhum gerando dado de negócio.
- 1.213 classes de cor fixa em 194 arquivos, contra a regra de token semântico da skill do repo.
- 94% dos últimos 50 commits em Conventional Commits.

**Gaps para 10/10:** zero aviso, lint barrando; erro sempre tratado e logado; template de PR.

**Ações**

- `no-explicit-any: error` com baseline e `--max-warnings` decrescente.
- Trocar os 24 `catch {}` por `logger.error` + toast.
- `.github/pull_request_template.md` com causa e evidência.

### D16 · Segurança — 3/10 (peso ×3)

**Evidências**

- Repositório público (**VIVO**) com: senha do banco de produção no histórico de
  `scripts/apply_rls_helper.cjs` (13/08 → 23/11); URL do gateway MCP com token em `.mcp.json:4`;
  senha comum das contas seed, admin incluído, em `scripts/seed-db.cjs:34-49` e
  `scripts/seed-db-service.cjs:53-71`. Rotação NÃO VERIFICADA.
- GitHub: secret scanning e push protection ligados; 0 alertas abertos. O scanner não reconhece senha
  de Postgres nem token em caminho de URL (`secret_scanning_non_provider_patterns: disabled`).
- CORS com allowlist (`_shared/cors.ts:9-32`); 3 funções com `*`, duas exigem token.
- XSS: 2 `dangerouslySetInnerHTML` reais, ambos seguros (DOMPurify em `MarkdownEditor.tsx`). Token em
  `localStorage` e CSP com `unsafe-eval`: qualquer XSS leva a sessão.
- Webhooks: 0 de 5 verificam assinatura (nenhum publicado no dia).
- Upload sem limite de tamanho ou MIME no bucket nem no front (`useTriagemFotos.ts:51-56`).
- LGPD: 0 ocorrências de consentimento, anonimização ou exclusão de conta.
- Dependências: 0 advisories em 1.298 pacotes; Dependabot semanal.

**Gaps para 10/10:** zero credencial no repo e no histórico, com rotação feita; headers servidos pelo
host, CSP sem `unsafe-eval`; assinatura obrigatória em webhook; limites de upload; LGPD mínima.

**Ações**

- (DONO) Tornar o repositório privado.
- (DONO) Rotacionar a senha do banco, o token do gateway MCP e as senhas das contas seed; tirar
  `.mcp.json` do versionamento.
- Seeds lendo senha de env.
- (DONO) Migration: `file_size_limit` e `allowed_mime_types` em `triagem-fotos`.
- Ligar `non_provider_patterns` no secret scanning.

### D17 · Testes — 4/10 (peso ×2)

**Evidências**

- Executado: 84 arquivos, 450 testes, 0 falhas, sem `skip`/`only`.
- Por área: components 30 arquivos, pages 16, lib 12, services 9, features 9, **hooks 3 (de 271)**.
- Cobertura medida só em `services`, `features/*/services` e `lib` (`vitest.config.ts:20`): 19,6%
  linhas; gate em 6% (`:29-34`).
- E2E: 11 specs, 26 testes, quase todos com sessão simulada; `e2e-real.yml` roda 3 testes reais por
  semana contra produção.
- Deno: 194 testes; o CI roda 67 (`_shared/`, `qa.yml:112`); 127 testes de contrato nunca rodam.
- RLS: só a auditoria estática; nenhum teste com usuários de papéis diferentes. Sem teste de carga.
  `msw` instalado e sem uso.

**Gaps para 10/10:** regras de estoque testadas no banco; RLS testada por papel; contratos Deno no CI;
cobertura incluindo hooks; carga nos endpoints de picking.

**Ações**

- `qa.yml:112`: `deno test supabase/functions/` inteiro.
- `supabase/tests/rls/*.sql` com pgTAP num Postgres descartável no CI.
- `vitest.config.ts:20`: incluir `src/hooks/**` e subir o gate para o medido (19/24/16/19).

### D18 · Tipagem / type safety — 5/10 (peso ×2)

**Evidências**

- `strict`, `noImplicitAny`, `strictNullChecks` ligados; typecheck passa.
- `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` desligados; sem
  `noUncheckedIndexedAccess`; testes fora do typecheck.
- Escapes: 93 `: any`, 171 `as any`, 37 `as unknown as`; 44 casts dentro de `.from()`/`.rpc()` e 7
  `(supabase as any)` (ex.: `pickingService.ts:42,59`).
- Tipos gerados importados em 26 arquivos, mas `interface Produto` definida 7×, `Posicao` 5×.
- `types.ts` × migrations: 3 tabelas só nos tipos, 8 só nas migrations. `tipos-supabase.yml` é manual
  e não compara.
- Edges usam Zod v3; o front, Zod v4: schemas não compartilháveis.

**Gaps para 10/10:** zero `any` injustificado; tipos únicos gerados do banco; checagem de drift em PR.

**Ações**

- Trocar os 44 casts por `Tables<>` e `Database["public"]["Functions"]`.
- Job de PR: regenerar tipos e `git diff --exit-code`.
- Consolidar `Produto`/`Posicao` em `Tables<"produtos">`.

### D19 · Validação — 4/10 (peso ×2)

**Evidências**

- Resolver quebrado (item 3 do topo): os 3 formulários com `useForm` + `zodResolver` lançam exceção em
  vez de mostrar o erro. Reproduzido com as versões instaladas.
- 26 arquivos com `<form`; 22 sem nenhum schema (`NovoRomaneioDialog`, `NovaTarefaDialog`,
  `AjustesEstoque`, `PutawayPage`…).
- Só 1 de 33 schemas de `src/lib/schemas/` é usado.
- CPF/CNPJ com dígito verificador, CEP e telefone vivos em `lib/validations/cadastros.ts:63-146`;
  EAN/GTIN só em código morto.
- Edges: 206 de 247 validam com Zod; 11 leem o corpo cru (`receiving-confirm`, `receiving-create`,
  `payment-create`, `upload-*`…).
- Sem regra cruzada mínimo ≤ ponto de pedido ≤ máximo em `produtoSchema.ts`. Sem validação de
  transição de estado no front.

**Gaps para 10/10:** validação no front e no back com o mesmo schema; formatos BR e EAN validados;
transição de estado validada.

**Ações**

- Subir `@hookform/resolvers` para ≥ 5.1 (major, avisar na PR) e testar os 3 formulários.
- Ligar os schemas `receiving*`, `wave*`, `shipment*` aos diálogos.
- `corpoValidado` nas 11 edges; EAN-13 em `cadastros.ts`.

### D20 · Operações (processo do time) — 3/10 (peso ×1)

**Evidências**

- Fluxo git documentado em `AGENTS.md` (branch com carimbo, 1 PR por tarefa), mas
  `CONTRIBUTING.md:20` usa outro padrão.
- Sem CODEOWNERS, sem revisão obrigatória (0 aprovações), sem template de PR.
- Sem documento de hotfix, incidente ou post-mortem.
- Backlog técnico em `docs/pendencias/` (11 arquivos); PR adm01-debug/Estoki_V2#373 (DDL) aberta
  aguardando o dono.
- Rotinas: Dependabot semanal, higiene de branch semanal, inventário e manifesto do banco semanais com
  PR automática.

**Gaps para 10/10:** revisão com dono por área; hotfix e incidente com post-mortem; dono para cada
alerta.

**Ações**

- Alinhar `CONTRIBUTING.md` ao `AGENTS.md`.
- Criar `docs/agentes/incidente.md` e `hotfix.md`.
- (DONO) CODEOWNERS com o dono em `supabase/migrations/` e `.github/`.

## Top 10 ações por retorno (impacto ÷ esforço)

| #   | Ação                                                                | Dimensão     | Impacto | Esforço | Dono | Critério de aceite                                         |
| --- | ------------------------------------------------------------------- | ------------ | ------- | ------- | ---- | ---------------------------------------------------------- |
| 1   | Fechar o repositório e rotacionar as credenciais expostas           | Segurança    | Alto    | Baixo   | Sim  | API retorna `private: true`; a senha antiga falha no login |
| 2   | Fechar a criação de conta pela edge `auth-register`                 | Autenticação | Alto    | Baixo   | —    | POST com a chave pública retorna 401                       |
| 3   | Consertar a validação dos formulários (`@hookform/resolvers` ≥ 5.1) | Validação    | Alto    | Baixo   | —    | Campo inválido em Produto mostra a mensagem, sem exceção   |
| 4   | Corrigir o ON CONFLICT de `move_stock`                              | Integridade  | Alto    | Baixo   | Sim  | Movimentação com destino grava e soma o saldo              |
| 5   | Quality Gate obrigatório na `main` e aviso de falha consertado      | CI/CD        | Alto    | Baixo   | Sim  | PR vermelha não mergeia; falha de CD abre issue            |
| 6   | Erros de produção aparecendo (Sentry, CSP, headers, sourcemaps)     | Logging      | Alto    | Baixo   | —    | Erro forçado aparece no Sentry                             |
| 7   | Putaway e conferência gravando saldo por RPC transacional           | Integridade  | Alto    | Médio   | Sim  | Dois putaways no mesmo endereço somam                      |
| 8   | Saldo nunca negativo e trilha que não se apaga                      | Integridade  | Alto    | Médio   | Sim  | UPDATE para −1 falha; `audit_log` sem INSERT `true`        |
| 9   | Nenhuma edge com service_role sem guarda                            | Autorização  | Alto    | Médio   | Sim  | Script de contagem retorna 0                               |
| 10  | MFA obrigatório para admin e supervisor                             | Autenticação | Alto    | Médio   | —    | Admin sem segundo fator não abre `/admin`                  |

## Roadmap

Caminho estimado da nota: 3,7 → cerca de 5,5 após os quick wins → cerca de 7 após as duas sprints.
São projeções, não medições.

**Quick wins (1–3 dias):** repo privado e rotação de credenciais (DONO); fechar `auth-register`;
resolver de formulário; `move_stock` ON CONFLICT (DONO); check obrigatório na `main` e aviso de falha
(DONO); Sentry funcionando, headers reais, sourcemaps fora; remover números fixos de `/estoque` e
Romaneios; corrigir as divergências do `AGENTS.md`.

**Sprint 1 (1–2 semanas):** RPCs de putaway e conferência, com conferência cega; CHECK de saldo,
auditoria e policies por papel (DONO); guarda obrigatória nas edges e remoção dos stubs; MFA aal2 e
política de senha em `config.toml`; inventário cíclico marcando divergência; datas DATE sem
deslocamento de fuso; `_shared/http.ts` com timeout nas 30 edges.

**Sprint 2 (2–4 semanas):** baseline de migrations e CI aplicando a série num Postgres vazio (DONO);
Supabase de staging (DONO, custo); testes pgTAP de RLS, contratos Deno no CI e cobertura com hooks;
apagar os 649 arquivos mortos e as 13 dependências; páginas restantes migradas para `features` e
services; paginação nos 109 `select`.

**Backlog:** LGPD (consentimento, exportação, exclusão); SLOs, tracing ponta a ponta e runbooks; teste
de carga no picking; diagrama ER e dicionário de dados; i18n dos 1.578 textos fixos; webhooks com
assinatura antes de publicar.

## Não auditável nesta sessão

| Item                                                       | Motivo                                                                                                                                 |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Consultas ao vivo no banco de produção                     | MCP `supabase-estoki` responde "Management API 401: Invalid access token"; o projeto não está na organização do MCP Supabase conectado |
| Corpo de `move_stock`, saldos negativos, lote × posição    | Mesma causa; queries de verificação abaixo                                                                                             |
| Deploys e envs da Vercel; qual front está vivo             | Vercel MCP: 403; o proxy da sessão bloqueou `estoki-v2.vercel.app` e `estoki.lovable.app`                                              |
| Configuração de Auth (senha, confirmação, MFA, rate limit) | Fica só no dashboard Supabase                                                                                                          |
| Backup e PITR do Supabase                                  | Management API indisponível                                                                                                            |
| Se a senha vazada já foi rotacionada                       | Não há como provar de fora                                                                                                             |
| n8n e Bitrix24                                             | O repo não tem workflow n8n; Bitrix aparece só como env pública e vai sair do ecossistema (remover a env, nada a endurecer)            |

### Queries de verificação (somente leitura)

```sql
select count(*), max(version) from supabase_migrations.schema_migrations;
select pg_get_functiondef('public.move_stock(uuid,uuid,uuid,numeric,uuid,text,text)'::regprocedure);
select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid = 'public.estoque_posicao'::regclass;
select (select count(*) from estoque_posicao where quantidade < 0) as neg_pos,
       (select count(*) from lotes where quantidade_atual < 0) as neg_lote;
select count(*) from (
  select l.id from lotes l left join estoque_posicao ep on ep.lote_id = l.id
  group by l.id, l.quantidade_atual
  having l.quantidade_atual <> coalesce(sum(ep.quantidade), 0)
) d;
select tablename, policyname, roles, cmd, with_check from pg_policies
 where schemaname = 'public' and tablename in ('audit_log', 'rastreamento_historico', 'estoque_posicao', 'lotes')
 order by 1, 2;
select enum_range(null::public.tipo_evento_rastreamento);
select has_function_privilege('authenticated', 'public.log_audit_event(text,text,text,text,jsonb,jsonb,jsonb)', 'EXECUTE');
```

## Nota final: 3,7/10

O Estoki V2 tem esqueleto de sistema maduro (RLS em todas as tabelas, CI que roda e passa, 450 testes
verdes, bundle dentro do orçamento, crons saudáveis, deploy de edge com rollback), mas a camada que
move estoque ainda é protótipo: grava saldo pelo navegador, em várias escritas soltas, às vezes
sobrescrevendo em vez de somar, sem CHECK no banco e sem trilha nos saldos. O uso real é pequeno (66
tarefas e 66 eventos de auditoria em produção), e isso é a oportunidade: corrigir agora custa pouco e
não exige migrar dado. A primeira onda fecha as portas de segurança e destrava cadastro e
movimentação em poucos dias; a segunda põe a regra de estoque no banco, que é onde ela precisa morar
num WMS.
