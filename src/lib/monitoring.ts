import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { addBreadcrumb, captureException, scrubPII } from "@/lib/sentry";

// O `Sentry.init` vive em `src/lib/sentry.ts` (com scrubbing de PII): manter um
// segundo `initMonitoring` aqui duplicava a inicializacao e perdia o scrubbing.
// Este modulo cuida so da trilha de auditoria em banco (`log_audit_event`).

// Um componente que quebra a cada render repete o mesmo erro em cascata. Sem
// teto, a sessao gravaria centenas de linhas iguais em `audit_log`.
const MAX_ERROS_DISTINTOS = 20;
const errosRegistrados = new Set<string>();

const chaveDoErro = (error: Error, contexto?: Record<string, unknown>): string =>
  `${error.name}|${error.message}|${String(contexto?.origem ?? "")}`;

export const logError = (error: Error, context?: Record<string, unknown>): void => {
  if (import.meta.env.DEV) logger.error("Erro monitorado", error, context);
  captureException(error, context);

  const chave = chaveDoErro(error, context);
  if (errosRegistrados.has(chave) || errosRegistrados.size >= MAX_ERROS_DISTINTOS) return;
  errosRegistrados.add(chave);

  // F695: o Sentry passa pelo `scrubPII`, mas a copia em `audit_log` ia crua — e essa
  // linha fica gravada no banco para sempre. Mesma limpeza nos dois destinos.
  supabase
    .rpc("log_audit_event", {
      p_action: "error",
      p_entity_type: "system",
      p_metadata: scrubPII({ message: error.message, ...context }),
    })
    .then(({ error: pgError }) => {
      if (pgError) logger.error("Falha ao registrar erro no banco", pgError);
    });
};

export const trackEvent = (name: string, properties?: Record<string, unknown>): void => {
  if (import.meta.env.DEV) logger.debug("Evento monitorado", { name, properties });
  addBreadcrumb("event", name, properties);
};
