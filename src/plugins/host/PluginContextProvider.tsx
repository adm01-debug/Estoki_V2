import { useEffect, useMemo, type ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useTenant } from "@/contexts/TenantContext";
import { HOST_VERSION, type PluginContext } from "../sdk";
import { pluginRegistry } from "../registry";

import { PluginCtx } from "./pluginContext";

/**
 * Monta o `PluginContext` com as identidades reais da sessao e o entrega ao
 * registry. Sem isto `ctxFactory` ficava nulo e `activate()`/`dispatch()`
 * simplesmente nao chamavam callback de plugin nenhum.
 */
export function PluginContextProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { tenantAtual } = useTenant();

  const ctx = useMemo<PluginContext>(
    () => ({
      version: HOST_VERSION,
      tenantId: tenantAtual,
      userId: user?.id ?? null,
      toast: (msg, opts) => {
        const tipo = opts?.type ?? "info";
        if (tipo === "error") toast.error(msg);
        else if (tipo === "success") toast.success(msg);
        else toast(msg);
      },
      invoke: async <T,>(name: string, body?: unknown) => {
        const { data, error } = await supabase.functions.invoke(name, {
          body: body as Record<string, unknown> | undefined,
        });
        if (error) throw error;
        return data as T;
      },
      // Leitura so por RPC ja existente: o host nao expoe SQL arbitrario.
      query: async <T,>(sql: string, params?: unknown[]) => {
        const { data, error } = await supabase.rpc(sql as never, params as never);
        if (error) throw error;
        return data as T;
      },
      log: (level, msg, meta) => {
        const linha = `[plugin] ${msg}`;
        if (level === "error") console.error(linha, meta ?? {});
        else if (level === "warn") console.warn(linha, meta ?? {});
        else console.info(linha, meta ?? {});
      },
    }),
    [tenantAtual, user?.id]
  );

  useEffect(() => {
    pluginRegistry.setContextFactory(() => ctx);
  }, [ctx]);

  return <PluginCtx.Provider value={ctx}>{children}</PluginCtx.Provider>;
}
