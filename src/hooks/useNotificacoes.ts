import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { logger } from "@/utils/logger";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import type { Notificacao, ResultadoAcao } from "@/types/notifications";

export type { Notificacao, ResultadoAcao, TipoNotificacao } from "@/types/notifications";

/**
 * F352: esta camada existia em paralelo ao NotificationContext — mantinha o proprio
 * setInterval de 60s e o proprio par de canais realtime sobre `notificacoes` e
 * `alertas_historico`. Com a tela aberta, o app fazia o dobro de consultas e mantinha
 * 4 assinaturas para 2 tabelas, podendo mostrar contagens diferentes de nao lidas.
 *
 * Agora ela e apenas tradutor: le a lista do NotificationContext (fonte unica do poll e
 * do realtime) e concentra as escritas em `alertas_historico`/`notificacoes`, que o
 * contexto nao cobre (status, data de leitura, reconhecimento).
 */
const falhou = (err: unknown): ResultadoAcao => ({
  ok: false,
  motivo: err instanceof Error ? err.message : String(err ?? "Erro desconhecido"),
});

export function useNotificacoes() {
  const { notificacoes, unreadCount, isError, refetch } = useNotifications();
  const { user } = useAuth();
  // Ocultos nesta sessao (acao "Resolver"): a notificacao comum continua no banco,
  // apenas sai da lista, como antes. Aviso local: o contexto e a fonte da lista.
  const [ocultas, setOcultas] = useState<Set<string>>(() => new Set());

  const visiveis = notificacoes.filter((n) => !ocultas.has(n.id));

  const marcarComoLida = async (id: string): Promise<ResultadoAcao> => {
    try {
      const notif = notificacoes.find((n) => n.id === id);
      if (notif?.tipo === "alerta") {
        const resultado = await supabase
          .from("alertas_historico")
          .update({
            status: "reconhecido",
            data_reconhecimento: new Date().toISOString(),
            reconhecido_por: user?.id,
          })
          .eq("id", id)
          .select("id");
        exigirLinhaAfetada(resultado, "reconhecer o alerta");
      } else {
        const resultado = await supabase
          .from("notificacoes")
          .update({ lida: true, data_leitura: new Date().toISOString() })
          .eq("id", id)
          .select("id");
        exigirLinhaAfetada(resultado, "marcar a notificação como lida");
      }

      await refetch();
      return { ok: true };
    } catch (err) {
      logger.error("Falha ao marcar como lida", err);
      return falhou(err);
    }
  };

  const marcarTodasComoLidas = async (): Promise<ResultadoAcao> => {
    try {
      const naoLidas = notificacoes.filter((n) => !n.lida);
      const alertaIds = naoLidas.filter((n) => n.tipo === "alerta").map((n) => n.id);
      const notifIds = naoLidas.filter((n) => n.tipo !== "alerta").map((n) => n.id);

      if (alertaIds.length > 0) {
        const resultado = await supabase
          .from("alertas_historico")
          .update({
            status: "reconhecido",
            data_reconhecimento: new Date().toISOString(),
            reconhecido_por: user?.id,
          })
          .in("id", alertaIds)
          .select("id");
        exigirLinhaAfetada(resultado, "reconhecer os alertas selecionados", alertaIds.length);
      }

      if (notifIds.length > 0) {
        const resultado = await supabase
          .from("notificacoes")
          .update({ lida: true, data_leitura: new Date().toISOString() })
          .in("id", notifIds)
          .select("id");
        exigirLinhaAfetada(resultado, "marcar as notificações como lidas", notifIds.length);
      }

      await refetch();
      return { ok: true };
    } catch (err) {
      logger.error("Falha ao marcar todas como lidas", err);
      return falhou(err);
    }
  };

  const removerNotificacao = async (id: string): Promise<ResultadoAcao> => {
    try {
      const notif = notificacoes.find((n) => n.id === id);

      if (notif?.tipo === "alerta") {
        const resultado = await supabase
          .from("alertas_historico")
          .update({
            status: "resolvido",
            data_resolucao: new Date().toISOString(),
            resolvido_por: user?.id,
          })
          .eq("id", id)
          .select("id");
        exigirLinhaAfetada(resultado, "resolver o alerta");
        await refetch();
      } else {
        // Notificacoes regulares nao sao apagadas, apenas saem da lista.
        setOcultas((prev) => new Set(prev).add(id));
      }

      return { ok: true };
    } catch (err) {
      logger.error("Falha ao remover notificacao", err);
      return falhou(err);
    }
  };

  /**
   * U-126: desfazer o arquivamento. Alerta volta ao status anterior no banco;
   * notificacao comum nunca foi apagada (so saiu da lista), entao basta recarregar.
   */
  const reabrirNotificacao = async (notificacao: Notificacao): Promise<ResultadoAcao> => {
    try {
      if (notificacao.tipo === "alerta") {
        const resultado = await supabase
          .from("alertas_historico")
          .update({
            status: notificacao.lida ? "reconhecido" : "ativo",
            data_resolucao: null,
            resolvido_por: null,
          })
          .eq("id", notificacao.id)
          .select("id");
        exigirLinhaAfetada(resultado, "reabrir o alerta");
      } else {
        setOcultas((prev) => {
          const proximo = new Set(prev);
          proximo.delete(notificacao.id);
          return proximo;
        });
      }

      await refetch();
      return { ok: true };
    } catch (err) {
      logger.error("Falha ao reabrir notificacao", err);
      return falhou(err);
    }
  };

  const limparTodas = useCallback(async (): Promise<ResultadoAcao> => {
    setOcultas(new Set(notificacoes.map((n) => n.id)));
    return { ok: true };
  }, [notificacoes]);

  return {
    notificacoes: visiveis,
    loading: false,
    isError,
    unreadCount,
    refetch,
    marcarComoLida,
    marcarTodasComoLidas,
    removerNotificacao,
    reabrirNotificacao,
    limparTodas,
  };
}
