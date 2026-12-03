import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { BackButton } from "@/components/molecules/navigation/BackButton";

interface PageHeaderProps {
  title: string;
  description?: string;
  backUrl?: string;
  actions?: React.ReactNode;
  primaryAction?: { label: string; onClick: () => void; icon?: React.ElementType };
  className?: string;
  children?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  backUrl,
  actions,
  primaryAction,
  className,
  children,
}: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-4 pb-6", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* U-002: volta pelo historico quando ha de onde voltar (history.state.idx);
              `backUrl` passa a ser fallback. O `navigate(backUrl)` anterior empilhava
              uma entrada nova e deixava o botao voltar do navegador em loop. */}
          {backUrl && <BackButton fallbackPath={backUrl} />}
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {description && <p className="text-muted-foreground">{description}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {primaryAction && (
            <Button onClick={primaryAction.onClick}>
              {primaryAction.icon ? (
                <primaryAction.icon className="mr-2 h-4 w-4" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              {primaryAction.label}
            </Button>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}
export default PageHeader;
