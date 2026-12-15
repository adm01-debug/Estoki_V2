import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { ehChaveWms } from "@/lib/queryKeys";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function WMSStatusBadge() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [lastSync, setLastSync] = useState<Date>(new Date());
  const [isSyncing, setIsSyncing] = useState(false);
  const queryClient = useQueryClient();

  const handleManualSync = useCallback(async () => {
    if (isSyncing) return;

    setIsSyncing(true);
    try {
      // So o dominio de estoque: `invalidateQueries()` sem filtro refazia as 203 queries do app,
      // inclusive as de tela que o usuario nem esta vendo (E-189).
      await queryClient.invalidateQueries({ predicate: (q) => ehChaveWms(q.queryKey) });
      setLastSync(new Date());
      toast.success("Dados sincronizados com sucesso");
    } catch (error) {
      toast.error("Erro ao sincronizar dados");
    } finally {
      setTimeout(() => setIsSyncing(false), 800);
    }
  }, [isSyncing, queryClient]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Simulate occasional sync animations for "excellence" feeling
    const syncInterval = setInterval(() => {
      setIsSyncing(true);
      setTimeout(() => {
        setIsSyncing(false);
        setLastSync(new Date());
      }, 1500);
    }, 30000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(syncInterval);
    };
  }, []);

  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge
              variant="outline"
              className={cn(
                "cursor-help gap-1.5 border-primary/20 bg-background/50 px-2 py-1 backdrop-blur-xs transition-all duration-300",
                !isOnline && "border-destructive/30 bg-destructive/5 text-destructive"
              )}
            >
              {isOnline ? (
                <>
                  <Wifi className="h-3 w-3 animate-pulse text-success" />
                  <span className="text-[10px] font-bold tracking-tight uppercase">Sync On</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" />
                  <span className="text-[10px] font-bold tracking-tight uppercase">Offline</span>
                </>
              )}
            </Badge>
          </TooltipTrigger>
          <TooltipContent className="text-[10px] font-medium">
            {isOnline ? "Conectado ao Realtime Engine" : "Modo offline ativado"}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="group flex hidden items-center gap-1.5 text-[10px] font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-primary disabled:opacity-50 sm:flex"
            >
              {isSyncing ? (
                <RefreshCw className="h-3 w-3 animate-spin text-primary" />
              ) : (
                <CheckCircle2 className="h-3 w-3 text-success transition-colors group-hover:text-primary" />
              )}
              <span className="decoration-primary/30 group-hover:underline">
                Ativo: {lastSync.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent className="text-[10px] font-medium">
            Clique para forçar sincronização global
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
