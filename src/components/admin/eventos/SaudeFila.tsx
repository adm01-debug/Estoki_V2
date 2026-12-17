import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/AsyncStates";
import type { Resumo } from "@/hooks/useMalhaEventos";

interface Props {
  resumo: Resumo;
}

/** Uma linha por destino + os contadores de entrada, como a view `evento_fila_saude` entrega. */
export function SaudeFila({ resumo }: Props) {
  const { t } = useTranslation();
  const semDestino = resumo.saude[0]?.sem_destino ?? 0;

  if (resumo.saude.length === 0 && resumo.destinos.length === 0) {
    return (
      <EmptyState
        title={t("malhaEventos.saude.vazio.titulo")}
        description={t("malhaEventos.saude.vazio.descricao")}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Indicador titulo={t("malhaEventos.saude.entradasTotal")} valor={resumo.entradas.total} />
        <Indicador
          titulo={t("malhaEventos.saude.entradasPendentes")}
          valor={resumo.entradas.pendentes}
          alerta={resumo.entradas.pendentes > 0}
        />
        <Indicador
          titulo={t("malhaEventos.saude.errosEntrada")}
          valor={resumo.erros_entrada.length}
          alerta={resumo.erros_entrada.length > 0}
        />
        <Indicador
          titulo={t("malhaEventos.saude.semDestino")}
          valor={semDestino}
          alerta={semDestino > 0}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {resumo.saude.map((d) => (
          <Card key={d.destino}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base">{d.destino}</CardTitle>
              <Badge variant={d.ativo ? "secondary" : "outline"}>
                {d.ativo ? t("malhaEventos.destino.ativo") : t("malhaEventos.destino.inativo")}
              </Badge>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <Numero rotulo={t("malhaEventos.saude.pendentes")} valor={d.pendentes} />
              <Numero
                rotulo={t("malhaEventos.saude.comErro")}
                valor={d.com_erro}
                alerta={d.com_erro > 0}
              />
              <Numero
                rotulo={t("malhaEventos.saude.mortos")}
                valor={d.mortos}
                alerta={d.mortos > 0}
              />
              <Numero
                rotulo={t("malhaEventos.saude.idadeMinutos")}
                valor={d.idade_minutos}
                alerta={d.idade_minutos > 60}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Indicador({
  titulo,
  valor,
  alerta = false,
}: {
  titulo: string;
  valor: number;
  alerta?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{titulo}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className={`text-2xl font-bold ${alerta ? "text-destructive" : ""}`}>{valor}</p>
      </CardContent>
    </Card>
  );
}

function Numero({
  rotulo,
  valor,
  alerta = false,
}: {
  rotulo: string;
  valor: number;
  alerta?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{rotulo}</p>
      <p className={`font-semibold ${alerta ? "text-destructive" : ""}`}>{valor}</p>
    </div>
  );
}
