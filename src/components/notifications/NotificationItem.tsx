import { AlertTriangle, Bell, Check, ClipboardCheck, Package, Truck, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useNotifications } from "@/contexts/NotificationContext";
import { cn } from "@/lib/utils";
import type { Notification } from "@/types/notifications";

function NotificationIcon({ type }: { type: Notification["type"] }) {
  switch (type) {
    case "estoque_baixo":
      return <Package className="h-4 w-4 text-destructive" />;
    case "triagem_pendente":
      return <ClipboardCheck className="h-4 w-4 text-warning" />;
    case "recebimento_chegou":
      return <Truck className="h-4 w-4 text-blue-500" />;
    case "recebimento_divergencia":
      return <AlertTriangle className="h-4 w-4 text-destructive" />;
    case "recebimento_conferido":
      return <Check className="h-4 w-4 text-green-500" />;
    case "recebimento":
      return <Package className="h-4 w-4 text-primary" />;
    case "alerta":
      return <Bell className="h-4 w-4 text-warning" />;
    default:
      return <Bell className="h-4 w-4 text-muted-foreground" />;
  }
}

export default function NotificationItem({ notification }: { notification: Notification }) {
  const { t } = useTranslation();
  const { markAsRead, removeNotification } = useNotifications();

  return (
    <div
      className={cn(
        "group flex cursor-pointer items-start gap-3 p-3 transition-colors hover:bg-accent/50",
        !notification.read && "bg-accent/30"
      )}
      onClick={() => markAsRead(notification.id)}
    >
      <div className="mt-0.5 shrink-0">
        <NotificationIcon type={notification.type} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p
            className={cn("truncate text-sm font-medium", !notification.read && "text-foreground")}
          >
            {notification.title}
          </p>
          {!notification.read && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />}
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{notification.message}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {formatDistanceToNow(notification.createdAt, { addSuffix: true, locale: ptBR })}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("common.dismissNotification")}
        className="h-6 w-6 shrink-0 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
        onClick={(e) => {
          e.stopPropagation();
          removeNotification(notification.id);
        }}
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  );
}
