import { envConfig, isProduction } from "../config/environment";

type LogLevel = "info" | "warn" | "error" | "debug";

interface LogMetadata {
  [key: string]: unknown;
}

// Campos que nunca podem ir para o console/breadcrumb do Sentry. A lista veio do
// `lib/logger.ts` (que tinha mascara de PII e ficou sem importador): aqui ela vale
// para o logger vivo.
const PII_FIELDS = new Set([
  "password",
  "senha",
  "token",
  "secret",
  "apikey",
  "api_key",
  "cpf",
  "cnpj",
  "authorization",
  "cookie",
  "session",
  // F695: dado de pessoa que nao estava na lista e vazava para o Sentry e para o console.
  "email",
  "e-mail",
  "nome",
  "name",
  "telefone",
  "phone",
  "celular",
  "endereco",
  "endereço",
  "address",
]);

function maskPII(valor: unknown): unknown {
  if (valor instanceof Error) {
    return { message: valor.message, name: valor.name };
  }
  if (Array.isArray(valor)) return valor.map(maskPII);
  if (valor && typeof valor === "object") {
    const mascarado: Record<string, unknown> = {};
    for (const [chave, conteudo] of Object.entries(valor as Record<string, unknown>)) {
      mascarado[chave] = PII_FIELDS.has(chave.toLowerCase()) ? "***" : maskPII(conteudo);
    }
    return mascarado;
  }
  return valor;
}

declare global {
  interface Window {
    Sentry?: {
      captureException: (
        error: unknown,
        context?: { extra?: LogMetadata; tags?: Record<string, string> }
      ) => void;
      addBreadcrumb?: (breadcrumb: {
        category?: string;
        level?: string;
        message?: string;
        data?: LogMetadata;
      }) => void;
    };
  }
}

class Logger {
  private isDev = !isProduction();

  private formatMessage(level: LogLevel, message: string, metadata?: LogMetadata): string {
    const timestamp = new Date().toISOString();
    const meta = metadata ? ` | ${JSON.stringify(maskPII(metadata))}` : "";
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${meta}`;
  }

  info(message: string, metadata?: LogMetadata) {
    if (this.isDev) {
      console.info(this.formatMessage("info", message, metadata));
    }
    if (isProduction()) {
      // F345: sem isso o `if (this.isDev)` acima descartava toda metrica de
      // producao. Sentry captura como breadcrumb (aparece no contexto do erro)
      // e o buffer fica consultavel via `logger.getBuffer()` em campo.
      this.pushBuffer("info", message, metadata);
      const sentry = typeof window !== "undefined" ? window.Sentry : undefined;
      // F695: `metadata` ia cru para o Sentry, driblando o maskPII do console.
      sentry?.addBreadcrumb?.({
        category: "app",
        level: "info",
        message,
        data: maskPII(metadata) as LogMetadata,
      });
    }
  }

  private buffer: Array<{ level: LogLevel; message: string; metadata?: LogMetadata; at: string }> =
    [];

  private pushBuffer(level: LogLevel, message: string, metadata?: LogMetadata) {
    this.buffer.push({ level, message, metadata, at: new Date().toISOString() });
    if (this.buffer.length > 200) this.buffer.shift();
  }

  /** Ultimas 200 entradas — leitura local, sem rede. */
  getBuffer() {
    return [...this.buffer];
  }

  warn(message: string, metadata?: LogMetadata) {
    console.warn(this.formatMessage("warn", message, metadata));
  }

  error(message: string, error?: unknown, metadata?: LogMetadata) {
    const errorMeta =
      error instanceof Error
        ? { ...metadata, stack: error.stack, message: error.message }
        : { ...metadata, error };

    console.error(this.formatMessage("error", message, errorMeta));

    if (isProduction() && envConfig.sentryDsn && typeof window !== "undefined") {
      if (window.Sentry) {
        window.Sentry.captureException(error || new Error(message), {
          extra: maskPII(metadata) as LogMetadata,
          tags: { level: "error" },
        });
      }
    }
  }

  debug(message: string, metadata?: LogMetadata) {
    if (this.isDev) {
      console.debug(this.formatMessage("debug", message, metadata));
    }
  }
}

export const logger = new Logger();
export default logger;
