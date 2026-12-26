import * as Sentry from "@sentry/react";
import { logger } from "@/utils/logger";
import {
  assinaturaDoEvento,
  criarTetoPorSessao,
  limparEvento,
  limparSpan,
  limparTrilha,
} from "@/lib/sentryPrivacidade";

interface SentryUser {
  id: string;
  email?: string;
}

/**
 * Remove PII conhecida (email, tokens, senhas) do payload antes de enviar
 * ao Sentry, mesmo quando aparece dentro de mensagens ou contextos custom.
 */
export function scrubPII<T>(value: T): T {
  if (value == null || typeof value !== "object") return value;
  if (Array.isArray(value)) {
    return value.map((item) => scrubPII(item)) as unknown as T;
  }
  const clone: Record<string, unknown> = { ...(value as Record<string, unknown>) };
  for (const key of Object.keys(clone)) {
    if (/token|password|secret|authorization|email|cpf|cnpj/i.test(key)) {
      clone[key] = "[redacted]";
    } else if (clone[key] && typeof clone[key] === "object") {
      clone[key] = scrubPII(clone[key]);
    }
  }
  return clone as unknown as T;
}

let initialized = false;

export function initSentry(): void {
  if (initialized) return;
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!import.meta.env.PROD || !dsn) {
    if (import.meta.env.DEV) logger.debug("Sentry desabilitado (dev ou DSN ausente)");
    return;
  }

  const cabeNoTeto = criarTetoPorSessao();

  // Decisão do dono (25/12/2026): Sentry online e nenhuma informação de pessoa sai
  // do sistema. Sem gravação de tela; a última barreira é `lib/sentryPrivacidade`.
  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    release: import.meta.env.VITE_APP_VERSION as string | undefined,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 0.15,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    // GUARD: a partir do SDK 11 a coleta vem LIGADA por padrão (IP, cookies, cabeçalhos,
    // corpo e query string das requisições). Cada categoria é desligada às claras.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: { allow: ["user-agent"] },
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
    },
    denyUrls: [/^chrome-extension:\/\//, /^moz-extension:\/\//, /^safari(-web)?-extension:\/\//],
    beforeBreadcrumb: limparTrilha,
    // Spans não passam pelo `beforeSend`.
    beforeSendSpan: limparSpan,
    beforeSend(event) {
      if (event.extra) event.extra = scrubPII(event.extra);
      if (event.contexts) event.contexts = scrubPII(event.contexts);
      limparEvento(event);
      // O plano gratuito aceita 5.000 erros por mês somando todos os sistemas.
      return cabeNoTeto(assinaturaDoEvento(event)) ? event : null;
    },
  });
  initialized = true;
}

export function captureException(error: unknown, context?: Record<string, unknown>) {
  if (import.meta.env.DEV) {
    console.error("[captureException]", error, context);
    return;
  }
  Sentry.captureException(error, context ? { extra: scrubPII(context) } : undefined);
}

export function addBreadcrumb(category: string, message: string, data?: Record<string, unknown>) {
  Sentry.addBreadcrumb({
    category,
    message,
    level: "info",
    data: data ? scrubPII(data) : undefined,
  });
}

export function setUser(user: SentryUser | null) {
  if (!user) return Sentry.setUser(null);
  // Nunca enviar email — apenas identificador opaco.
  Sentry.setUser({ id: user.id });
}

export function clearUser() {
  Sentry.setUser(null);
}

// F695: `src/utils/logger.ts` chamava `window.Sentry.*`, mas nada atribuia esse global — o SDK
// era inicializado como modulo e todo erro de producao do logger morria no vazio (so o
// console e o buffer local recebiam). Ponteiro unico: o SDK real exposto no global que o
// logger ja consulta, para nao haver dois Sentry na mesma pagina.
export function publicarSentryNoGlobal(): void {
  if (typeof window === "undefined") return;
  window.Sentry = {
    captureException: (error, context) => {
      Sentry.captureException(error, { extra: context?.extra, tags: context?.tags });
    },
    addBreadcrumb: (breadcrumb) => {
      Sentry.addBreadcrumb({
        category: breadcrumb.category,
        level: (breadcrumb.level ?? "info") as Parameters<typeof Sentry.addBreadcrumb>[0]["level"],
        message: breadcrumb.message,
        data: breadcrumb.data,
      });
    },
  };
}
