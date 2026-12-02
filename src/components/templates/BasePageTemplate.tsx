import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";

interface BasePageTemplateProps {
  children: ReactNode;
  title?: string;
  description?: string;
  headerActions?: ReactNode;
  className?: string;
  showBreadcrumbs?: boolean;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "full";
}

/**
 * BasePageTemplate
 * Standard layout for most app pages, ensuring consistent spacing and entry animations.
 */
export const BasePageTemplate = ({
  children,
  title,
  description,
  headerActions,
  className,
  showBreadcrumbs = true,
  maxWidth = "xl",
}: BasePageTemplateProps) => {
  const maxWidthClass = {
    sm: "max-w-4xl",
    md: "max-w-5xl",
    lg: "max-w-6xl",
    xl: "max-w-7xl",
    full: "max-w-none",
  }[maxWidth];

  return (
    // U-058: uma unica animacao de entrada para a pagina inteira. Os tres
    // motion.div em cascata (delay 0.1 / 0.2 / 0.2+0.5s) faziam o conteudo
    // aparecer 700ms depois do breadcrumb; agora tudo entra junto em 0.15s.
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className={cn("flex flex-col gap-6", className)}
    >
      {showBreadcrumbs && <Breadcrumbs className="mb-2" />}

      {(title || headerActions) && (
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            {title && (
              <h1 className="gradient-text text-3xl font-black tracking-tight text-foreground">
                {title}
              </h1>
            )}
            {description && (
              <p className="mt-1 max-w-2xl text-sm font-medium text-muted-foreground">
                {description}
              </p>
            )}
          </div>

          {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
        </div>
      )}

      <div className={cn("mx-auto w-full", maxWidthClass)}>{children}</div>
    </motion.div>
  );
};
