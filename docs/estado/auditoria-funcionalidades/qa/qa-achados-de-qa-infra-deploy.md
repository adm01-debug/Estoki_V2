# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — infra-deploy

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 2          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F057. F057 — dois endereços de produção, cada um ligado a um banco diferente

- **Fonte:** `docs/qa/03-ACHADOS.md:605` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - nenhum dos dois endereços foi desligado ou redirecionado
  - cors.ts, deploy.md e AGENTS.md não foram alinhados a uma decisão
  - não testei os dois domínios por HTTP nesta sessão (não acesso produção) — a verificação completa do achado original foi feita com probes reais, que não refiz; o que se pode afirmar é que nada no repo mudou para resolver a causa
- **Evidência no HEAD:**
  - supabase/functions/_shared/cors.ts:11-14 — `ORIGENS_CONHECIDAS` ainda lista `https://estoki.lovable.app` junto com `https://estoki-v2.vercel.app` e `https://estoki-main.vercel.app`
  - docs/agentes/deploy.md:1-20 — continua descrevendo a contradição Lovable (CI) vs Vercel (repo) como 'NÃO VERIFICADO' e decisão pendente do dono
  - AGENTS.md:105-107 — mesma frase, inalterada: 'qual é a produção viva é NÃO VERIFICADO e a escolha é do dono'

### F058. F058 — endereço do Lovable aponta para banco sem as tabelas do sistema

- **Fonte:** `docs/qa/03-ACHADOS.md:615` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - deploy do Lovable não foi desativado nem reapontado para o projeto Supabase oficial
  - endereço não foi removido da allowlist de CORS
  - não reprobei as 86 tabelas via REST nesta sessão (depende de acesso de rede a produção, fora do escopo desta tarefa) — a conclusão aqui é só sobre o estado do repo, que não mudou
- **Evidência no HEAD:**
  - supabase/functions/_shared/cors.ts:12 — `https://estoki.lovable.app` continua na allowlist de CORS
  - docs/agentes/deploy.md:10 — referência ao Lovable como possível produção continua, sem nota de desativação
  - git log nesses dois arquivos não mostra commit tratando esse achado
