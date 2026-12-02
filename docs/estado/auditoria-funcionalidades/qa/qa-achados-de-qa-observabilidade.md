# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — observabilidade

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 1          | 2                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F369. F369 — withLogging() aplicado em só 2 de 247 edge functions

- **Fonte:** `docs/qa/03-ACHADOS.md:3858` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - as funções realmente chamadas pelo app ainda não têm withLogging() aplicado
- **Evidência no HEAD:**
  - find supabase/functions -mindepth 1 -maxdepth 1 -type d (excluindo _shared/tests): 247 diretórios de função
  - grep -rl "withLogging" supabase/functions --include=index.ts: só supabase/functions/db-alert-monitor/index.ts e supabase/functions/metrics/index.ts — exatamente 2/247, igual ao achado

### F370. F370 — Sentry e Google Analytics não ativos no deploy de produção

- **Fonte:** `docs/qa/03-ACHADOS.md:3868` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - depende de configuração de variáveis de ambiente no projeto de deploy, fora do alcance de leitura estática do repositório
- **Evidência no HEAD:**
  - src/lib/sentry.ts:33-34 continua só inicializando com `import.meta.env.PROD && VITE_SENTRY_DSN` — código inalterado em relação ao achado
  - não há build de produção neste checkout (pasta dist/ inexistente) e as variáveis de ambiente do projeto Vercel não são visíveis no repositório — se VITE_SENTRY_DSN/VITE_GA_ID estão preenchidas lá é fato de produção, fora do alcance de leitura estática

### F371. F371 — Painel de saúde do backend e a função metrics não publicada

- **Fonte:** `docs/qa/03-ACHADOS.md:3878` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - não é possível confirmar sem acesso a produção se a função metrics está deployada com METRICS_TOKEN configurado
  - a causa descrita no achado original não corresponde ao código atual: o painel usa backend-health, não metrics
- **Evidência no HEAD:**
  - supabase/functions/metrics/index.ts existe no repo
  - base_fatos_head.md:164 lista 'metrics' entre as 206 edge functions 'sem chamador' (nenhum src/migration/workflow chama)
  - src/pages/admin/BackendHealthPage.tsx:125-127: `useQuery({queryKey:["backend-health"], queryFn: ... supabase.functions.invoke<HealthReport>("backend-health", ...)})` — o painel /admin/saude-backend chama a função 'backend-health', não 'metrics'
