import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export type Trend = "up" | "down" | "stable";

interface KPITrendIndicatorProps {
  trend: Trend;
  value?: number;
  suffix?: string;
  /**
   * KPI em que menor e melhor (tempo medio, por exemplo): a seta continua mostrando a
   * direcao real, mas a cor inverte — subir vira alerta e cair vira ganho.
   */
  invertido?: boolean;
  className?: string;
}

export function KPITrendIndicator({
  trend,
  value,
  suffix = "%",
  invertido = false,
  className,
}: KPITrendIndicatorProps) {
  const bom = { color: "text-success", bg: "bg-success/10" };
  const ruim = { color: "text-destructive", bg: "bg-destructive/10" };
  const config = {
    up: { icon: TrendingUp, ...(invertido ? ruim : bom) },
    down: { icon: TrendingDown, ...(invertido ? bom : ruim) },
    stable: { icon: Minus, color: "text-muted-foreground", bg: "bg-muted" },
  };

  const { icon: Icon, color, bg } = config[trend];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium",
        bg,
        color,
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {value !== undefined && (
        <span>
          {trend === "up" ? "+" : ""}
          {value}
          {suffix}
        </span>
      )}
    </div>
  );
}
