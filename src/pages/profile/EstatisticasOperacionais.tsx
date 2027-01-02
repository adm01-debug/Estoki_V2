import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useMinhasTriagensHoje } from "@/hooks/useMeuDesempenho";

const tempoDesde = (iso: string) => {
  const minutos = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60_000));
  return `${Math.floor(minutos / 60)}h ${minutos % 60}m`;
};

const Linha = ({ rotulo, valor }: { rotulo: string; valor: string | number }) => (
  <div className="flex items-center justify-between">
    <span className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
      {rotulo}
    </span>
    <span className="font-black text-foreground">{valor}</span>
  </div>
);

export function EstatisticasOperacionais() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const triagens = useMinhasTriagensHoje();
  const semDado = t("semDado.semDado");

  return (
    <Card className="glass-card overflow-hidden border-border/30 shadow-lg">
      <CardHeader className="border-b border-border/20 bg-muted/20">
        <CardTitle className="text-base font-black tracking-tight">
          {t("semDado.estatisticas")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 p-6">
        <Linha
          rotulo={t("semDado.triagensHoje")}
          valor={triagens.isError ? t("semDado.erro") : (triagens.data ?? semDado)}
        />
        {/* Sem regra definida para acuracidade por pessoa: nao ha numero a mostrar. */}
        <Linha rotulo={t("semDado.acuracidadeMedia")} valor={semDado} />
        <Linha
          rotulo={t("semDado.tempoSessao")}
          valor={user?.last_sign_in_at ? tempoDesde(user.last_sign_in_at) : semDado}
        />
      </CardContent>
    </Card>
  );
}
