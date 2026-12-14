import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PackingSlip } from "@/components/wms/PackingSlip";
import { IniciarEmbalagemButton } from "./IniciarEmbalagemButton";
import { supabase } from "@/integrations/supabase/client";
import { mensagemParaUsuario } from "@/lib/edge/invoke";
import { imprimirElemento } from "@/lib/print";

interface ItemEmbalagem {
  id: string;
  quantidade: number;
  quantidade_atendida: number | null;
  produto: { nome: string; sku: string } | null;
}

interface Props {
  pedido: {
    id: string;
    codigo: string;
    status: string;
    cliente_id: string | null;
    cliente_nome: string | null;
    observacoes: string | null;
    created_at: string | null;
    itens: ItemEmbalagem[] | null;
  };
  /** admin/supervisor: mesmo papel que a RLS exige para escrever em orders e ler clientes. */
  podeIniciar: boolean;
}

const STATUS_COM_ROMANEIO = ["embalagem", "aguardando_transporte", "enviado"];
const STATUS_PARA_INICIAR = ["pendente", "em_separacao"];

export function EmbalagemPedido({ pedido, podeIniciar }: Props) {
  const { t } = useTranslation();
  const [aberto, setAberto] = useState(false);
  const itens = pedido.itens ?? [];
  const totalPedido = itens.reduce((s, i) => s + (i.quantidade ?? 0), 0);
  const totalSeparado = itens.reduce((s, i) => s + (i.quantidade_atendida ?? 0), 0);
  const separado = itens.length > 0 && totalSeparado >= totalPedido;

  const clienteQuery = useQuery({
    queryKey: ["romaneio-cliente", pedido.cliente_id],
    enabled: aberto && Boolean(pedido.cliente_id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clientes")
        .select("nome, endereco, cidade, estado, cep, telefone")
        .eq("id", pedido.cliente_id as string)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (podeIniciar && STATUS_PARA_INICIAR.includes(pedido.status) && separado) {
    return <IniciarEmbalagemButton pedidoId={pedido.id} />;
  }

  if (!podeIniciar || !STATUS_COM_ROMANEIO.includes(pedido.status)) return null;

  const cliente = clienteQuery.data;
  const clienteSumiu = Boolean(pedido.cliente_id) && clienteQuery.isSuccess && !cliente;
  const semInfo = t("fluxo.embalagem.naoInformado");

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Printer className="mr-2 h-4 w-4" />
          {t("fluxo.embalagem.romaneio")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader className="print:hidden">
          <DialogTitle>{t("fluxo.embalagem.romaneio")}</DialogTitle>
          <DialogDescription>
            {t("fluxo.embalagem.descricao", { codigo: pedido.codigo })}
          </DialogDescription>
        </DialogHeader>
        {clienteQuery.isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("fluxo.embalagem.carregando")}
          </div>
        ) : clienteQuery.isError || clienteSumiu ? (
          <p className="text-sm text-destructive">
            {clienteSumiu
              ? t("fluxo.embalagem.semCliente")
              : mensagemParaUsuario(clienteQuery.error)}
          </p>
        ) : (
          <>
            <div id="romaneio-embalagem">
              <PackingSlip
                orderId={pedido.codigo}
                orderDate={new Date(pedido.created_at ?? Date.now())}
                customer={{
                  name: cliente?.nome ?? pedido.cliente_nome ?? semInfo,
                  address: cliente?.endereco ?? semInfo,
                  city: cliente?.cidade ?? "—",
                  state: cliente?.estado ?? "—",
                  zip: cliente?.cep ?? "—",
                  phone: cliente?.telefone ?? undefined,
                }}
                items={itens.map((i) => ({
                  sku: i.produto?.sku ?? "—",
                  name: i.produto?.nome ?? semInfo,
                  quantity: i.quantidade_atendida ?? i.quantidade,
                }))}
                notes={pedido.observacoes ?? undefined}
              />
            </div>
            <Button
              onClick={() =>
                imprimirElemento("romaneio-embalagem", {
                  titulo: t("fluxo.embalagem.romaneio"),
                })
              }
            >
              <Printer className="mr-2 h-4 w-4" />
              {t("fluxo.embalagem.imprimir")}
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
