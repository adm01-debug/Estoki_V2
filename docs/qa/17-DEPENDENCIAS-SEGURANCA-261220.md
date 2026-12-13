# Dependencias e seguranca — estado em 20/12/2026

Registro do que foi medido e decidido nesta data. Complementa `10-PENDENCIAS-BLOQUEADAS.md`.

## Alertas abertos no Dependabot (branch default)

| Pacote     | Severidade          | Origem                                                   | Patch  | Estado                   |
| ---------- | ------------------- | -------------------------------------------------------- | ------ | ------------------------ |
| `unzipper` | **high** (Zip Slip) | `exceljs@4.4.0` -> `^0.10.11` (resolvia 0.10.14)         | 0.12.5 | **corrigido** na #1082   |
| `glob`     | moderate            | `exceljs` -> `archiver` -> `archiver-utils`/`zip-stream` | 14.0.6 | **mantido de proposito** |

### Por que `unzipper` foi corrigido

A falha permite escrita arbitraria de arquivo (Zip Slip) explorando validacao de caminho com prefixo irmao. A correcao foi por `overrides` em `package.json` (mesmo padrao dos outros overrides do repositorio), sem alteracao de codigo-fonte.

Evidencia coletada antes do merge:

- round-trip real de `.xlsx` com `exceljs` sobre `unzipper 0.12.5` (escrita 6456 bytes, leitura, releitura e reescrita) — OK;
- `npm ci` com o novo lockfile instalando 0.12.5;
- 33 arquivos / 139 testes de import-export, hooks e utils verdes;
- `npm run typecheck` limpo; `npm run build` ok;
- `npm audit`: `high` = 0.

### Por que `glob` fica como esta

`glob` 14 exige Node 20+ e troca a superficie de API usada por `archiver`/`workbox`. Forcar o override global quebraria o empacotamento de `.xlsx` e o build do PWA. Ja existe override pontual onde e seguro (`workbox-build` -> `glob ^14.0.6`). E divida tecnica registrada, nao risco aceito em silencio.

## PRs do Dependabot mantidas abertas (bump major)

| PR    | Pacote           | Salto            | Decisao                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----- | ---------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #1062 | `react-i18next`  | 16.6.6 -> 18.0.3 | **resolvida**: entregue pela #1084 (`cfe5a2a1a`), que aplicou o bump sobre a `main` atual com apenas `package.json` e lockfile. Verificado com `npm ci` real: typecheck limpo, build ok (33.93s), **213 arquivos / 1120 testes** verde, deploy de producao `success` as 07:28:34Z. PR do bot fechada como redundante                                                                                                                                                                                                                           |
| #1066 | `@capacitor/cli` | 8.6.3 -> 9.1.1   | **fechada sem merge** (07:29Z, por sessao paralela) com analise tecnica: CLI 9 exige `engines.node >= 24` e o repositorio/11 workflows usam Node 22; a PR subiria so o CLI, deixando `@capacitor/core`/`android`/`ios` em 8 (incompativel em `cap sync`). Upgrade v9 fica registrado como projeto coordenado. Continua valida a decisao de negocio "o Estoki tera app movel?" — a devDependency nao tem consumidor aqui (sem scripts `cap`/`android`/`ios`, sem pastas nativas) e o `capacitor.config.ts` aponta para o projeto Lovable antigo |

## PRs do Dependabot ja incorporadas (fechadas sem merge, com prova por pacote)

#1061 (`@radix-ui/*`, 26 pacotes), #1063 (`@tanstack/react-virtual`), #1064 (`@sentry/vite-plugin`), #1065 (`html5-qrcode`), #1067 (`@supabase/supabase-js`) — versoes da `main` iguais ou mais novas que as pedidas. Detalhe em `14-AUDITORIA-PRS-FECHADAS-261213.md`.
