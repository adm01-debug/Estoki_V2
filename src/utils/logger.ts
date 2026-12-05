import { envConfig, isProduction } from "../config/environment";

type LogLevel = "info" | "warn" | "error" | "debug";

interface LogMetadata {
  [key: string]: unknown;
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
    const meta = metadata ? ` | ${JSON.stringify(metadata)}` : "";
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
      sentry?.addBreadcrumb?.({ category: "app", level: "info", message, data: metadata });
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
          extra: metadata,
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
