import { useEffect, useRef } from "react";
import { useNotificacoes } from "@/hooks/useNotificacoes";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface NotificacoesGlobaisProps {
  enabled?: boolean;
  enablePush?: boolean;
}

export function NotificacoesGlobais({
  enabled = true,
  enablePush = true,
}: NotificacoesGlobaisProps) {
  const { notificacoes, marcarComoLida } = useNotificacoes();
  const { hasRole, loading: carregandoPerfil } = useAuth();
  // Reconhecer alerta e escrita de admin/supervisor em alertas_historico: oferecer a
  // acao a quem nao pode so produzia erro de RLS no clique.
  const podeReconhecerAlerta = carregandoPerfil || hasRole("supervisor");

  // A acao do toast descartava o resultado: recusa de RLS passava em silencio.
  const reconhecer = async (id: string) => {
    const r = await marcarComoLida(id);
    if (!r.ok) toast.error("Não foi possível marcar como lida", { description: r.motivo });
  };
  const { permission, isSupported, requestPermission, showNotification } = usePushNotifications();
  const notificadasRef = useRef<Set<string>>(new Set());
  const pushNotificadasRef = useRef<Set<string>>(new Set());

  // Solicitar permissão de push notification ao montar
  useEffect(() => {
    if (enablePush && isSupported && permission === "default") {
      requestPermission();
    }
  }, [enablePush, isSupported, permission, requestPermission]);

  // Mostrar toast e push notification para novas notificações não lidas
  useEffect(() => {
    if (!enabled) return;

    const notificacoesRecentes = notificacoes
      .filter((n) => !n.lida)
      .filter((n) => !notificadasRef.current.has(n.id))
      .filter((n) => {
        const criada = new Date(n.created_at);
        const agora = new Date();
        const diffMinutos = (agora.getTime() - criada.getTime()) / (1000 * 60);
        return diffMinutos < 5;
      });

    notificacoesRecentes.forEach((notif) => {
      notificadasRef.current.add(notif.id);

      // Push notification nativa (se habilitado e permitido)
      if (enablePush && permission === "granted" && !pushNotificadasRef.current.has(notif.id)) {
        pushNotificadasRef.current.add(notif.id);
        showNotification({
          title: notif.titulo,
          body: notif.mensagem,
          icon: "/icon-192.png",
          tag: notif.id,
          data: { notificationId: notif.id, tipo: notif.tipo },
        });
      }

      // Toast notification (sempre)
      const tipo = getTipoToast(notif.severidade);
      const podeAgir = notif.tipo !== "alerta" || podeReconhecerAlerta;
      const acaoMarcar = podeAgir
        ? { label: "Marcar como lida", onClick: () => void reconhecer(notif.id) }
        : undefined;

      if (tipo === "error") {
        toast.error(notif.titulo, {
          description: notif.mensagem,
          duration: 8000,
          action: acaoMarcar,
        });
      } else if (tipo === "warning") {
        toast.warning(notif.titulo, {
          description: notif.mensagem,
          duration: 6000,
          action: acaoMarcar,
        });
      } else if (tipo === "success") {
        toast.success(notif.titulo, {
          description: notif.mensagem,
          duration: 4000,
        });
      } else {
        toast.info(notif.titulo, {
          description: notif.mensagem,
          duration: 5000,
          action: podeAgir ? { label: "Ver", onClick: () => void reconhecer(notif.id) } : undefined,
        });
      }
    });
  }, [notificacoes, enabled, enablePush, permission, showNotification, podeReconhecerAlerta]);

  return null;
}

function getTipoToast(
  severidade?: "info" | "warning" | "critical"
): "info" | "warning" | "error" | "success" {
  switch (severidade) {
    case "critical":
      return "error";
    case "warning":
      return "warning";
    default:
      return "info";
  }
}

export default NotificacoesGlobais;
