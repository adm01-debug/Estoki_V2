# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — documentacao

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 1          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F323. F323 — Documentação para agentes divergente do código em sete pontos verificáveis

- **Fonte:** `docs/qa/03-ACHADOS.md:3299` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - 6 dos 7 pontos continuam incorretos em AGENTS.md
- **Evidência no HEAD:**
  - AGENTS.md:103-104 ainda diz "só `migrate-helper` tem `verify_jwt = false`"; supabase/config.toml:6 (comentário) e linhas 19-58 mostram múltiplas funções com verify_jwt=false, nenhuma chamada migrate-helper
  - qa.yml:189-203 tem hoje 10 checagens que falham o gate (agents_md, lint, typecheck, test, build, rls, i18n_hard, deno, deps, e2e) — AGENTS.md:131-134 ainda descreve só 6/7 e lista i18n:hardcoded e E2E smoke como não-bloqueantes
  - `npm ci --dry-run` rodado agora termina com exit 0 (1475 pacotes resolvidos sem erro) — AGENTS.md:146-147 ainda afirma que `npm ci --dry-run` aborta em `#loadPeerSet`
