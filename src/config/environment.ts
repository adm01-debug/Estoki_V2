/**
 * Configurações de Ambiente de Produção
 * Este arquivo centraliza todas as configurações que variam entre ambientes
 */

// Tipos de ambiente
export type Environment = "development" | "staging" | "production";

// Configuração base
interface EnvironmentConfig {
  name: Environment;
  apiUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  sentryDsn?: string;
  gaTrackingId?: string;
  features: {
    gamification: boolean;
    pwa: boolean;
    offlineMode: boolean;
    analytics: boolean;
    errorTracking: boolean;
    debugMode: boolean;
  };
  // Os slots de integracao (bitrix24/correios/nfe) foram removidos daqui: liam
  // VITE_BITRIX24_WEBHOOK_URL, VITE_CORREIOS_API_KEY e VITE_NFE_CERTIFICATE_PATH,
  // e VITE_* entra no bundle e fica publico. Segredo de integracao vive no
  // servidor (edge function/secret do projeto), nunca no cliente.
  limits: {
    maxUploadSize: number; // bytes
    maxBatchSize: number;
    apiTimeout: number; // ms
    cacheExpiry: number; // ms
  };
}

/**
 * Ambiente efetivo. `VITE_APP_ENV` e opcional: quando nao vem (caso da Vercel,
 * que so define o modo do build), caimos no modo do Vite — `.env` vale
 * "development" e o build de producao vale "production". Antes o padrao era
 * sempre "development", o que deixava `debugMode` ligado em producao.
 */
function resolverAmbiente(): Environment {
  const explicito = import.meta.env.VITE_APP_ENV as Environment | undefined;
  if (explicito === "development" || explicito === "staging" || explicito === "production") {
    return explicito;
  }
  if (import.meta.env.PROD) return "production";
  if (import.meta.env.DEV) return "development";
  return "staging";
}

// Carregar configuração do ambiente
function loadEnvConfig(): EnvironmentConfig {
  const env = resolverAmbiente();

  const baseConfig: EnvironmentConfig = {
    name: env,
    apiUrl: import.meta.env.VITE_API_URL || "",
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL || "",
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || "",
    sentryDsn: import.meta.env.VITE_SENTRY_DSN,
    gaTrackingId: import.meta.env.VITE_GA_ID,
    features: {
      // `VITE_ENABLE_*` e opcional e a Vercel nao define nenhuma: o padrao tem
      // que ser o do app (gamificacao e PWA ligados, offline so onde funciona),
      // senao um build sem a env desligava o recurso sem ninguem pedir. Para
      // desligar de proposito, basta `VITE_ENABLE_X="false"`.
      gamification: import.meta.env.VITE_ENABLE_GAMIFICATION !== "false",
      pwa: import.meta.env.VITE_ENABLE_PWA !== "false",
      offlineMode: import.meta.env.VITE_ENABLE_OFFLINE_MODE !== "false",
      analytics: !!import.meta.env.VITE_GA_ID,
      errorTracking: !!import.meta.env.VITE_SENTRY_DSN,
      debugMode: env === "development",
    },
    limits: {
      maxUploadSize: 10 * 1024 * 1024, // 10MB
      maxBatchSize: 100,
      apiTimeout: 30000,
      cacheExpiry: 5 * 60 * 1000, // 5 minutos
    },
  };

  // Ajustes específicos por ambiente
  if (env === "production") {
    baseConfig.limits.cacheExpiry = 15 * 60 * 1000; // 15 minutos em produção
    baseConfig.features.debugMode = false;
  }

  return baseConfig;
}

export const envConfig = loadEnvConfig();

// Helpers
// `import.meta.env.PROD` é o modo do Vite: true quando o build roda em modo produção,
// mesmo que VITE_APP_ENV não esteja definido (é o que derrubava o reporte de erro em prod).
export const isProduction = () => envConfig.name === "production" || import.meta.env.PROD;
export const isDevelopment = () => envConfig.name === "development" || import.meta.env.DEV;
export const isStaging = () => envConfig.name === "staging";

// Validar configuração obrigatória
export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!envConfig.supabaseUrl) {
    errors.push("VITE_SUPABASE_URL não está configurado");
  }
  if (!envConfig.supabaseAnonKey) {
    errors.push("VITE_SUPABASE_ANON_KEY não está configurado");
  }

  // Fora da guarda de producao de proposito: era por estar dentro de
  // `isProduction()` que o aviso nunca aparecia (o ambiente se dizia development).
  if (!envConfig.sentryDsn) {
    errors.push("VITE_SENTRY_DSN recomendado para produção");
  }
  if (!envConfig.gaTrackingId) {
    errors.push("VITE_GA_ID ausente: analytics e rastreamento de eventos ficam desligados");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export default envConfig;
