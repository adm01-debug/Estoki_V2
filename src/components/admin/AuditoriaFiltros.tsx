import { useTranslation } from "react-i18next";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ACOES_AUDITORIA, ENTIDADES_AUDITORIA } from "@/lib/auditoriaFiltros";

const TODAS = "todas";

interface CampoProps {
  rotulo: string;
  todas: string;
  grupo: "acoes" | "entidades";
  opcoes: readonly string[];
  valor?: string;
  onChange: (valor: string | undefined) => void;
}

function Campo({ rotulo, todas, grupo, opcoes, valor, onChange }: CampoProps) {
  const { t } = useTranslation();
  return (
    <Select value={valor ?? TODAS} onValueChange={(v) => onChange(v === TODAS ? undefined : v)}>
      <SelectTrigger aria-label={rotulo} className="w-full md:w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={TODAS}>{todas}</SelectItem>
        {opcoes.map((opcao) => (
          <SelectItem key={opcao} value={opcao}>
            {t(`auditoriaFiltros.${grupo}.${opcao}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface AuditoriaFiltrosProps {
  acao?: string;
  entidade?: string;
  onAcao: (valor: string | undefined) => void;
  onEntidade: (valor: string | undefined) => void;
}

/** Tipo de ação e de entidade: filtram no servidor, na lista e na exportação. */
export function AuditoriaFiltros({ acao, entidade, onAcao, onEntidade }: AuditoriaFiltrosProps) {
  const { t } = useTranslation();
  return (
    <>
      <Campo
        rotulo={t("auditoriaFiltros.acao")}
        todas={t("auditoriaFiltros.todasAcoes")}
        grupo="acoes"
        opcoes={ACOES_AUDITORIA}
        valor={acao}
        onChange={onAcao}
      />
      <Campo
        rotulo={t("auditoriaFiltros.entidade")}
        todas={t("auditoriaFiltros.todasEntidades")}
        grupo="entidades"
        opcoes={ENTIDADES_AUDITORIA}
        valor={entidade}
        onChange={onEntidade}
      />
    </>
  );
}
