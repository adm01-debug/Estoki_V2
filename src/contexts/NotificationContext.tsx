import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { Notification, NotificationContextType, Notificacao } from "@/types/notifications";
import { useNotificationOperations } from "@/hooks/useNotificationOperations";
import { useNotificationRealtime } from "@/hooks/useNotificationRealtime";
import {
  getTipoSeveridade,
  playNotificationSound,
  showNotificationToast,
} from "@/components/notification/notificationHelpers";

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isError, setIsError] = useState(false);
  const { user, role } = useAuth();
  const veAlertas = role === "admin" || role === "supervisor";
  const lastNotificationIds = useRef<Set<string>>(new Set());

  const {
    permission: pushPermission,
    requestPermission: requestPushPermission,
    showNotification,
  } = usePushNotifications();

  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem("notification-sound-enabled");
    return saved !== null ? saved === "true" : true;
  });

  const {
    fetchNotifications,
    markAsRead: dbMarkAsRead,
    markAllAsRead: dbMarkAllAsRead,
  } = useNotificationOperations(user, role);

  useEffect(() => {
    localStorage.setItem("notification-sound-enabled", String(soundEnabled));
  }, [soundEnabled]);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await fetchNotifications();
      setNotifications(data);
      lastNotificationIds.current = new Set(data.map((n) => n.id));
      setIsError(false);
    } catch (erro) {
      // F352: a tela precisa saber que a carga falhou; antes o erro morria aqui.
      setIsError(true);
      throw erro;
    }
  }, [fetchNotifications]);

  const handleNewNotification = useCallback(
    (payload: { new?: Record<string, unknown> }) => {
      const newNotif = payload.new;
      if (!newNotif || lastNotificationIds.current.has(String(newNotif.id))) return;
      // F378: aviso de outro usuario nao entra na lista nem toca som/toast. O canal ja
      // vai filtrado por `user_id`; esta guarda cobre reconexao e evento entregue antes
      // de o filtro valer. `user_id` nulo e aviso geral, que a RLS limita a
      // admin/supervisor.
      const destino = newNotif.user_id as string | null | undefined;
      if (destino && user && destino !== user.id) return;

      lastNotificationIds.current.add(String(newNotif.id));

      const notification: Notification = {
        id: String(newNotif.id),
        type: String(newNotif.tipo) as Notification["type"],
        title: String(newNotif.titulo ?? ""),
        message: String(newNotif.mensagem ?? ""),
        read: Boolean(newNotif.lida) || false,
        createdAt: new Date(String(newNotif.created_at)),
        severity: getTipoSeveridade(String(newNotif.tipo)),
        referencia_tipo: newNotif.referencia_tipo as string | undefined,
        referencia_id: newNotif.referencia_id as string | undefined,
      };

      setNotifications((prev) => [notification, ...prev]);

      if (soundEnabled) {
        playNotificationSound(notification.severity || "info");
      }

      showNotificationToast({
        title: notification.title,
        message: notification.message,
        type: notification.type,
      });

      // F354: o construtor cru lanca TypeError em WebView/Chrome Android
      // ("Illegal constructor"). Como este callback roda dentro da assinatura
      // realtime, a excecao interrompia som/toast/estado do evento. showNotification
      // ja valida suporte+permissao e trata o erro.
      showNotification({
        title: notification.title,
        body: notification.message,
        icon: "/favicon.ico",
        tag: notification.id,
      });
    },
    [soundEnabled, showNotification, user]
  );

  useNotificationRealtime(user, handleNewNotification, loadNotifications, { veAlertas });

  useEffect(() => {
    if (user) {
      loadNotifications();
      const interval = setInterval(loadNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [user, loadNotifications]);

  const addNotification = useCallback(
    (notification: Omit<Notification, "id" | "read" | "createdAt">) => {
      const newNotification: Notification = {
        ...notification,
        id: crypto.randomUUID(),
        read: false,
        createdAt: new Date(),
      };
      setNotifications((prev) => [newNotification, ...prev]);

      if (soundEnabled) {
        playNotificationSound(notification.severity || "info");
      }

      showNotificationToast({
        title: notification.title,
        message: notification.message,
        type: notification.type,
      });

      showNotification({
        title: notification.title,
        body: notification.message,
        icon: "/favicon.ico",
      });
    },
    [showNotification, soundEnabled]
  );

  // O estado otimista so e aplicado DEPOIS da gravacao confirmada. Antes, qualquer
  // falha (RLS, rede) deixava a notificacao marcada como lida na tela e nao lida no
  // banco — e ela voltava no proximo fetch, sem o usuario entender por que.
  const markAsRead = useCallback(
    async (id: string) => {
      try {
        await dbMarkAsRead(id);
      } catch (erro) {
        toast.error("Não foi possível marcar como lida", {
          description: erro instanceof Error ? erro.message : String(erro),
        });
        return;
      }
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    },
    [dbMarkAsRead]
  );

  const markAllAsRead = useCallback(async () => {
    const naoLidas = notifications.filter((n) => !n.read);
    if (naoLidas.length === 0) return;
    try {
      await dbMarkAllAsRead(naoLidas);
    } catch (erro) {
      toast.error("Não foi possível marcar todas como lidas", {
        description: erro instanceof Error ? erro.message : String(erro),
      });
      return;
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [notifications, dbMarkAllAsRead]);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // F352: mesma fonte de dados em formato de tela, para a pagina de notificacoes
  // consumir o poll/realtime do contexto em vez de abrir um segundo.
  const notificacoes = useMemo<Notificacao[]>(
    () =>
      notifications.map((n) => ({
        id: n.id,
        tipo: n.type,
        titulo: n.title,
        mensagem: n.message,
        lida: n.read,
        created_at: n.createdAt.toISOString(),
        dados: n.data,
        severidade: n.severity,
        referencia_tipo: n.referencia_tipo,
        referencia_id: n.referencia_id,
      })),
    [notifications]
  );

  const refetch = useCallback(async () => {
    await loadNotifications();
  }, [loadNotifications]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAll,
        pushPermission,
        requestPushPermission,
        soundEnabled,
        setSoundEnabled,
        notificacoes,
        isError,
        refetch,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
