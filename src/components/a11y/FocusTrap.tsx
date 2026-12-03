import React, { useEffect, useRef } from "react";
interface FocusTrapProps {
  children: React.ReactNode;
  active?: boolean;
  /** Classes do wrapper — necessario quando o trap entra num flex/grid. */
  className?: string;
}
export function FocusTrap({ children, active = true, className }: FocusTrapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement?.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement?.focus();
      }
    };
    container.addEventListener("keydown", handleKeyDown);
    firstElement?.focus();
    return () => container.removeEventListener("keydown", handleKeyDown);
  }, [active]);
  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
