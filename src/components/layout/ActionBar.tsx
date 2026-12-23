import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ActionBarProps {
  children: ReactNode;
  className?: string;
}

export function ActionBar({ children, className }: ActionBarProps) {
  return (
    <>
      <div aria-hidden="true" className="h-36 lg:h-32" />
      <div
        data-barra-acao
        className="fixed right-0 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-0 z-40 border-t border-border bg-background lg:bottom-0 lg:left-[var(--largura-menu)]"
      >
        <div className={cn("mx-auto w-full max-w-[1600px] p-4 md:px-6", className)}>{children}</div>
      </div>
    </>
  );
}
