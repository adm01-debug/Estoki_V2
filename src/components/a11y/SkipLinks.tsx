import React from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface SkipLink {
  id: string;
  label: string;
}

interface SkipLinksProps {
  links?: SkipLink[];
  className?: string;
}

/**
 * Alvos padrão: o `<main id="main-content">` e a navegação principal
 * (`<nav id="main-nav">`) do `AppLayout`. Ambos recebem `tabIndex={-1}` no
 * destino, senão o foco não se move em navegadores que só aplicam o hash.
 */
const defaultLinks: SkipLink[] = [
  { id: "main-content", label: "conteudoPrincipal" },
  { id: "main-nav", label: "navegacao" },
];

export function SkipLinks({ links, className }: SkipLinksProps) {
  const { t } = useTranslation();
  const isDefault = links === undefined;
  const resolvedLinks = links ?? defaultLinks;
  // WebKit (e parte do Firefox) só rola até o alvo em `tabIndex={-1}`: o foco
  // continua no link ou volta para o `<body>` no frame seguinte. Move o foco
  // explicitamente e reafirma depois do frame, senão o WebKit o desfaz.
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    window.history.replaceState(null, "", `#${id}`);
    target.focus();
    target.scrollIntoView({ block: "start", behavior: "auto" });
    requestAnimationFrame(() => {
      if (document.activeElement !== target) target.focus();
    });
    // WebKit as vezes devolve o foco ao link no frame seguinte ao rAF.
    setTimeout(() => {
      if (document.activeElement !== target) target.focus();
    }, 50);
  };

  return (
    <nav className={cn("skip-links", className)} aria-label={t("atalhosA11y.rotulo")}>
      {resolvedLinks.map((link) => (
        <a
          key={link.id}
          href={`#${link.id}`}
          onClick={(event) => handleClick(event, link.id)}
          // `sr-only` deixa o link com 1px e o WebKit nao o considera focavel via
          // Tab (o teste E2E de skip link falhava so nesse motor). Fora da tela
          // por posicionamento absoluto o link segue focavel em todos os motores.
          className="absolute -top-20 left-4 z-100 rounded-md bg-background px-4 py-2 shadow-lg ring-2 ring-primary transition-none focus:top-4"
        >
          {isDefault ? t(`atalhosA11y.${link.label}`) : link.label}
        </a>
      ))}
    </nav>
  );
}
