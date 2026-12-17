import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/use-toast";
import { mensagemParaUsuario } from "@/lib/edge/invoke";
import { useReenfileirar, useReenviarJanela, useReprocessarEntrada } from "@/hooks/useMalhaEventos";

/**
 * Ações do painel da malha de eventos já com aviso ao usuário. Fica fora da página
 * para manter o componente dentro do limite de tamanho e porque o mesmo par
 * "mutação + toast" é usado por mais de uma aba.
 */
export function useAcoesMalhaEventos() {
  const { t } = useTranslation();
  const reenfileirar = useReenfileirar();
  const reprocessar = useReprocessarEntrada();
  const reenviarJanela = useReenviarJanela();

  const avisar = (titulo: string, descricao: string) =>
    toast({ title: titulo, description: descricao });
  const avisarErro = (erro: unknown) =>
    toast({
      title: t("malhaEventos.acoes.falhou"),
      description: mensagemParaUsuario(erro),
      variant: "destructive",
    });

  return {
    reenfileirando: reenfileirar.isPending,
    reprocessando: reprocessar.isPending,
    enviandoJanela: reenviarJanela.isPending,

    aoReenfileirar: (evento_id: string, destino: string) =>
      reenfileirar.mutate(
        { evento_id, destino },
        {
          onSuccess: (afetados) =>
            avisar(
              t("malhaEventos.acoes.reenfileirado"),
              t("malhaEventos.acoes.afetados", { count: afetados })
            ),
          onError: avisarErro,
        }
      ),

    aoReprocessar: (evento_id: string) =>
      reprocessar.mutate(evento_id, {
        onSuccess: (r) =>
          avisar(
            t("malhaEventos.acoes.reprocessado"),
            r.processado
              ? t("malhaEventos.acoes.reprocessadoOk")
              : t("malhaEventos.acoes.reprocessadoNada")
          ),
        onError: avisarErro,
      }),

    aoReenviarJanela: (p: { destino: string; de: string; ate: string }) =>
      reenviarJanela.mutate(p, {
        onSuccess: (afetados) =>
          avisar(
            t("malhaEventos.janela.enviada"),
            t("malhaEventos.acoes.afetados", { count: afetados })
          ),
        onError: avisarErro,
      }),
  };
}
