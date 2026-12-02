# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — codigo-morto

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 1          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F315. F315 — 16 services de src/services continuam sem nenhum consumidor

- **Fonte:** `docs/qa/03-ACHADOS.md:3223` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 16 services mortos foi removido
- **Evidência no HEAD:**
  - grep por consumidor fora do próprio arquivo/index/testes confirma 0 ocorrências para: abcService, alertService, analyticsService, backupService, barcodeService, batchService, categoryService, customerService, gamificacaoService, locationService, lotService, notificacaoService, relatorioService, stockService, supplierService, warehouseService — os mesmos 16 do achado original
  - services 'vivos' continuam vivos: inventoryService(1), movimentacaoService(1), productService(1), qualityService(1), receivingService(1), authService(1), orderService(2), auditService(3)
