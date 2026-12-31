import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ValidadeProxima } from "./ValidadeProxima";
import {
  BarChart3,
  AlertTriangle,
  History,
  QrCode,
  MoreHorizontal,
  ArrowUpRight,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ProductCardProps {
  produto: {
    id: string;
    nome: string;
    sku: string;
    unidade: string | null;
    estoque_atual: number;
    estoque_minimo: number;
    curva_abc: string | null;
    proxima_validade?: string;
  };
  onViewDetails: (id: string) => void;
  onViewHistory: (id: string) => void;
  onGenerateLabel: (id: string) => void;
  /** Ausente para quem não acessa a Previsão de Demanda. */
  onAnalyzeDemand?: (id: string) => void;
}

export function ProductCardAvancado({
  produto,
  onViewDetails,
  onViewHistory,
  onGenerateLabel,
  onAnalyzeDemand,
}: ProductCardProps) {
  const isLowStock = produto.estoque_atual <= produto.estoque_minimo;
  const stockProgress = Math.min(
    100,
    (produto.estoque_atual / ((produto.estoque_minimo || 1) * 2)) * 100
  );

  return (
    <Card
      data-testid={`product-card-${produto.sku}`}
      className={`overflow-hidden transition-all hover:shadow-lg ${isLowStock ? "border-destructive/30" : ""}`}
    >
      <CardHeader className="space-y-2 p-4 pb-2">
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant={
              produto.curva_abc === "A" || produto.curva_abc === "B" ? "default" : "secondary"
            }
            className={produto.curva_abc === "A" ? "bg-success" : undefined}
          >
            {produto.curva_abc ? `Curva ${produto.curva_abc}` : "Sem curva"}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label={`Mais ações do produto ${produto.sku}`}
                variant="secondary"
                size="icon"
                className="h-8 w-8"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => onGenerateLabel(produto.id)}>
                <QrCode className="mr-2 h-4 w-4" /> Gerar Etiqueta
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onViewHistory(produto.id)}>
                <History className="mr-2 h-4 w-4" /> Ver Histórico
              </DropdownMenuItem>
              {onAnalyzeDemand && (
                <DropdownMenuItem onSelect={() => onAnalyzeDemand(produto.id)}>
                  <BarChart3 className="mr-2 h-4 w-4" /> Analisar Demanda
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
          {produto.sku}
        </p>
        <CardTitle className="line-clamp-1 text-sm">{produto.nome}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 p-4 pt-0">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase">Estoque Disponível</p>
            <p className={`text-xl font-bold ${isLowStock ? "text-destructive" : "text-primary"}`}>
              {produto.estoque_atual}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                {produto.unidade ?? "UN"}
              </span>
            </p>
          </div>
          {isLowStock && (
            <Badge variant="destructive" className="flex animate-pulse items-center gap-1">
              <AlertTriangle className="h-3 w-3" /> Crítico
            </Badge>
          )}
        </div>

        <ValidadeProxima data={produto.proxima_validade} />

        <div className="space-y-1">
          <div className="flex justify-between text-[10px]">
            <span>Nível de Segurança</span>
            <span>
              {produto.estoque_minimo} {produto.unidade ?? "UN"}
            </span>
          </div>
          <Progress
            value={stockProgress}
            className={`h-1 ${isLowStock ? "bg-destructive/20" : ""}`}
          />
        </div>
      </CardContent>

      <CardFooter className="border-t bg-muted/30 p-2">
        <Button
          variant="ghost"
          className="flex h-8 w-full items-center justify-between text-xs"
          onClick={() => onViewDetails(produto.id)}
        >
          Ver detalhes
          <ArrowUpRight className="h-3 w-3" />
        </Button>
      </CardFooter>
    </Card>
  );
}
