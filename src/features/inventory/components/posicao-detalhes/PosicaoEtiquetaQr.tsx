import { QRCode } from "@/components/display/QRCode";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { toast } from "sonner";
import { gerarEtiquetasPosicao } from "@/lib/etiquetasPosicao";
import type { PosicaoEstoque } from "@/types/inventory";

interface PosicaoEtiquetaQrProps {
  position: PosicaoEstoque;
}

/**
 * QR da posicao para colar na prateleira. O QR codifica o codigo da posicao
 * (ex.: A-01-01), o mesmo valor que o PutawayPage espera no campo de scan e
 * que a etiqueta CODE128 ja usa.
 */
export function PosicaoEtiquetaQr({ position }: PosicaoEtiquetaQrProps) {
  const imprimir = async () => {
    try {
      await gerarEtiquetasPosicao([
        {
          codigo: position.codigo,
          tipo: position.tipo,
          zona: position.zona,
          secao: position.secao,
          nivel: position.nivel,
          capacidade_kg: position.capacidade_kg,
        },
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao gerar a etiqueta");
    }
  };

  return (
    <div className="rounded-xl border bg-muted/30 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">QR da prateleira</p>
          <p className="text-xs text-muted-foreground">
            Cole na prateleira. O coletor le o codigo {position.codigo}.
          </p>
        </div>
        <QRCode value={position.codigo} size={96} level="M" />
      </div>
      <Button
        variant="outline"
        size="sm"
        className="mt-3 w-full gap-2"
        onClick={imprimir}
        aria-label={`Imprimir etiqueta da posicao ${position.codigo}`}
      >
        <Printer className="h-4 w-4" />
        Imprimir etiqueta
      </Button>
    </div>
  );
}
