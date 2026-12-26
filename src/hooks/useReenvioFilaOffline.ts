import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { contarOpsPendentes, sincronizarOpsPendentes } from "@/lib/offlineQueue";

const UM_DIA = 24 * 60 * 60 * 1000;

/**
 * Envia a fila offline de qualquer tela, ao entrar no app e quando a conexao volta. Antes so
 * saia se alguem abrisse /modo-offline, e o saldo ficava errado sem aviso.
 * O que tem mais de um dia nao sai sozinho: pode ja ter sido relancado a mao.
 */
export function useReenvioFilaOffline(userId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId) return;
    const reenviar = async () => {
      const antes = contarOpsPendentes();
      if (antes === 0 || !navigator.onLine) return;
      const depois = await sincronizarOpsPendentes({ maxIdadeMs: UM_DIA, operadorId: userId });
      if (depois < antes) {
        toast.success(`${antes - depois} movimentação(ões) feita(s) sem conexão foram enviadas.`);
        void queryClient.invalidateQueries();
      }
      if (depois > 0) {
        toast.warning(
          `${depois} movimentação(ões) sem conexão ainda não foram enviadas. Confira em Modo Offline antes de lançar de novo.`
        );
      }
    };

    void reenviar();
    window.addEventListener("online", reenviar);
    return () => window.removeEventListener("online", reenviar);
  }, [userId, queryClient]);
}
