# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — ci-infra

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 2          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F162. F162 — Job de deploy reporta sucesso sem publicar nada; staging e produção são a mesma URL

- **Fonte:** `docs/qa/03-ACHADOS.md:1648` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma falha real do job quando VERCEL_TOKEN está ausente ou inválido, em staging ou produção
  - Staging e produção continuam apontando para o mesmo domínio Vercel (estoki-v2.vercel.app)
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:61-62 — VERCEL_TOKEN ausente ainda gera '::warning::' e 'exit 0' (não falha o job)
  - .github/workflows/cd.yml:70-71 — token inválido idem, 'exit 0' com warning
  - .github/workflows/cd.yml:51 (staging) e :90 (production) — ambos environments apontam para a mesma url https://estoki-v2.vercel.app

### F314. F314 — Dockerfile de produção não consegue construir a imagem

- **Fonte:** `docs/qa/03-ACHADOS.md:3213` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das 3 correções sugeridas (devDependencies no build, versionar nginx.conf, node:22-alpine) foi aplicada
- **Evidência no HEAD:**
  - Dockerfile:5 `FROM node:18-alpine AS deps`; Dockerfile:13 `FROM node:18-alpine AS builder` (CI real usa Node 22/24 — ver F320)
  - Dockerfile:10 `RUN npm ci --only=production`; Dockerfile:31 `RUN npm run build` no estágio builder, que só tem as deps de produção (vite/typescript são devDependencies)
  - Dockerfile:43 `COPY nginx.conf /etc/nginx/nginx.conf`; `nginx.conf` não existe na raiz do repo (`ls nginx.conf` → No such file or directory)
