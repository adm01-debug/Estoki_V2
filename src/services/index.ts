// Barrel dos services. Ele NAO e importado por ninguem hoje (`grep -rn 'from "@/services"' src`
// nao retorna nada); os consumidores importam o arquivo direto. Mantido porque e o indice da
// camada — mas reexportar modulo morto fazia o `export *` arrastar codigo quebrado para dentro do
// grafo de tipos.
export * from "./alertService";
export * from "./auditService";
export * from "./authService";
export * from "./backupService";
export * from "./barcodeService";
export * from "./batchService";
export * from "./gamificacaoService";
export * from "./inventoryService";
export * from "./movimentacaoService";
export * from "./notificacaoService";
export * from "./orderService";
export * from "./productService";
export * from "./qualityService";
export * from "./receivingService";
export * from "./relatorioService";
