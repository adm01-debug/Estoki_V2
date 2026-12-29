import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { Notification } from "@/types/notifications";
import { mapSeveridade, getTipoSeveridade } from "@/components/notification/notificationHelpers";
import { useFilialAtual } from "@/contexts/TenantContext";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

export function useNotificationOperations(user: { id: string } | null, role?: string | null) {
  const filialAtual = useFilialAtual();
  // F378: `alertas_historico` nao tem coluna de usuario — a RLS so deixa admin/supervisor
  // ler. Para operador comum a consulta voltava vazia e gastava uma ida ao banco a cada
  // poll; agora so roda para quem pode ver alerta.
  const veAlertas = role === "admin" || role === "supervisor";
  const fetchNotifications = useCallback(async () => {
    if (!user) return [];

    try {
      const [notifResult, alertResult, taskResult] = await Promise.all([
        // F378: sem `.eq("user_id", ...)` o filtro era so a RLS, e a consulta nao usava
        // o indice `notificacoes(user_id, created_at DESC)`. Aviso geral (user_id nulo,
        // o que a RLS ja entrega a admin/supervisor) entra como alternativa.
        supabase
          .from("notificacoes")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(30),
        veAlertas
          ? supabase
              .from("alertas_historico")
              .select("*")
              .in("status", ["ativo", "reconhecido"])
              .order("created_at", { ascending: false })
              .limit(20)
          : Promise.resolve({ data: [], error: null }),
        // Fila de tarefas da filial atual. Sem filial resolvida segue sem filtro, como antes.
        filialAtual
          ? supabase
              .from("tarefas")
              .select("id, tipo, prioridade, created_at, produto_id")
              .eq("warehouse_id", filialAtual)
              .in("status", ["pendente", "em_andamento"])
              .order("created_at", { ascending: true })
              .limit(5)
          : supabase
              .from("tarefas")
              .select("id, tipo, prioridade, created_at, produto_id")
              .in("status", ["pendente", "em_andamento"])
              .order("created_at", { ascending: true })
              .limit(5),
      ]);

      const notifs: Notification[] = [];

      // Process notifications
      // O tipo que o PostgREST devolve para `notificacoes` nao expoe `user_id`; o campo
      // chega na linha e e a unica forma de barrar aviso de outro usuario no cliente.
      (notifResult.data || []).forEach((notif) => {
        notifs.push({
          id: notif.id,
          type: notif.tipo as Notification["type"],
          title: notif.titulo,
          message: notif.mensagem,
          read: notif.lida,
          createdAt: new Date(notif.created_at),
          severity: getTipoSeveridade(notif.tipo),
          referencia_tipo: notif.referencia_tipo || undefined,
          referencia_id: notif.referencia_id || undefined,
        });
      });

      // Process alerts
      (alertResult.data || []).forEach((alerta) => {
        notifs.push({
          id: alerta.id,
          type: "alerta",
          title: alerta.titulo,
          message: alerta.mensagem,
          read: alerta.status === "reconhecido",
          createdAt: new Date(alerta.created_at),
          data:
            typeof alerta.dados_contexto === "object" && alerta.dados_contexto !== null
              ? (alerta.dados_contexto as Record<string, unknown>)
              : {},
          severity: mapSeveridade(alerta.severidade),
        });
      });

      // Process pending tasks
      (taskResult.data || []).forEach((tarefa) => {
        const horasEspera = Math.floor(
          (Date.now() - new Date(tarefa.created_at).getTime()) / (1000 * 60 * 60)
        );

        if (horasEspera >= 2) {
          notifs.push({
            id: `tarefa-${tarefa.id}`,
            type: "triagem_pendente",
            title: "Tarefa Pendente",
            message: `Tarefa ${tarefa.tipo} aguardando há ${horasEspera}h`,
            read: false,
            createdAt: new Date(tarefa.created_at),
            data: { tipo: tarefa.tipo, prioridade: tarefa.prioridade },
            severity: tarefa.prioridade === "urgente" ? "critical" : "warning",
          });
        }
      });

      return notifs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (err) {
      if (import.meta.env.DEV) console.error("Erro ao buscar notificações:", err);
      return [];
    }
  }, [user, filialAtual, veAlertas]);

  const markAsRead = useCallback(
    async (id: string) => {
      if (!user) return;

      if (!id.startsWith("tarefa-") && !id.startsWith("lote-")) {
        try {
          const resultadoNotif = await supabase
            .from("notificacoes")
            .update({ lida: true, data_leitura: new Date().toISOString() })
            .eq("id", id)
            .select("id");

          if (resultadoNotif.error || !resultadoNotif.data || resultadoNotif.data.length === 0) {
            const resultadoAlerta = await supabase
              .from("alertas_historico")
              .update({
                status: "reconhecido",
                data_reconhecimento: new Date().toISOString(),
                reconhecido_por: user.id,
              })
              .eq("id", id)
              .select("id");

            exigirLinhaAfetada(resultadoAlerta, "marcar a notificação como lida");
          }
        } catch (err) {
          // Antes o erro morria aqui e o contexto seguia marcando a notificacao como
          // lida na tela. Agora propaga: quem chama decide o que mostrar e nao pinta
          // estado otimista sobre uma gravacao que nao aconteceu.
          logger.error("Erro ao marcar notificacao como lida", err, { id });
          throw err;
        }
      }
    },
    [user]
  );

  const markAllAsRead = useCallback(
    async (naoLidas: Notification[]) => {
      if (!user) return;

      const alertaIds = naoLidas.filter((n) => n.type === "alerta").map((n) => n.id);

      const notifIds = naoLidas
        .filter((n) => n.type !== "alerta" && !n.id.startsWith("tarefa-"))
        .map((n) => n.id);

      const promises = [];

      if (alertaIds.length > 0) {
        promises.push(
          supabase
            .from("alertas_historico")
            .update({
              status: "reconhecido",
              data_reconhecimento: new Date().toISOString(),
              reconhecido_por: user.id,
            })
            .in("id", alertaIds)
            .select("id")
        );
      }

      if (notifIds.length > 0) {
        promises.push(
          supabase
            .from("notificacoes")
            .update({ lida: true, data_leitura: new Date().toISOString() })
            .in("id", notifIds)
            .select("id")
        );
      }

      if (promises.length > 0) {
        try {
          // `supabase.from().update()` NAO rejeita: devolve `{ error }`. Um
          // `Promise.all` sobre essas promessas sempre resolvia, entao o catch abaixo
          // nunca disparava. Agora cada resultado e inspecionado, incluindo RLS que
          // bloqueia o UPDATE sem erro (0 linhas afetadas) via `exigirLinhaAfetada`.
          const resultados = await Promise.all(promises);
          resultados.forEach((resultado) =>
            exigirLinhaAfetada(resultado, "marcar as notificações como lidas")
          );
        } catch (err) {
          logger.error("Erro ao marcar todas as notificacoes como lidas", err, {
            alertas: alertaIds.length,
            notificacoes: notifIds.length,
          });
          throw err;
        }
      }
    },
    [user]
  );

  return { fetchNotifications, markAsRead, markAllAsRead };
}
