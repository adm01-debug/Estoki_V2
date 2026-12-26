import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

interface ContextMenuItem {
  id: string;
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
}

interface ContextMenuProps {
  children: React.ReactNode;
  items: ContextMenuItem[];
}

export function ContextMenu({ children, items }: ContextMenuProps) {
  const { t } = useTranslation();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const fechar = useCallback(() => {
    setPos(null);
    triggerRef.current?.focus();
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    triggerRef.current = e.target as HTMLElement;
    setPos({ x: e.clientX, y: e.clientY });
  };

  // Shift+F10 e Menu são o caminho equivalente ao clique direito no teclado (WCAG 2.1.1).
  const abrirPeloTeclado = (e: React.KeyboardEvent) => {
    if (e.key !== "ContextMenu" && !(e.shiftKey && e.key === "F10")) return;
    e.preventDefault();
    triggerRef.current = e.target as HTMLElement;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({ x: rect.left, y: rect.bottom });
  };

  useEffect(() => {
    if (!pos) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [pos, fechar]);

  return (
    <div onContextMenu={handleContextMenu} onKeyDown={abrirPeloTeclado}>
      {children}
      {pos && (
        <>
          <div className="fixed inset-0 z-40" aria-hidden="true" onClick={fechar} />
          <div
            ref={menuRef}
            role="menu"
            aria-label={t("common.actions")}
            className="fixed z-50 rounded-md border bg-background py-1 shadow-lg"
            style={{ left: pos.x, top: pos.y }}
          >
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                onClick={() => {
                  item.onClick();
                  fechar();
                }}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
