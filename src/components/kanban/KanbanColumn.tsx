import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AnimatePresence } from "framer-motion";
import { memo } from "react";
import { LoteCard } from "./LoteCard";
import { LoteKanban, KanbanColumnConfig } from "./types";

/** F244: acima deste tamanho o custo de medir `layout` por card supera o ganho da animação. */
export const LIMITE_ANIMACAO_LAYOUT = 40;

interface KanbanColumnProps {
  column: KanbanColumnConfig & { items: LoteKanban[] };
  onLoteClick: (lote: LoteKanban) => void;
}

export const KanbanColumn = memo(function KanbanColumn({ column, onLoteClick }: KanbanColumnProps) {
  const Icon = column.icon;
  const animarLayout = column.items.length <= LIMITE_ANIMACAO_LAYOUT;

  return (
    <div className="w-72 shrink-0">
      <Card className={`flex max-h-[calc(100dvh-280px)] flex-col ${column.bgClass}`}>
        <CardHeader className="shrink-0 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4" style={{ color: column.color }} />
              <CardTitle className="text-sm">{column.title}</CardTitle>
            </div>
            <Badge variant="secondary" className="text-xs">
              {column.items.length}
            </Badge>
          </div>
          <p className="mt-0.5 text-[10px] text-muted-foreground">{column.description}</p>
        </CardHeader>
        <CardContent className="flex-1 space-y-2 overflow-y-auto px-3 pb-3">
          <AnimatePresence mode="popLayout">
            {column.items.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">Nenhum lote</p>
            ) : (
              column.items.map((lote) => (
                <LoteCard
                  key={lote.id}
                  lote={lote}
                  onLoteClick={onLoteClick}
                  animarLayout={animarLayout}
                />
              ))
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  );
});
