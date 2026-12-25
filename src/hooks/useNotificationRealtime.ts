import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

export function useNotificationRealtime(
  user: { id: string } | null,
  onNewNotification: (payload: { new?: Record<string, unknown> }) => void,
  onAlertChange: () => void,
  options?: { veAlertas?: boolean }
) {
  // F353: os callbacks ficam numa ref atualizada a cada render. Antes entravam no array
  // de dependencias do efeito, e como handleNewNotification e recriado quando o som ou a
  // permissao de push mudam, tocar no botao de som derrubava e recriava os canais. A
  // recriacao acontecia em cima de um canal ainda em processo de saida (removeChannel e
  // assincrono), entao a nova assinatura virava no-op e o realtime morria ate recarregar
  // a pagina — sobrando so o poll de 60s. Mesmo padrao de useRealtimeKPIs (optionsRef).
  const onNewNotificationRef = useRef(onNewNotification);
  const onAlertChangeRef = useRef(onAlertChange);
  onNewNotificationRef.current = onNewNotification;
  onAlertChangeRef.current = onAlertChange;

  const userId = user?.id ?? null;
  const veAlertas = options?.veAlertas ?? true;

  useEffect(() => {
    if (!userId) return;

    // F378: sem `filter`, cada INSERT em notificacoes acordava todos os clientes
    // conectados, e o evento de outro usuario passava pelo `postgres_changes` (a RLS
    // nao se aplica ao realtime) para tocar som e mostrar toast. O filtro no canal e
    // no `user_id` da propria linha; `user_id IS NULL` (aviso geral) nao casa com
    // `user_id=eq.<id>` e continua chegando pela recarga periodica.
    const notifChannel = supabase
      .channel(`realtime_notificacoes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notificacoes",
          filter: `user_id=eq.${userId}`,
        },
        (p) => onNewNotificationRef.current(p as { new?: Record<string, unknown> })
      )
      .subscribe();

    // `alertas_historico` nao tem coluna de usuario: so faz sentido para quem a RLS
    // autoriza a ver alerta (admin/supervisor).
    const alertChannel = veAlertas
      ? supabase
          .channel(`realtime_alertas-${Math.random().toString(36).slice(2)}`)
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "alertas_historico" },
            () => onAlertChangeRef.current()
          )
          .subscribe()
      : null;

    return () => {
      void supabase.removeChannel(notifChannel);
      if (alertChannel) void supabase.removeChannel(alertChannel);
    };
  }, [userId, veAlertas]);
}
