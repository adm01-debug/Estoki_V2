import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { invokeFn, mensagemParaUsuario } from "@/lib/edge/invoke";

/** Chama `packing-start`, que move o pedido separado para `embalagem`. */
export function IniciarEmbalagemButton({ pedidoId }: { pedidoId: string }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const iniciar = useMutation({
    mutationFn: () =>
      invokeFn<{ order_id: string }, { codigo_embalagem: string }>("packing-start", {
        order_id: pedidoId,
      }),
    onSuccess: (r) => {
      toast.success(t("fluxo.embalagem.iniciada", { codigo: r.codigo_embalagem }));
      void queryClient.invalidateQueries({ queryKey: ["pedido", pedidoId] });
      void queryClient.invalidateQueries({ queryKey: ["pedidos"] });
    },
    onError: (erro) => toast.error(mensagemParaUsuario(erro)),
  });

  return (
    <Button
      size="sm"
      onClick={() => iniciar.mutate()}
      disabled={iniciar.isPending || iniciar.isSuccess}
    >
      {iniciar.isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <PackageCheck className="mr-2 h-4 w-4" />
      )}
      {t("fluxo.embalagem.iniciar")}
    </Button>
  );
}
