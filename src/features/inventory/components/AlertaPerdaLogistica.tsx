import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, MapPin, Search, ArrowRight, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface AlertaPerda {
  id: string;
  codigo: string;
  tipo: string;
  detalhe: string;
  localizacao: string;
  tempoAtraso: string;
  /** E400/R157: acima de R$ 500 a baixa so o diretor aprova. */
  requerDiretor: boolean;
}

const ROTULO_TIPO: Record<string, string> = {
  extravio: "Volume extraviado",
  avaria: "Avaria registrada",
  furto: "Furto registrado",
  erro_separacao: "Erro de separacao",
  vencimento: "Vencimento",
};

const formatarAtraso = (desde: string) => {
  const horas = Math.floor((Date.now() - new Date(desde).getTime()) / 3_600_000);
  if (horas < 1) return "menos de 1h";
  if (horas < 24) return `${horas}h`;
  return `${Math.floor(horas / 24)}d`;
};

export function AlertaPerdaLogistica() {
  const navigate = useNavigate();
  // Alimenta o card com as ocorrencias abertas em `ocorrencias_perda` (antes era mock fixo).
  const { data: alertas = [] } = useQuery<AlertaPerda[]>({
    queryKey: ["ocorrencias-perda-alertas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ocorrencias_perda")
        .select("id, codigo, tipo, zona_detectada, quantidade, created_at, requer_diretor")
        .in("status", ["aberto", "investigando"])
        .order("created_at", { ascending: true })
        .limit(5);
      if (error) throw error;
      return (data ?? []).map((o) => ({
        id: o.id as string,
        codigo: (o.codigo as string) ?? "sem codigo",
        tipo: o.tipo as string,
        detalhe: `${ROTULO_TIPO[o.tipo as string] ?? o.tipo} · ${
          o.quantidade == null ? "quantidade desconhecida" : `${o.quantidade} un.`
        }`,
        localizacao: (o.zona_detectada as string) ?? "nao registrada",
        tempoAtraso: formatarAtraso(o.created_at as string),
        requerDiretor: o.requer_diretor === true,
      }));
    },
    refetchInterval: 60_000,
  });

  return (
    <div className="space-y-4">
      {alertas.length === 0 ? null : (
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-muted-foreground uppercase">
            <AlertCircle className="h-4 w-4 text-destructive" />
            Alertas de Perda Logística
          </h3>
          <Badge variant="destructive" className="animate-pulse font-mono">
            {alertas.length} CRÍTICOS
          </Badge>
        </div>
      )}

      <div className="grid gap-3">
        {alertas.map((alerta) => (
          <motion.div
            key={alerta.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.01 }}
          >
            <Card className="overflow-hidden border-l-4 border-l-destructive bg-destructive/5">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-destructive">{alerta.codigo}</span>
                      <Badge
                        variant="outline"
                        className="h-4 border-destructive/20 text-[10px] text-destructive"
                      >
                        Há {alerta.tempoAtraso}
                      </Badge>
                      {alerta.requerDiretor && (
                        <Badge
                          variant="secondary"
                          className="h-4 text-[10px]"
                          title="Acima de R$ 500 a baixa por perda só o diretor aprova"
                        >
                          Alçada do diretor
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-medium">{alerta.detalhe}</p>
                    <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      Último registro: {alerta.localizacao}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      navigate(`/rastreabilidade?codigo=${encodeURIComponent(alerta.codigo)}`)
                    }
                    className="h-8 rounded-lg shadow-lg shadow-destructive/20"
                  >
                    Localizar <Search className="ml-2 h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
