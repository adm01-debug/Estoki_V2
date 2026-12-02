# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — testes

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 2          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F261. F261 — E2E smoke cobre só 29 de ~85+ rotas e não checa NotFound

- **Fonte:** `docs/qa/03-ACHADOS.md:2715` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Lista ROUTES não gerada a partir de src/routes/*.tsx
  - Rotas WMS inteiras fora do smoke test
  - Nenhuma asserção contra 'Página não encontrada'
- **Evidência no HEAD:**
  - tests/e2e/routes-smoke.spec.ts:12-46 — array ROUTES ainda com exatamente 29 entradas (contado via regex no arquivo)
  - grep 'path=' em src/routes/*.tsx + src/App.tsx retorna 93 ocorrências (rotas reais declaradas), muito acima das 29 cobertas
  - tests/e2e/routes-smoke.spec.ts:94-100 — asserção só checa '#root não vazio' e ausência do texto de Error Boundary; nenhuma checagem de 'Página não encontrada'/NotFound

### F405. F405 - gate de cobertura mede recorte formado em boa parte por código morto

- **Fonte:** `docs/qa/03-ACHADOS.md:4230` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Remover os services mortos antes de subir o piso
  - Incluir src/hooks/** e src/features/**/hooks/** no recorte de cobertura
- **Evidência no HEAD:**
  - vitest.config.ts:20 ainda limita cobertura a src/services/**, src/features/**/services/** e src/lib/**
  - vitest.config.ts:26-31 ainda fixa thresholds lines:6, branches:8, functions:5, statements:6 — os mesmos valores citados no achado (6/8/5/6)
  - src/services/stockService.ts e batchService.ts (confirmados código morto/sem RPC no idx 790) continuam dentro do recorte de cobertura

### F406. F406 - testes das edge functions nunca executados

- **Fonte:** `docs/qa/03-ACHADOS.md:4240` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Os 37 arquivos de teste dentro das pastas individuais de função (fora de _shared/) continuam sem nenhum runner/gate
  - Correção sugerida original (rodar deno test nas 16 funções realmente usadas) ainda não foi feita — só _shared/ está coberto
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:106-112 agora instala Deno e roda 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/' (comentário nas linhas 103-105 do próprio arquivo confirma que isso foi adicionado para cobrir os 12 arquivos _\_test.ts/_.test.ts de _shared/)
  - .github/workflows/qa.yml:201 trava o gate final em steps.deno.outcome=='success' (apesar de continue-on-error:true no step, o outcome real ainda reprova o job)
  - find supabase/functions/_shared -name '_\_test.ts' -o -name '_.test.ts' = 12 arquivos, todos agora cobertos pelo comando acima
