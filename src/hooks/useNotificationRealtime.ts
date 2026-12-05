import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useNotificationRealtime(
  user: { id: string } | null,
  onNewNotification: (payload: { new?: Record<string, unknown> }) => void,
  onAlertChange: () => void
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

  useEffect(() => {
    if (!userId) return;

    const notifChannel = supabase
      .channel(`realtime_notificacoes-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notificacoes" }, (p) =>
        onNewNotificationRef.current(p as { new?: Record<string, unknown> })
      )
      .subscribe();

    const alertChannel = supabase
      .channel(`realtime_alertas-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "alertas_historico" }, () =>
        onAlertChangeRef.current()
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(notifChannel);
      void supabase.removeChannel(alertChannel);
    };
  }, [userId]);
}
