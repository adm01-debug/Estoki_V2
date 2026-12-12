import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeftRight, Clock, Undo2, Package, TrendingUp } from "lucide-react";

interface TrocasKPIsProps {
  estatisticas: {
    total: number;
    trocas: number;
    devolucoes: number;
    creditosGerados: number;
    /** F144: registros em andamento fora do prazo de resolucao. */
    vencidos?: number;
  };
}

export function TrocasKPIs({ estatisticas }: TrocasKPIsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <ArrowLeftRight className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{estatisticas.total}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {estatisticas.vencidos !== undefined && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-destructive/10 p-2">
                <Clock className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Fora do SLA</p>
                <p className="text-2xl font-bold">{estatisticas.vencidos}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-500/10 p-2">
              <Undo2 className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Trocas</p>
              <p className="text-2xl font-bold">{estatisticas.trocas}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-500/10 p-2">
              <Package className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Devoluções</p>
              <p className="text-2xl font-bold">{estatisticas.devolucoes}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-500/10 p-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Créditos</p>
              <p className="text-2xl font-bold">
                R${" "}
                {(estatisticas.creditosGerados || 0).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
