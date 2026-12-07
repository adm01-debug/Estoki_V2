import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { SEO } from "@/components/common/SEO";
import { FornecedoresPainel } from "@/components/compras/FornecedoresPainel";
import { PedidoCompraDialog } from "@/components/compras/PedidoCompraDialog";
import { PedidosCompraTabela } from "@/components/compras/PedidosCompraTabela";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCompras } from "@/hooks/useCompras";
import { mensagemParaUsuario } from "@/lib/edge/invoke";

export default function PedidosCompra() {
  const { t } = useTranslation();
  const { pedidos, fornecedores, criar, mudarStatus, salvarForn, excluirForn } = useCompras();
  const [novoAberto, setNovoAberto] = useState(false);
  const listaFornecedores = fornecedores.data ?? [];
  const listaPedidos = pedidos.data ?? [];

  const aoErro = (chave: string) => (erro: unknown) =>
    toast.error(`${t(chave)}: ${mensagemParaUsuario(erro)}`);

  const criarPedido = (novo: Parameters<typeof criar.mutate>[0]) =>
    criar.mutate(novo, {
      onSuccess: () => {
        toast.success(t("compras.toast.pedidoCriado"));
        setNovoAberto(false);
      },
      onError: aoErro("compras.toast.pedidoErro"),
    });

  const salvarFornecedor = async (dados: Parameters<typeof salvarForn.mutateAsync>[0]) => {
    try {
      await salvarForn.mutateAsync(dados);
      toast.success(t("compras.toast.fornecedorSalvo"));
    } catch (erro) {
      aoErro("compras.toast.fornecedorErro")(erro);
      throw erro;
    }
  };

  const excluirFornecedor = async (id: string) => {
    try {
      await excluirForn.mutateAsync(id);
      toast.success(t("compras.toast.fornecedorExcluido"));
    } catch (erro) {
      aoErro("compras.toast.fornecedorExcluirErro")(erro);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <SEO title={t("compras.titulo")} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("compras.titulo")}</h1>
          <p className="text-sm text-muted-foreground">{t("compras.subtitulo")}</p>
        </div>
        <Button className="min-h-12" onClick={() => setNovoAberto(true)}>
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("compras.pedidos.novo")}
        </Button>
      </div>

      <Tabs defaultValue="pedidos">
        <TabsList>
          <TabsTrigger value="pedidos">{t("compras.abas.pedidos")}</TabsTrigger>
          <TabsTrigger value="fornecedores">{t("compras.abas.fornecedores")}</TabsTrigger>
        </TabsList>
        <TabsContent value="pedidos">
          {pedidos.isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : pedidos.isError ? (
            <EmptyState variant="error" title={t("compras.pedidos.erroCarregar")} />
          ) : listaPedidos.length === 0 ? (
            <EmptyState
              title={t("compras.pedidos.vazio")}
              description={t("compras.pedidos.vazioDescricao")}
            />
          ) : (
            <PedidosCompraTabela
              pedidos={listaPedidos}
              fornecedores={listaFornecedores}
              atualizando={mudarStatus.isPending}
              onMudarStatus={(id, status) =>
                mudarStatus.mutate([id, status], {
                  onSuccess: () => toast.success(t("compras.toast.statusAtualizado")),
                  onError: aoErro("compras.toast.statusErro"),
                })
              }
            />
          )}
        </TabsContent>
        <TabsContent value="fornecedores">
          {fornecedores.isError ? (
            <EmptyState variant="error" title={t("compras.fornecedor.erroCarregar")} />
          ) : (
            <FornecedoresPainel
              fornecedores={listaFornecedores}
              salvando={salvarForn.isPending}
              onSalvar={salvarFornecedor}
              onExcluir={excluirFornecedor}
            />
          )}
        </TabsContent>
      </Tabs>

      <PedidoCompraDialog
        open={novoAberto}
        onOpenChange={setNovoAberto}
        fornecedores={listaFornecedores}
        salvando={criar.isPending}
        onCriar={criarPedido}
      />
    </div>
  );
}
