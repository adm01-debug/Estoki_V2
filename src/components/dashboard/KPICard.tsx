import { memo } from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sparkline } from "./Sparkline";

interface KPICardProps {
  icon: LucideIcon;
  value: number | string;
  label: string;
  sublabel?: string;
  variant?: "default" | "warning" | "success" | "danger";
  trend?: { value: number; isUp: boolean };
  sparklineData?: number[];
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
}

const variantStyles = {
  default: "text-primary",
  warning: "text-warning",
  success: "text-success",
  danger: "text-destructive",
};

const iconBgStyles = {
  default: "bg-primary/10",
  warning: "bg-warning/10",
  success: "bg-success/10",
  danger: "bg-destructive/10",
};

const gradientStyles = {
  default: "from-primary/5 to-primary/0",
  warning: "from-warning/5 to-warning/0",
  success: "from-success/5 to-success/0",
  danger: "from-destructive/5 to-destructive/0",
};

const sparklineColors = {
  default: "hsl(var(--primary))",
  warning: "hsl(var(--warning))",
  success: "hsl(var(--success))",
  danger: "hsl(var(--destructive))",
};

export const KPICard = memo(function KPICard({
  icon: Icon,
  value,
  label,
  sublabel,
  variant = "default",
  trend,
  sparklineData,
  onClick,
  size = "md",
}: KPICardProps) {
  const sizeClasses = {
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
  };

  const iconSizes = {
    sm: "w-10 h-10",
    md: "w-12 h-12",
    lg: "w-14 h-14",
  };

  const valueSizes = {
    sm: "text-2xl",
    md: "text-3xl",
    lg: "text-4xl",
  };

  return (
    <button
      onClick={onClick}
      aria-label={`${label}${sublabel ? ` - ${sublabel}` : ""}: ${value}`}
      className={cn(
        "kpi-card group relative w-full cursor-pointer overflow-hidden text-left",
        "border border-border/50 bg-card/40 backdrop-blur-md",
        "shadow-sm transition-all duration-300 ease-out hover:border-primary/30 hover:shadow-glow",
        sizeClasses[size]
      )}
    >
      {/* Shine effect */}
      <div className="absolute inset-0 z-0 translate-x-[-100%] skew-x-12 bg-gradient-to-r from-transparent via-white/5 to-transparent transition-transform duration-1000 group-hover:translate-x-[100%]" />

      {/* Gradient overlay */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-500 group-hover:opacity-100",
          gradientStyles[variant]
        )}
      />

      <div className="relative z-10">
        <div className="mb-3 flex items-start justify-between">
          <div
            className={cn(
              "flex items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110",
              iconBgStyles[variant],
              iconSizes[size]
            )}
          >
            <Icon
              className={cn(
                "h-6 w-6 transition-all duration-200",
                variantStyles[variant],
                size === "lg" && "h-7 w-7"
              )}
            />
          </div>

          <div className="flex flex-col items-end gap-1">
            {trend && (
              <div
                className={cn(
                  "flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium",
                  trend.isUp ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                )}
              >
                <span>{trend.isUp ? "↑" : "↓"}</span>
                <span>{trend.value}%</span>
              </div>
            )}
            {sparklineData && sparklineData.length >= 2 && (
              <Sparkline
                data={sparklineData}
                color={sparklineColors[variant]}
                width={64}
                height={24}
              />
            )}
          </div>
        </div>

        <div
          className={cn(
            "mb-1 font-bold transition-transform duration-200 group-hover:translate-x-1",
            variantStyles[variant],
            valueSizes[size]
          )}
        >
          {value}
        </div>

        <div className="text-sm font-medium text-foreground">{label}</div>
        {sublabel && <div className="mt-0.5 text-xs text-muted-foreground">{sublabel}</div>}
      </div>
    </button>
  );
});
