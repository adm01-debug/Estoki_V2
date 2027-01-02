import { motion } from "framer-motion";
import { Star, TrendingUp, Trophy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { useMeuNivel } from "@/hooks/useMeuDesempenho";

export function MeuDesempenhoCard() {
  const { t } = useTranslation();
  const nivel = useMeuNivel();

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/40 bg-background p-4 shadow-xs transition-all hover:shadow-md"
    >
      <div className="absolute top-0 right-0 p-2 opacity-10 transition-opacity group-hover:opacity-20">
        <Trophy className="h-12 w-12 text-primary" />
      </div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
          <TrendingUp className="h-5 w-5 text-primary" />
        </div>
        <Badge
          variant="outline"
          className="border-primary/20 bg-primary/5 text-[9px] font-bold text-primary uppercase"
        >
          <Star className="mr-1 h-3 w-3 fill-warning text-warning" />
          {nivel.isError
            ? t("semDado.erro")
            : nivel.data != null
              ? t("semDado.nivel", { nivel: nivel.data })
              : t("semDado.semDado")}
        </Badge>
      </div>
      <div>
        <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
          {t("semDado.scoreAcuracidade")}
        </p>
        {/* Sem regra definida para acuracidade por pessoa: nao ha numero a mostrar. */}
        <p className="text-2xl font-black text-foreground">{t("semDado.semDado")}</p>
      </div>
    </motion.div>
  );
}
