import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

export function UpdatePrompt() {
  const [showUpdate, setShowUpdate] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((reg) => {
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          newWorker?.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              setShowUpdate(true);
              setRegistration(reg);
            }
          });
        });
      });
    }
  }, []);

  const handleUpdate = () => {
    registration?.waiting?.postMessage({ type: "SKIP_WAITING" });
    window.location.reload();
  };

  if (!showUpdate) return null;

  return (
    <div className="fixed left-4 right-4 top-4 z-50 rounded-lg bg-primary p-4 text-primary-foreground shadow-lg md:left-auto md:right-4 md:w-80">
      <div className="flex items-center gap-3">
        <RefreshCw className="h-5 w-5 shrink-0" />
        <div className="flex-1">
          <p className="font-medium">Nova versão disponível</p>
          <p className="text-sm opacity-90">Atualize para obter as últimas melhorias</p>
        </div>
        <Button size="sm" variant="secondary" onClick={handleUpdate}>
          Atualizar
        </Button>
      </div>
    </div>
  );
}
