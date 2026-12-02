# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — repositorio (branches, PRs, refs, stash) + edge functions + banco

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 0          | 1                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F438. F438 — Auditoria dos descartes: nenhuma branch/PR/stash/ref com trabalho perdido

- **Fonte:** `docs/qa/03-ACHADOS.md:4577` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Não há como confirmar ou refutar as contagens de refs/PRs/stash/branches sem acesso ao estado completo do remoto GitHub.
- **Evidência no HEAD:**
  - Este checkout não reproduz o universo auditado: `git stash list` vazio, `git branch` lista 4 locais, `git branch -r` lista 5 remotas, `git for-each-ref` não mostra `refs/pull/*` nem `refs/autosave/*` — nenhum dos números do achado (342 refs/pull, 21 PRs fechadas, 38 branches locais, 17 autosave, 1 stash) é verificável a partir deste clone
  - O achado em si é uma auditoria pontual de histórico de git/GitHub feita em outra sessão com acesso ao remoto completo (`Verificação: EXECUTADO`), não uma mudança de código com assinatura estática persistente no HEAD atual
