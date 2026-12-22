import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { logger } from "@/utils/logger";
import { useNotificacaoPushAtiva } from "@/hooks/useNotificacaoPushAtiva";
import { ativarPushNoNavegador, desativarPushNoNavegador } from "@/lib/pushSubscription";

interface PushNotificationOptions {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
  requireInteraction?: boolean;
  data?: Record<string, unknown>;
}

export function usePushNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isSupported, setIsSupported] = useState(false);
  // V16: o switch de /configuracoes gravava o valor e ninguem o lia, entao desligar
  // "Notificacoes Push" nao parava nada. A preferencia agora e condicao do envio.
  const pushAtiva = useNotificacaoPushAtiva();

  useEffect(() => {
    const supported = "Notification" in window;
    setIsSupported(supported);

    if (supported) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      toast.error("Notificações não são suportadas neste navegador");
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result === "granted") {
        // Sem isto a inscricao Web Push morria no browser e nenhum push remoto
        // (alerta de estoque, aviso de operacao) chegava ao operador.
        void ativarPushNoNavegador();
        toast.success("Notificações ativadas com sucesso");
        // Show a test notification
        showNotification({
          title: "Notificações Ativadas",
          body: "Você receberá alertas de segurança em tempo real.",
          icon: "/favicon.ico",
        });
        return true;
      } else if (result === "denied") {
        toast.error("Permissão de notificações negada");
        return false;
      }

      return false;
    } catch (error) {
      if (import.meta.env.DEV) console.error("Error requesting notification permission:", error);
      toast.error("Erro ao solicitar permissão de notificações");
      return false;
    }
    // showNotification é declarado adiante neste hook (TDZ)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSupported]);

  const showNotification = useCallback(
    (options: PushNotificationOptions): Notification | null => {
      if (!isSupported || permission !== "granted" || !pushAtiva) {
        if (import.meta.env.DEV)
          logger.debug("Notificação não exibida", { isSupported, permission, pushAtiva });
        return null;
      }

      try {
        const notification = new Notification(options.title, {
          body: options.body,
          icon: options.icon || "/favicon.ico",
          tag: options.tag,
          requireInteraction: options.requireInteraction ?? false,
          data: options.data,
        });

        notification.onclick = () => {
          window.focus();
          notification.close();

          // Navigate to security page if it's a security notification
          if (options.data?.type === "security") {
            window.location.href = "/seguranca";
          }
        };

        return notification;
      } catch (error) {
        if (import.meta.env.DEV) console.error("Error showing notification:", error);
        return null;
      }
    },
    [isSupported, permission, pushAtiva]
  );

  // Desligar o switch de /configuracoes precisa parar o envio remoto, nao so o local.
  useEffect(() => {
    if (!pushAtiva) void desativarPushNoNavegador();
  }, [pushAtiva]);

  const showSecurityAlert = useCallback(
    (type: "new_device" | "failed_login" | "password_change" | "mfa_change", details?: string) => {
      const alertConfig = {
        new_device: {
          title: "🔔 Novo Dispositivo Detectado",
          body: details || "Um novo dispositivo fez login na sua conta.",
          requireInteraction: true,
        },
        failed_login: {
          title: "⚠️ Tentativa de Login Falha",
          body: details || "Houve uma tentativa de login incorreta na sua conta.",
          requireInteraction: true,
        },
        password_change: {
          title: "🔐 Senha Alterada",
          body: details || "A senha da sua conta foi alterada.",
          requireInteraction: true,
        },
        mfa_change: {
          title: "🔒 MFA Atualizado",
          body: details || "As configurações de autenticação de dois fatores foram alteradas.",
          requireInteraction: true,
        },
      };

      const config = alertConfig[type];

      return showNotification({
        ...config,
        icon: "/favicon.ico",
        tag: `security-${type}-${Date.now()}`,
        data: { type: "security", alertType: type },
      });
    },
    [showNotification]
  );

  return {
    isSupported,
    permission,
    isEnabled: permission === "granted",
    requestPermission,
    showNotification,
    showSecurityAlert,
  };
}

export default usePushNotifications;
