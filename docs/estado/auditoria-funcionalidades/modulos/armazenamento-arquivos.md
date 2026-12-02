# Armazenamento de arquivos

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 0             | 6        | 2                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge Function download-file (Download de Arquivo)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:862` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub de eco, sem lógica de download/signed URL
  - Schema genérico sem path/bucket obrigatórios
  - Sem withLogging()
  - Nenhum chamador real
  - Bucket 'files' não existe em nenhuma migration
- **Evidência no HEAD:**
  - supabase/functions/download-file/index.ts:1-29 — continua stub puro: cria o client Supabase (linhas 13-16) mas nunca chama storage.download/createSignedUrl; devolve apenas {success, function, timestamp, ...payload} (linhas 17-25)
  - supabase/functions/download-file/index.ts:11 valida com GenericPayloadSchema (schema genérico), sem exigir path/bucket
  - grep 'download-file' em src/, supabase/functions/ (fora da própria pasta) = 0 ocorrências: ainda sem chamador

### M2. merge-pdfs usa merged_documents inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:164` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Tabela merged_documents continua inexistente
  - Merge continua simulado, sem biblioteca real de PDF
  - Sem chamador em src/
- **Evidência no HEAD:**
  - supabase/functions/merge-pdfs/index.ts:58-65 código idêntico ao da auditoria antiga: await supabase.from("merged_documents").insert(...), comentário '// Simular merge concatenando headers' (linha ~52) e download_url fake 'https://storage.example.com/merged/...'
  - .edges-tabelas-baseline.json lista 'merged_documents': ['merge-pdfs'] como referência quebrada ainda no HEAD (gerado 2026-11-26, 2 dias antes do HEAD)
  - grep -rl 'merge-pdfs' src/ não retorna nada — sem chamador

### M3. Edge Function delete-file (Deletar Arquivo)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:863` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem checagem de autorização (service_role, não lê Authorization)
  - Nenhum chamador real (só código morto)
  - Falta withLogging()
  - Bucket 'files' não existe em nenhuma migration
- **Evidência no HEAD:**
  - supabase/functions/delete-file/index.ts:1-23 — código idêntico ao da auditoria anterior: CORS (linha 6), Zod via DeleteFileSchema (linha 10), service_role sem ler Authorization (linhas 13-16), storage.from(bucket\|\|'files').remove (linha 17)
  - grep 'delete-file' em src/, supabase/functions/ (fora da própria pasta) = 0 ocorrências: ainda sem chamador
  - grep 'withLogging' no arquivo = 0: ainda sem logging

### M4. Edge Function upload-file (Upload de Arquivo)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:861` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem validação Zod (tamanho/tipo de arquivo)
  - Nome de arquivo não sanitizado (aceita '/' ou '..')
  - Sem checagem de autorização (service_role)
  - Nenhum chamador real
  - Falta withLogging()
  - Bucket 'files' não criado em migration
- **Evidência no HEAD:**
  - supabase/functions/upload-file/index.ts:1-29 — código idêntico ao da auditoria anterior: sem Zod (lê file/folder direto de formData, linhas 7-9), nome do arquivo usa file.name sem sanitização (linha 14: `${folder}/${Date.now()}-${file.name}`), upload real em storage.from('files') (linhas 14-19)
  - grep 'upload-file' em src/, supabase/functions/ (fora da própria pasta) = 0 ocorrências: ainda sem chamador
  - grep 'withLogging' no arquivo = 0

### M5. Supabase Storage

- **Fonte:** `README.md:32 \| README_PT.md:32` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - getPublicUrl ainda chamado sobre bucket privado em AssinaturaConferenciaDialog.tsx:56
  - Bucket 'backups' ainda sem migration
- **Evidência no HEAD:**
  - Só 'triagem-fotos' é criado via migration (supabase/migrations/20251220143942_...sql:2) e tornado privado em 20260404160737_...sql:2
  - src/components/conferencia/AssinaturaConferenciaDialog.tsx:56 continua usando supabase.storage.from("triagem-fotos").getPublicUrl(fileName) num bucket que é privado desde 20260404160737
  - 'backups' continua sem migration (ver idx 475)

### M6. backups é bucket de Storage (backupService)

- **Fonte:** `docs/agentes/regras-dominio.md:83-84` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Bucket 'backups' nunca criado em migration
  - backupService ainda sem consumidor de UI
- **Evidência no HEAD:**
  - src/services/backupService.ts:5,13-15,21 continua usando supabase.storage.from("backups")
  - Nenhuma migration cria bucket 'backups' (grep storage.buckets em supabase/migrations/*.sql só retorna as 2 linhas sobre 'triagem-fotos')
  - supabase/functions/backup-database/index.ts:39 continua .from("backups") e .edges-tabelas-baseline.json lista 'backups': ['backup-database'] como referência a tabela inexistente, confirmando que o bug persiste no HEAD

### M7. upload-file usa files inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:181` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Bucket 'files' continua inexistente
  - Sem auth, sem Zod, sem withLogging, sem chamador
- **Evidência no HEAD:**
  - supabase/functions/upload-file/index.ts (90 linhas totais, arquivo completo lido no HEAD): ainda serve() puro sem withLogging, sem auth, 'formData.get("file") as File' sem checagem de tipo, catch genérico 'JSON.stringify({ error: error.message })' com status 400, getPublicUrl assumindo bucket público
  - Nenhuma migration cria bucket 'files' (grep storage.buckets em supabase/migrations/*.sql)
  - .edges-tabelas-baseline.json lista 'files': ['upload-file'] como referência quebrada ainda no HEAD

### M8. upload-image usa images inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:182` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem chamador em src/ — função continua código morto
  - Opção de bucket 'backups' no Set aponta para bucket inexistente em qualquer migration
  - Ainda sem schema Zod formal (z.object) nem withLogging
- **Evidência no HEAD:**
  - RESOLVIDO O BUG CENTRAL no commit 37217c6 (PR #368, HEAD atual): supabase/functions/upload-image/index.ts:7-12 agora usa BUCKETS = new Set(["triagem-fotos", "backups"]) com default 'triagem-fotos' (bucket que existe), comentário explícito nas linhas 8-10: 'Antes escrevia no bucket images, que não existe'
  - Agora exige sessão (exigirSessao na linha 4/27-28) em vez de service_role anônimo, e valida manualmente MIME (TIPOS, linha 13) e tamanho (MAX_BYTES, linha 12) via semValidacao (envelope.ts) em vez de 'as File' sem checagem
  - git log -- supabase/functions/upload-image/index.ts confirma o commit 37217c6 como a mudança mais recente
