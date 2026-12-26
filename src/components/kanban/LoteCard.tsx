import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion } from "framer-motion";
import { memo } from "react";
import { LoteKanban } from "./types";

interface LoteCardProps {
  lote: LoteKanban;
  onLoteClick: (lote: LoteKanban) => void;
  /** F244: coluna cheia desliga `layout` — medir centenas de cards a cada refetch travava a tela. */
  animarLayout?: boolean;
}

export const LoteCard = memo(function LoteCard({
  lote,
  onLoteClick,
  animarLayout = true,
}: LoteCardProps) {
  const isOverdue = lote.data_validade && new Date(lote.data_validade) < new Date();
  // F132: divergencia de recebimento e entre o que o fornecedor mandou e o que foi contado.
  // Comparar o saldo (`quantidade_atual`) com o inicial marcava como divergente todo lote
  // que o picking ja tinha consumido. Sem contagem registrada nao ha divergencia a apontar.
  const isDivergent =
    lote.quantidade_conferida != null && lote.quantidade_conferida !== lote.quantidade_inicial;

  return (
    <motion.div
      layout={animarLayout}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className="group cursor-pointer transition-all hover:border-primary/30 hover:shadow-md"
        onClick={() => onLoteClick(lote)}
      >
        <CardContent className="space-y-2 p-3">
          <div className="flex items-start justify-between">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{lote.numero_lote}</p>
              <p className="truncate text-xs text-muted-foreground">
                {lote.produto?.nome || "Produto não vinculado"}
              </p>
            </div>
            <Button
              type="button"
              aria-label="Ver detalhes"
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                onLoteClick(lote);
              }}
            >
              <Eye className="h-3 w-3" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-1">
            {lote.fornecedor && (
              <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                {lote.fornecedor}
              </Badge>
            )}
            {lote.nf_entrada && (
              <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                NF {lote.nf_entrada}
              </Badge>
            )}
            {isOverdue && (
              <Badge variant="destructive" className="px-1.5 py-0 text-[10px]">
                Vencido
              </Badge>
            )}
            {isDivergent && (
              <Badge className="border-warning/30 bg-warning/20 px-1.5 py-0 text-[10px] text-warning">
                Divergente
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{lote.quantidade_atual} un</span>
            <span>
              {formatDistanceToNow(new Date(lote.updated_at), { addSuffix: true, locale: ptBR })}
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
});
