# Plano de 190 etapas (front-end e contratos) — F9 · Estados de tela, formulários, i18n e SEO (E-181 → E-185)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 2                  | 3        | 0          | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-181. E-181 Padronizar loading, erro e vazio

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:477` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - RecebimentoPage.tsx ainda usa window.location.reload() como retry — confirmado
  - CircuitBreakersPage.tsx continua sem isError/ErrorState/try-catch — confirmado
  - contagem completa de páginas sem nenhum dos três estados não verificada nesta sessão (fora do escopo dos arquivos citados)
- **Evidência no HEAD:**
  - src/pages/GestaoTarefas.tsx:36,88,91 usa ErrorState+isError
  - src/pages/quality/QualityPage.tsx:11,16,122 idem
  - src/pages/admin/AuditLogPage.tsx:50,54,191 idem

### E-182. E-182 Formulários com validação e proteção contra duplo envio

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:479` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - os 6 formulários continuam sem react-hook-form+zodResolver — confirmado
  - não verificado nesta sessão se ainda restam os '6 arquivos com .mutate sem isPending' citados no achado original
- **Evidência no HEAD:**
  - src/lib/export.ts:18-26 csvCell() escapa aspas/',' e prefixa "'" em /^[=+\-@\t\r]/ — resolve o risco de CSV injection citado
  - src/pages/Posicoes.tsx:72-80 handleExport usa exportRowsToCSV (não mais join(','))
  - src/pages/Posicoes.tsx:71-79 mutateAsync agora dentro de try/catch com toast.error

### E-185. E-185 Tornar o i18n real nas telas operacionais

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:485` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - nenhuma tela operacional de picking, recebimento ou triagem usa useTranslation/t() — confirmado, migração por feature não começou
- **Evidência no HEAD:**
  - scripts/i18n-hardcoded-check.mjs:43,59,67 agora grava baseline por arquivo (perFile), não só total — resolve a brecha de regressão compensada citada
  - find src/i18n → não existe mais en-US.json (só en.json, pt-BR.json, es.json)
  - src/i18n/index.ts:25-26 supportedLngs e load: "currentOnly" presentes
