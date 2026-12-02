# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — edge-functions + front

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 1          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F045. F045 — Backend é fachada: maioria das edge functions não toca dado e front só chama 7

- **Fonte:** `docs/qa/03-ACHADOS.md:432` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma das 5-8 operações críticas (triagem, putaway, picking, expedição, ajuste de inventário) sugeridas na correção foi migrada para RPC seguindo o padrão move_stock
  - as pastas-molde sem implementação não foram apagadas nem marcadas como não implementadas
- **Evidência no HEAD:**
  - recontagem no HEAD: `for f in supabase/functions/*/index.ts; do grep -qE '\.from\(\|\.rpc\(\|\.storage\|\.auth\.' "$f" \|\| sem_acesso++; done` -> total=247, sem_acesso_dados=128 (era 133 no achado — melhora marginal de 5)
  - `grep -rho 'functions\.invoke("[a-z0-9-]*"' src/ \| sort -u` -> ainda exatamente 7 nomes: gerar-desafios-diarios, scanner-ocr, send-email-alert, webauthn-{auth,register}-{options,verify}
  - o diagnóstico central do achado (maioria das 247 pastas sem acesso a dado; front só chama um punhado) continua verdadeiro no HEAD, apenas com números levemente menores
