import { motion } from "framer-motion";
import {
  Package,
  Search,
  Warehouse,
  ArrowLeftRight,
  QrCode,
  ClipboardList,
  ListChecks,
  ArrowDownToLine,
  RefreshCw,
} from "lucide-react";
import { memo } from "react";
import { MenuButton } from "@/components/dashboard/MenuButton";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

interface Props {
  aguardandoRecebimento: number;
  triagemPendente: number;
  onNavigate: (path: string) => void;
}

export const IndexOperations = memo(function IndexOperations({
  aguardandoRecebimento,
  triagemPendente,
  onNavigate,
}: Props) {
  const items = [
    {
      icon: Package,
      label: "Recebimento",
      description: "Conferir materiais",
      badge: aguardandoRecebimento,
      path: "/recebimento",
    },
    {
      icon: Search,
      label: "Triagem",
      description: "Controle qualidade",
      badge: triagemPendente,
      path: "/triagem",
    },
    {
      icon: Warehouse,
      label: "Estoque",
      description: "Mapa visual",
      variant: "gradient" as const,
      path: "/estoque",
    },
    {
      icon: ArrowLeftRight,
      label: "Movimentação",
      description: "Transferências",
      path: "/movimentacao",
    },
    { icon: ListChecks, label: "Picking", description: "Separação", path: "/picking" },
    { icon: ArrowDownToLine, label: "Putaway", description: "Armazenamento", path: "/putaway" },
    { icon: QrCode, label: "Scanner", description: "Ler QR Code", path: "/scanner" },
    { icon: RefreshCw, label: "Hub Central", description: "Sincronização global", path: "/hub" },
    {
      icon: ClipboardList,
      label: "Relatórios",
      description: "Exportar dados",
      path: "/relatorios",
    },
  ];

  return (
    <motion.section variants={itemVariants}>
      <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary/60">
        <span className="h-px w-4 bg-primary/30" />
        Operações Rápidas
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <motion.div key={item.label} variants={itemVariants} whileHover={{ y: -2 }}>
            <MenuButton
              icon={item.icon}
              label={item.label}
              description={item.description}
              badge={item.badge}
              variant={item.variant}
              onClick={() => onNavigate(item.path)}
            />
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
});
