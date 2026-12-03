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
  };

  return (
    <nav className={cn("skip-links", className)} aria-label={t("atalhosA11y.rotulo")}>
      {resolvedLinks.map((link) => (
        <a
          key={link.id}
          href={`#${link.id}`}
          onClick={(event) => handleClick(event, link.id)}
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:shadow-lg focus:ring-2 focus:ring-primary"
        >
          {isDefault ? t(`atalhosA11y.${link.label}`) : link.label}
        </a>
      ))}
    </nav>
  );
}
