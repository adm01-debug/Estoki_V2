import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart3, Wifi, Zap, Plus, Search, FileText } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
};

interface Props {
  userName: string;
  isConnected: boolean;
  onDashboardClick: () => void;
}

export function IndexHero({ userName, isConnected, onDashboardClick }: Props) {
  const navigate = useNavigate();

  return (
    <motion.section variants={itemVariants} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground md:text-3xl">
              {getGreeting()}, <span className="gradient-text">{userName}</span>! 👋
            </h1>
            <AnimatePresence>
              {isConnected && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <Badge
                    variant="outline"
                    className="animate-pulse gap-1.5 border-success/30 bg-success/10 text-success"
                  >
                    <Wifi className="h-3 w-3" />
                    Live
                  </Badge>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <p className="mt-1 text-sm font-medium text-muted-foreground md:text-base">
            Seu ecossistema 10/10 de alta performance está pronto.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="h-11 gap-2 rounded-xl border-primary/20 px-5 text-primary hover:bg-primary/5"
              >
                <Zap className="h-4 w-4 shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Ações</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 rounded-2xl border-border/40 bg-popover/95 p-2 shadow-2xl backdrop-blur-2xl animate-in fade-in-0 zoom-in-95"
            >
              <DropdownMenuItem
                onClick={() => navigate("/recebimento")}
                className="cursor-pointer gap-2 rounded-xl p-2.5"
              >
                <Plus className="h-4 w-4 text-primary" />
                Novo Recebimento
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigate("/triagem")}
                className="cursor-pointer gap-2 rounded-xl p-2.5"
              >
                <Search className="h-4 w-4 text-primary" />
                Iniciar Triagem
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-1 bg-border/40" />
              <DropdownMenuItem
                onClick={() => navigate("/relatorios")}
                className="cursor-pointer gap-2 rounded-xl p-2.5"
              >
                <FileText className="h-4 w-4 text-muted-foreground" />
                Gerar Relatório
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            className="glow-button hidden h-11 gap-2 rounded-xl bg-primary px-6 hover:bg-primary/90 sm:flex"
            onClick={onDashboardClick}
          >
            <BarChart3 className="h-4 w-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Dashboard</span>
          </Button>
        </div>
      </div>

      <div
        onClick={() => window.dispatchEvent(new CustomEvent("open-global-search"))}
        className="group relative cursor-pointer"
      >
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-primary/20 via-primary/5 to-primary/20 opacity-0 blur-sm transition duration-500 group-hover:opacity-100" />
        <div className="relative flex h-14 items-center rounded-2xl border border-border/40 bg-card/40 px-5 shadow-inner backdrop-blur-xl transition-all group-hover:border-primary/30 group-hover:bg-card/60">
          <Search className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
          <span className="ml-4 text-sm font-medium text-muted-foreground/60">
            O que você deseja buscar hoje? (produtos, lotes, posições...)
          </span>
          <div className="ml-auto flex items-center gap-2">
            <kbd className="hidden h-6 select-none items-center gap-1 rounded border border-border bg-background/50 px-2 font-mono text-[10px] font-bold text-muted-foreground sm:flex">
              <span className="text-xs">⌘</span>K
            </kbd>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
