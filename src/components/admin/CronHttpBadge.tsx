import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

export interface CronHttp {
  ultimo_status: number;
  ultimo_em: string;
  ultimo_erro: string | null;
  falhas: number;
  execucoes: number;
}

/** O último retorno HTTP da edge foi erro (status 0 = sem resposta/timeout). */
export function cronHttpFalhando(http: CronHttp | null | undefined): boolean {
  return !!http && (http.ultimo_status === 0 || http.ultimo_status >= 400);
}

interface CronHttpBadgeProps {
  http: CronHttp | null | undefined;
}

/**
 * Resultado da edge chamada pelo job. `status = succeeded` no pg_cron só diz que o POST
 * foi enfileirado; a resposta real (401/500…) vem do pg_net e cobre as últimas 6 h.
 */
export function CronHttpBadge({ http }: CronHttpBadgeProps) {
  const { t } = useTranslation();
  if (!http) {
    return <p className="mt-1 text-xs text-muted-foreground">{t("automacoes.http.semDado")}</p>;
  }

  const falhando = cronHttpFalhando(http);
  const recuperado = !falhando && http.falhas > 0;
  const rotulo =
    http.ultimo_status === 0
      ? t("automacoes.http.semResposta")
      : t("automacoes.http.codigo", { codigo: http.ultimo_status });

  return (
    <div className="mt-1 space-y-1">
      <Badge variant={falhando ? "destructive" : recuperado ? "outline" : "secondary"}>
        {rotulo}
      </Badge>
      {http.falhas > 0 && (
        <p className="text-xs text-muted-foreground">
          {recuperado
            ? t("automacoes.http.recuperado", { count: http.falhas, total: http.execucoes })
            : t("automacoes.http.falhas", { count: http.falhas, total: http.execucoes })}
        </p>
      )}
      {falhando && http.ultimo_erro && (
        <p className="max-w-xs truncate text-xs text-destructive" title={http.ultimo_erro}>
          {http.ultimo_erro}
        </p>
      )}
    </div>
  );
}
