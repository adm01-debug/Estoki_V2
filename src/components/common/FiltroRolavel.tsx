import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface FiltroRolavelProps {
  children: React.ReactNode;
  /** `role` do container; use "group" para segmented control e "tablist" para abas. */
  role?: string;
  "aria-label"?: string;
  className?: string;
}

/**
 * Barra de filtros/abas que rola na horizontal sem perder o item focado.
 *
 * Problema que resolve: as barras com `overflow-x-auto scrollbar-hide` escondem a barra de
 * rolagem, nao mostram que ha mais itens fora da viewport e, ao navegar por teclado, o item
 * focado podia ficar invisivel. Aqui: `scroll-snap` na lista, setas decorativas
 * (`aria-hidden`, porque a navegacao real e por teclado nos proprios botoes) e
 * `scrollIntoView({ inline: "nearest" })` no `focusin` de qualquer filho.
 */
export function FiltroRolavel({
  children,
  role = "group",
  className,
  "aria-label": ariaLabel,
}: FiltroRolavelProps) {
  const refLista = useRef<HTMLDivElement>(null);
  const [podeEsquerda, setPodeEsquerda] = useState(false);
  const [podeDireita, setPodeDireita] = useState(false);

  const recalcular = useCallback(() => {
    const el = refLista.current;
    if (!el) return;
    setPodeEsquerda(el.scrollLeft > 1);
    setPodeDireita(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    recalcular();
    const el = refLista.current;
    if (!el) return;
    el.addEventListener("scroll", recalcular, { passive: true });
    window.addEventListener("resize", recalcular);
    return () => {
      el.removeEventListener("scroll", recalcular);
      window.removeEventListener("resize", recalcular);
    };
  }, [recalcular]);

  // `focusin` borbulha (o `focus` nativo nao), entao um unico listener cobre todos os filhos.
  const aoFocar = useCallback((evento: React.FocusEvent<HTMLDivElement>) => {
    evento.target.scrollIntoView?.({ inline: "nearest", block: "nearest" });
  }, []);

  return (
    <div className="relative">
      {podeEsquerda && (
        <ChevronLeft
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
      )}
      <div
        ref={refLista}
        role={role}
        aria-label={ariaLabel}
        onFocus={aoFocar}
        className={cn("snap-x snap-mandatory [&>*]:snap-start", className)}
      >
        {children}
      </div>
      {podeDireita && (
        <ChevronRight
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
      )}
    </div>
  );
}
