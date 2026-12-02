# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — acessibilidade

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 0          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F306. F306 — A tela de login reprova em contraste e foi retirada do teste de acessibilidade

- **Fonte:** `docs/qa/03-ACHADOS.md:3125` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - /auth/forgot-password tem o token de contraste já corrigido no código mas continua fora do gate de a11y (PUBLIC_ROUTES)
- **Evidência no HEAD:**
  - tests/e2e/a11y-smoke.spec.ts:7-20 — comentário diz que `/auth/login` 'voltou a ser auditada' após ajuste de contraste (E-170); `PUBLIC_ROUTES = ["/", "/auth", "/auth/login"]` confirma a rota de login de volta ao teste
  - src/pages/auth/Login.tsx:102,137,141,148,153 — tokens trocados para `text-sidebar-foreground/70..80` (antes citado como 3.01:1 com /30..50)
  - git log: commit b2df526 'fix: contraste WCAG AA nos tokens e nos paineis escuros (E-170) (#238)' e 53f429a 'fix(a11y): zera o contraste WCAG AA nas rotas privadas (#276)'
