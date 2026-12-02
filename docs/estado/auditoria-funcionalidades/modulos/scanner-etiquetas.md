# Scanner e etiquetas

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 3             | 8        | 8                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. @zxing/library@0.23.0 exige node >=24 vs CI node 22

- **Fonte:** `docs/estado/EVIDENCIAS.md:390-392` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Dependência engines>=24 incompatível com os workflows em node 22 (quase todos, exceto automation-local)
- **Evidência no HEAD:**
  - package.json:120 ainda '@zxing/library': '^0.23.0'
  - package-lock.json:8365-8377 node_modules/@zxing/library version 0.23.0, engines.node '>= 24.0.0'
  - grep node-version .github/workflows/*.yml: ci.yml:21,64='22', qa.yml:24='22', cd.yml:31='22', contexto.yml:100='22', db-manifesto.yml:45='22', inventario-estado.yml:37='22'; só automation-local.yml:35='24' — mesmo descompasso de antes

### M2. Componente Geração de QR Code (QRCodeGenerator.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:511` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Doc cita arquivo que nunca existiu; geração continua duplicada em dois lugares sem componente compartilhado
- **Evidência no HEAD:**
  - find src -iname 'QRCodeGenerator*': nenhum resultado — arquivo continua inexistente
  - src/pages/Etiquetas.tsx:22,164 continua gerando QR via QRCode.toDataURL (pacote 'qrcode')
  - src/components/etiquetas/GeradorEtiquetas.tsx:2,49 duplica a mesma lógica de geração

### M3. Componente Scanner Universal (BarcodeScanner.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:508` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Componente permanece sem nenhum consumidor em src/
- **Evidência no HEAD:**
  - src/components/scanner/BarcodeScanner.tsx continua existindo (28 função exportada) e reexportado em index.ts:1
  - grep 'BarcodeScanner' em src/ (fora do próprio arquivo/index.ts): só aparece 'useBarcodeScanner' (hook diferente, não o componente) — nenhuma tela consome <BarcodeScanner
  - git log -1 -- src/components/scanner/BarcodeScanner.tsx: só tocado por 16c31ba (codemod Tailwind 3→4), sem mudança funcional

### M4. Componente Scanner com Câmera (CameraScanner.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:509` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo com esse nome nunca foi criado
- **Evidência no HEAD:**
  - find src -iname 'CameraScanner*': nenhum resultado
  - grep -rn 'CameraScanner' src/: vazio — continua sem esse componente; captura por câmera continua em QRScanner.tsx/BarcodeScanner.tsx

### M5. Dependência jsqr ^1.4.0 (Leitura QR JS)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:519` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dependência declarada e nunca usada
- **Evidência no HEAD:**
  - package.json:141 ainda declara "jsqr": "^1.4.0"
  - grep -rni 'jsqr' src/ tests/: nenhum resultado — continua sem nenhum import

### M6. Edge function validate-ean (Validar EAN)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:528` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma validação real de EAN implementada
  - Sem chamador (código morto)
- **Evidência no HEAD:**
  - supabase/functions/validate-ean/index.ts:17-25: ainda retorna success:true ecoando o payload, sem validar dígito verificador EAN
  - supabase/functions/validate-ean/index.ts:13-16: cliente service_role criado e não usado
  - sem withLogging() (grep vazio)

### M7. Story ScannerButton

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:144` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Componente ScannerButton inexistente
  - Story inexistente
  - Storybook não configurado
- **Evidência no HEAD:**
  - grep -rn ScannerButton src/: zero resultados — componente não existe
  - find . -name '_.stories._' fora de node_modules: zero arquivos
  - .storybook/ ainda inexistente

### M8. Teste Display QRCode

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:79` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - QRCode.test.tsx continua não existindo
- **Evidência no HEAD:**
  - src/components/display/QRCode.tsx existe
  - find . -iname 'QRCode.test*' (fora node_modules) no HEAD 37217c6: 0 arquivos

### M9. Dependência @zxing/library (Leitura de Barcode)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:517` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Único uso continua em componente órfão; dependência não roda na prática
- **Evidência no HEAD:**
  - package.json:120 ainda declara "@zxing/library": "^0.23.0" (doc cita ^0.20.0, divergência mantida)
  - grep -rln 'zxing' src/: só src/components/scanner/BarcodeScanner.tsx (import dinâmico de BrowserMultiFormatReader) — mesmo componente do idx 384, sem consumidor

### M10. Dependência jsbarcode ^3.11.6 (Geração de Barcode)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:520` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma tela gera código de barras com jsbarcode; componente permanece órfão
- **Evidência no HEAD:**
  - package.json:138 ainda declara "jsbarcode": "^3.11.6"
  - grep -rln 'jsbarcode\|JsBarcode' src/: só src/components/wms/BarcodeDisplay.tsx
  - grep -rn 'BarcodeDisplay' em src/ fora do próprio arquivo: vazio — continua sem consumidor

### M11. Dependência qrcode.react (QR Code React)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:522` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Único uso continua sem consumidor; QR real do produto usa outro pacote
- **Evidência no HEAD:**
  - package.json:151 ainda declara "qrcode.react": "^4.2.0" (doc cita ^3.1.0, divergência mantida)
  - src/components/display/QRCode.tsx:2,19 único uso (importa QRCodeSVG)
  - grep -rn 'display/QRCode' em src/ fora do próprio arquivo: vazio; src/components/display/ não tem index.ts barrel — componente continua órfão

### M12. Edge function generate-barcode (Gerar Código de Barras)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:529` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem lógica real de geração/validação de barcode
  - Sem withLogging()
  - catch devolve 400 em vez de 500
  - Nenhum chamador no repo
- **Evidência no HEAD:**
  - supabase/functions/generate-barcode/index.ts:16-24: ainda stub de eco (success:true + ...v.data), nenhuma lógica de geração de código de barras
  - supabase/functions/generate-barcode/index.ts:12-15: cliente service_role criado e nunca usado
  - supabase/functions/generate-barcode/index.ts:26: catch devolve 400 (erro interno deveria ser 500)

### M13. Edge function ocr-document (OCR de Documento)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:530` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Função 'ocr-document' continua inexistente (nome divergente dos docs)
  - scanner-ocr sem Zod e sem withLogging()
  - useScanner.ts:182 ainda usa any
- **Evidência no HEAD:**
  - supabase/functions/ocr-document/ ainda não existe (ls falhou)
  - Equivalente real: supabase/functions/scanner-ocr/index.ts:16 (LOVABLE_API_KEY), :18-19 (formData sem Zod), :34 chama ai.gateway.lovable.dev para OCR
  - scanner-ocr/index.ts: sem withLogging() e sem import de zod/schemas (grep vazio)

### M14. Edge function print-labels (Impressão de Etiquetas)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:531` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome 'print-labels' continua inexistente
  - label-print continua stub de eco e código morto
  - print-label melhorou a lógica de negócio (dados reais de produto/posição) mas ainda não tem nenhum chamador (código morto)
  - Sem withLogging() em nenhuma das duas
- **Evidência no HEAD:**
  - supabase/functions/print-labels/ não existe (ls falhou)
  - supabase/functions/label-print/index.ts: inalterado, GenericPayloadSchema + __raw sem validar (linha 19), sem withLogging(), stub list sem chamador
  - supabase/functions/print-label/index.ts: reescrito — agora usa exigirSessao() (linha 46), PrintLabelSchema com z.discriminatedUnion real (linhas 14-25), consulta produtos/posicoes_estoque reais (linhas 63-92) e erroInterno() (linha 111) em vez de stub de eco

### M15. Polyfill BarcodeDetector com @zxing/library

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:152` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Componente BarcodeScanner sem nenhum consumidor em tela real — polyfill nunca roda em produção
  - catch vazio engole erro por frame
  - Sem teste
- **Evidência no HEAD:**
  - src/components/scanner/BarcodeScanner.tsx:27 hasBarcodeDetector; :57 fallback dinâmico '@zxing/library'; :133-147 decodeFromCanvas
  - grep -rn 'from "@/components/scanner' src/ fora da própria pasta: só QRScanner (QuickScanner.tsx:2, PutawayPage.tsx:20) e ScannerOCR (Scanner.tsx:4) — BarcodeScanner continua sem nenhum import/uso em tela real
  - src/hooks/useBarcodeScanner.ts (hook diferente, não importa o componente BarcodeScanner) também não tem nenhum chamador (grep -rln useBarcodeScanner fora do próprio arquivo: vazio)

### M16. label-print usa shipments inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:163` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Query 'shipping_label' incompatível com o schema real de shipments (sem order_id/weight/tracking_code)
  - Tabela 'customers' referenciada não existe em nenhuma migration
  - Sem chamador (código morto) e sem withLogging
- **Evidência no HEAD:**
  - A tabela shipments agora existe (supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3) — a premissa original ('tabela não existe') não é mais verdadeira
  - Mas supabase/functions/label-print/index.ts:64-78 ('shipping_label') consulta .select('_, order:orders(_, customer:customers(*))') e lê shipment.tracking_code, shipment.weight, shipment.order?.customer?.name — a tabela real (migration acima) só tem id, tracking_number, carrier, current_status, last_tracking_update, tracking_events, sem order_id/weight/tracking_code; e a tabela 'customers' não exis
  - grep -rln label-print fora da própria pasta: vazio — continua sem chamador em src/, outra edge, cron ou migration
