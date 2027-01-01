import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

/** Resposta de `atualizar_previsao_chegada`: a data mudou ou já estava igual. */
interface Resposta {
  resultado: "atualizada" | "sem_mudanca";
  de: string | null;
  para: string;
}

/** E711: a Coordenação muda a data prevista de um lote que ainda não chegou. */
export function usePrevisaoChegada() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      loteId,
      previsao,
      motivo,
    }: {
      loteId: string;
      previsao: string;
      motivo: string;
    }) => {
      const { data, error } = await supabase.rpc("atualizar_previsao_chegada", {
        p_lote_id: loteId,
        p_previsao: previsao,
        p_motivo: motivo,
      });
      if (error) throw new Error(error.message);
      return data as unknown as Resposta;
    },
    onSuccess: (resposta) => {
      queryClient.invalidateQueries({ queryKey: ["recebimentos"] });
      toast({
        title:
          resposta?.resultado === "sem_mudanca"
            ? t("vaiChegar.previsaoIgual")
            : t("vaiChegar.previsaoMudou"),
      });
    },
    onError: (erro: Error) => toast({ title: erro.message, variant: "destructive" }),
  });
}
