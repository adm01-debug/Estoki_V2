# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — storage

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 0          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F260. F260 — Foto de triagem e assinatura de conferência salvas com URL pública em bucket privado

- **Fonte:** `docs/qa/03-ACHADOS.md:2705` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - AssinaturaConferenciaDialog.tsx ainda não foi trocado de getPublicUrl para createSignedUrl
- **Evidência no HEAD:**
  - src/hooks/useTriagemFotos.ts:66 — agora usa .createSignedUrl(data.path, 60*60*24*7, {download:false}) (corrigido)
  - git log -- src/hooks/useTriagemFotos.ts mostra fa53520 fix(triagem): rota com id, tratamento sem id e fotos assinadas (F032/F033/F035) (#196)
  - src/components/conferencia/AssinaturaConferenciaDialog.tsx:56 — AINDA usa supabase.storage.from('triagem-fotos').getPublicUrl(fileName); assinaturaUrl = urlData.publicUrl
