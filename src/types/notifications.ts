export interface Notification {
  id: string;
  type:
    | "estoque_baixo"
    | "triagem_pendente"
    | "recebimento"
    | "recebimento_chegou"
    | "recebimento_divergencia"
    | "recebimento_conferido"
    | "alerta"
    | "info"
    | "success"
    | "warning";
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  data?: Record<string, unknown>;
  severity?: "info" | "warning" | "critical";
  referencia_tipo?: string;
  referencia_id?: string;
}

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, "id" | "read" | "createdAt">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  pushPermission: NotificationPermission | "default";
  requestPushPermission: () => Promise<boolean>;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  /** F352: mesma lista do contexto, no formato usado pela tela de notificacoes. */
  notificacoes: Notificacao[];
  /** F352: verdadeiro quando a ultima carga falhou. */
  isError: boolean;
  /** Recarrega a lista sem esperar o poll (botao Atualizar / retry). */
  refetch: () => Promise<void>;
}

/**
 * F352: formato usado pelas telas de notificacao (listagem com filtros, severidade e
 * referencia). O NotificationContext expoe o mesmo dado nesse formato para que a pagina
 * pare de manter um segundo poll/realtime sobre as mesmas tabelas.
 */
export type TipoNotificacao =
  | "estoque_baixo"
  | "triagem_pendente"
  | "recebimento"
  | "recebimento_chegou"
  | "recebimento_divergencia"
  | "recebimento_conferido"
  | "alerta"
  | "info"
  | "success"
  | "warning";

export interface Notificacao {
  id: string;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string;
  lida: boolean;
  created_at: string;
  dados?: Record<string, unknown>;
  severidade?: "info" | "warning" | "critical";
  referencia_tipo?: string;
  referencia_id?: string;
}

export type ResultadoAcao = { ok: true } | { ok: false; motivo: string };
