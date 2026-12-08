import { Button } from "@/components/ui/button";
import { Eye, ArrowLeftRight, PackageOpen, Package, UserX, UserCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { PosicaoEstoque } from "../../hooks/useEstoque";
import { useEstoque } from "../../hooks/useEstoque";

interface PosicaoActionsProps {
  position: PosicaoEstoque;
  /** Fecha o diálogo antes de navegar, para o overlay não ficar sobre a tela destino. */
  onNavegar?: () => void;
  /** Abre o fluxo de alocação/entrada de produto nesta posição. */
  onAlocar?: () => void;
}

export function PosicaoActions({ position, onNavegar, onAlocar }: PosicaoActionsProps) {
  const { updatePosicao } = useEstoque();
  const navigate = useNavigate();

  const irPara = (rota: string) => {
    onNavegar?.();
    navigate(rota);
  };

  const codigo = position.codigo;

  const handleToggleStatus = async (newStatus: "livre" | "bloqueado" | "reservado") => {
    try {
      await updatePosicao.mutateAsync({
        id: position.id,
        status: newStatus,
        motivo:
          newStatus === "bloqueado"
            ? "Bloqueio manual via detalhes"
            : "Liberação manual via detalhes",
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex gap-2 pt-2">
      {position.status === "ocupado" && (
        <>
          <Button
            variant="outline"
            className="flex-1 gap-2"
            onClick={() => irPara(`/rastreabilidade?posicao=${encodeURIComponent(codigo)}`)}
          >
            <Eye className="h-4 w-4" />
            Ver Rastreio
          </Button>
          <Button
            variant="outline"
            className="flex-1 gap-2"
            onClick={() => irPara(`/inventory/movements?origem=${encodeURIComponent(codigo)}`)}
          >
            <ArrowLeftRight className="h-4 w-4" />
            Mover
          </Button>
          <Button
            className="flex-1 gap-2"
            onClick={() => irPara(`/picking?origem=${encodeURIComponent(codigo)}`)}
          >
            <PackageOpen className="h-4 w-4" />
            Separar
          </Button>
        </>
      )}
      {position.status === "livre" && (
        <Button
          className="flex-1 gap-2"
          onClick={() => {
            if (onAlocar) {
              onAlocar();
              return;
            }
            irPara(`/recebimento?posicao=${encodeURIComponent(codigo)}`);
          }}
        >
          <Package className="h-4 w-4" />
          Alocar Produto
        </Button>
      )}
      {position.status === "bloqueado" && (
        <Button
          variant="outline"
          className="flex-1 gap-2"
          onClick={() => handleToggleStatus("livre")}
        >
          <UserCheck className="h-4 w-4" /> Liberar Posição
        </Button>
      )}
      {position.status === "reservado" && (
        <Button
          variant="outline"
          className="flex-1 gap-2"
          onClick={() => handleToggleStatus("livre")}
        >
          <UserCheck className="h-4 w-4" /> Cancelar Reserva
        </Button>
      )}
      {position.status === "livre" && (
        <Button
          variant="destructive"
          className="flex-1 gap-2"
          onClick={() => handleToggleStatus("bloqueado")}
        >
          <UserX className="h-4 w-4" /> Bloquear Posição
        </Button>
      )}
    </div>
  );
}
