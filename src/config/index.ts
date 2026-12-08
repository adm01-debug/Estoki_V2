/**
 * Config Module - Barrel Export
 */

import { logger } from "@/utils/logger";

// Environment
export {
  envConfig,
  isProduction,
  isDevelopment,
  isStaging,
  validateConfig,
  type Environment,
} from "./environment";

// API Client
export {
  apiClient,
  ApiClient,
  type RequestConfig,
  type ApiResponse,
  type ApiError,
} from "./api-client";

// Error Handler
export {
  createAppError,
  isAppError,
  logError,
  setupGlobalErrorHandler,
  useErrorHandler,
  ErrorCode,
  type AppError,
} from "./error-handler";

// Analytics
export {
  analytics,
  trackEvent,
  initPerformanceTracking,
  EventCategory,
  EventAction,
} from "./analytics";

// Bitrix24
export { Bitrix24Client, lalamove, expedicao, SPA_CONFIG } from "./bitrix24-client";

// Feature Flags (F360): a fonte unica e a tabela `feature_flags`, lida por
// `@/lib/featureFlags` e consumida por `@/hooks/useFeatureFlag`. O conjunto por
// ambiente que morava em `./feature-flags` foi aposentado — ele nunca era
// alcancado por nenhuma tela e devolvia o conjunto de `development` em producao.
export { featureFlags } from "@/lib/featureFlags";
export { useFeatureFlag, useFeatureFlagsLigadas } from "@/hooks/useFeatureFlag";

// App Config
export const APP_CONFIG = {
  name: "ESTOKI",
  version: "1.0.0",
  company: "ESTOKI",
};

// Validacao de ambiente no boot. Quem chama e `lib/init.ts`, que decide o resto
// (error handler, analytics, service worker) pelos proprios flags. Antes esta funcao
// refazia esses tres passos em paralelo, sem await, duplicando o que o chamador ja fazia.
export async function initializeApp(): Promise<boolean> {
  const {
    validateConfig: validate,
    isProduction: isProd,
    envConfig: env,
  } = await import("./environment");
  const { valid, errors } = validate();
  if (!valid) {
    logger.warn("[CONFIG] Validation warnings", { errors });
  }
  if (!isProd()) {
    logger.info("[APP] Initialized", { mode: env.name });
  }
  return valid;
}
