import { cn } from "@/lib/utils";

interface SkipLinkProps {
  href?: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Skip link para navegação por teclado
 * Permite pular para o conteúdo principal
 */
export function SkipLink({
  href = "#main-content",
  children = "Pular para o conteúdo principal",
  className,
}: SkipLinkProps) {
  return (
    <a
      href={href}
      className={cn(
        "sr-only focus:not-sr-only",
        "focus:fixed focus:left-4 focus:top-4 focus:z-[100]",
        "focus:bg-primary focus:text-primary-foreground",
        "focus:rounded-md focus:px-4 focus:py-2",
        "focus:outline-none focus:ring-2 focus:ring-ring",
        "transition-all",
        className
      )}
    >
      {children}
    </a>
  );
}

/**
 * Múltiplos skip links
 */
export function SkipLinks() {
  return (
    <div className="skip-links">
      <SkipLink href="#main-content">Pular para o conteúdo</SkipLink>
      <SkipLink href="#main-nav">Pular para navegação</SkipLink>
    </div>
  );
}
