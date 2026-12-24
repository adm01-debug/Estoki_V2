import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Bell,
  BellOff,
  Mail,
  Smartphone,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  BellRing,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { ErrorState } from "@/components/common/AsyncStates";
import { supabase } from "@/integrations/supabase/client";
import { format, formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { ativarPushNoNavegador, desativarPushNoNavegador } from "@/lib/pushSubscription";
import { toast } from "sonner";

export const SecurityAlerts: React.FC = () => {
  const { user } = useAuth();
  const { isSupported, isEnabled, permission, requestPermission, showSecurityAlert } =
    usePushNotifications();
  const [pushEnabled, setPushEnabled] = useState(false);

  useEffect(() => {
    setPushEnabled(isEnabled);
  }, [isEnabled]);

  // V007: os switches eram controlados (checked) sem onCheckedChange, entao nao
  // davam nem para alternar. A preferencia e por usuario e fica no navegador —
  // nao ha tabela de preferencia de alerta no banco.
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() => {
    const padrao = {
      "new-device": true,
      "failed-login": true,
      "password-change": true,
      "mfa-change": false,
    };
    if (typeof window === "undefined") return padrao;
    try {
      const salvo = localStorage.getItem("security-alert-prefs");
      return salvo ? { ...padrao, ...(JSON.parse(salvo) as Record<string, boolean>) } : padrao;
    } catch {
      return padrao;
    }
  });
  const [emailAlertas, setEmailAlertas] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("security-alert-email") !== "false";
  });

  const alternarAlerta = (id: string, ativo: boolean) => {
    const proximo = { ...prefs, [id]: ativo };
    setPrefs(proximo);
    localStorage.setItem("security-alert-prefs", JSON.stringify(proximo));
    toast.success(ativo ? "Alerta ativado" : "Alerta desativado");
  };

  const alternarEmail = (ativo: boolean) => {
    setEmailAlertas(ativo);
    localStorage.setItem("security-alert-email", String(ativo));
    toast.success(ativo ? "Alertas por e-mail ativados" : "Alertas por e-mail desativados");
  };

  const handleTogglePush = async (enabled: boolean) => {
    if (enabled && permission !== "granted") {
      const granted = await requestPermission();
      setPushEnabled(granted);
      // F181: semear a permissao nao bastava — a inscricao do navegador morria
      // no browser e a edge de envio ficava sem destinatario. Aqui o endpoint
      // vira linha em `push_subscriptions` via `push-subscribe`.
      if (granted && !(await ativarPushNoNavegador())) {
        toast.error("Notificação ativada, mas o registro no servidor falhou");
      }
    } else {
      setPushEnabled(enabled);
      if (!enabled) {
        await desativarPushNoNavegador();
        toast.info("Para desativar completamente, acesse as configurações do navegador");
      }
    }
  };

  const handleTestNotification = () => {
    if (!isEnabled) {
      toast.error("Ative as notificações primeiro");
      return;
    }
    showSecurityAlert("new_device", "Esta é uma notificação de teste do sistema de segurança.");
    toast.success("Notificação de teste enviada");
  };

  const {
    data: loginLogs,
    isError: erroLoginLogs,
    error: erroLoginLogsObj,
    refetch: recarregarLoginLogs,
  } = useQuery({
    queryKey: ["login-logs-alerts", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("login_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("login_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const failedLogins = loginLogs?.filter((l) => !l.success) || [];
  const newDeviceLogins = loginLogs?.filter((l) => l.is_new_device) || [];

  const alertSettings = [
    {
      id: "new-device",
      title: "Login de novo dispositivo",
      description: "Receba um alerta quando houver login de um dispositivo desconhecido",
    },
    {
      id: "failed-login",
      title: "Tentativas de login falhas",
      description: "Receba um alerta após múltiplas tentativas de login incorretas",
    },
    {
      id: "password-change",
      title: "Alteração de senha",
      description: "Receba um alerta quando sua senha for alterada",
    },
    {
      id: "mfa-change",
      title: "Alterações no MFA",
      description: "Receba um alerta quando MFA for ativado ou desativado",
    },
  ];

  if (erroLoginLogs) {
    return (
      <ErrorState
        message={`Não foi possível carregar os alertas de segurança: ${(erroLoginLogsObj as Error).message}`}
        onRetry={() => recarregarLoginLogs()}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Alert Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Configurações de Alertas
          </CardTitle>
          <CardDescription>
            Configure quais eventos de segurança devem gerar notificações
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {alertSettings.map((setting) => (
              <div key={setting.id} className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">{setting.title}</Label>
                  <p className="text-sm text-muted-foreground">{setting.description}</p>
                </div>
                <Switch
                  aria-label={setting.title}
                  checked={prefs[setting.id] ?? false}
                  onCheckedChange={(v) => alternarAlerta(setting.id, v)}
                />
              </div>
            ))}
          </div>

          <div className="mt-6 border-t pt-6">
            <h4 className="mb-4 font-medium">Canais de Notificação</h4>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex items-center gap-3 rounded-lg border p-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>
                <Switch
                  aria-label="Alertas por email"
                  checked={emailAlertas}
                  onCheckedChange={alternarEmail}
                  className="ml-auto"
                />
              </div>
              <div
                className={`flex items-center gap-3 rounded-lg border p-3 ${pushEnabled ? "border-primary/30 bg-primary/5" : ""}`}
              >
                <BellRing
                  className={`h-5 w-5 ${pushEnabled ? "text-primary" : "text-muted-foreground"}`}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">Push</p>
                    {pushEnabled && (
                      <Badge variant="default" className="text-xs">
                        Ativo
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {!isSupported
                      ? "Não suportado"
                      : permission === "denied"
                        ? "Bloqueado no navegador"
                        : "Navegador"}
                  </p>
                </div>
                <Switch
                  aria-label="Notificações push"
                  checked={pushEnabled}
                  onCheckedChange={handleTogglePush}
                  disabled={!isSupported || permission === "denied"}
                  className="ml-auto"
                />
              </div>
            </div>

            {isSupported && permission !== "denied" && (
              <div className="mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTestNotification}
                  disabled={!pushEnabled}
                  className="w-full md:w-auto"
                >
                  <Bell className="mr-2 h-4 w-4" />
                  Testar Notificação
                </Button>
              </div>
            )}

            {permission === "denied" && (
              <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/10 p-3">
                <p className="text-sm text-destructive">
                  Notificações push estão bloqueados. Para ativar, acesse as configurações do seu
                  navegador e permita notificações para este site.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Eventos de Segurança Recentes
          </CardTitle>
          <CardDescription>Histórico de eventos de segurança da sua conta</CardDescription>
        </CardHeader>
        <CardContent>
          {failedLogins.length > 0 || newDeviceLogins.length > 0 ? (
            <div className="space-y-3">
              {failedLogins.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center gap-4 rounded-lg border border-destructive/20 bg-destructive/5 p-3"
                >
                  <div className="rounded-full bg-destructive/10 p-2">
                    <XCircle className="h-4 w-4 text-destructive" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-destructive">Tentativa de login falha</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>
                        {log.browser} - {log.os}
                      </span>
                      {log.location && <span>• {log.location}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {log.login_at
                      ? formatDistanceToNow(new Date(log.login_at), {
                          addSuffix: true,
                          locale: ptBR,
                        })
                      : ""}
                  </div>
                </div>
              ))}

              {newDeviceLogins.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center gap-4 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3"
                >
                  <div className="rounded-full bg-yellow-500/10 p-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-yellow-600">Login de novo dispositivo</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>
                        {log.browser} - {log.os}
                      </span>
                      {log.location && <span>• {log.location}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {log.login_at
                      ? formatDistanceToNow(new Date(log.login_at), {
                          addSuffix: true,
                          locale: ptBR,
                        })
                      : ""}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-muted-foreground">
              <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-green-500 opacity-50" />
              <p>Nenhum evento de segurança recente</p>
              <p className="mt-1 text-sm">Sua conta está segura</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
