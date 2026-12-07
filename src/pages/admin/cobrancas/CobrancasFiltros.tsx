import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  METODOS_PAGAMENTO,
  ORIGENS_PAGAMENTO,
  STATUS_PAGAMENTO,
} from "@/services/pagamentosService";

export const TODOS = "todos";

export interface EstadoFiltrosCobrancas {
  busca: string;
  status: string;
  metodo: string;
  origem: string;
}

interface Props {
  valor: EstadoFiltrosCobrancas;
  onChange: (proximo: EstadoFiltrosCobrancas) => void;
}

interface SeletorProps {
  rotulo: string;
  valor: string;
  opcoes: readonly string[];
  prefixoI18n: string;
  onChange: (valor: string) => void;
}

function Seletor({ rotulo, valor, opcoes, prefixoI18n, onChange }: SeletorProps) {
  const { t } = useTranslation();
  return (
    <Select value={valor} onValueChange={onChange}>
      <SelectTrigger aria-label={rotulo} className="w-full md:w-44">
        <SelectValue placeholder={rotulo} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={TODOS}>{`${rotulo}: ${t("cobrancas.todos")}`}</SelectItem>
        {opcoes.map((opcao) => (
          <SelectItem key={opcao} value={opcao}>
            {t(`${prefixoI18n}.${opcao}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function CobrancasFiltros({ valor, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-3 md:flex-row">
      <div className="relative flex-1">
        <Search
          className="absolute top-3 left-3 h-4 w-4 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          aria-label={t("cobrancas.busca")}
          placeholder={t("cobrancas.busca")}
          className="pl-9"
          value={valor.busca}
          onChange={(e) => onChange({ ...valor, busca: e.target.value })}
        />
      </div>
      <Seletor
        rotulo={t("cobrancas.filtros.status")}
        valor={valor.status}
        opcoes={STATUS_PAGAMENTO}
        prefixoI18n="cobrancas.status"
        onChange={(status) => onChange({ ...valor, status })}
      />
      <Seletor
        rotulo={t("cobrancas.filtros.metodo")}
        valor={valor.metodo}
        opcoes={METODOS_PAGAMENTO}
        prefixoI18n="cobrancas.metodo"
        onChange={(metodo) => onChange({ ...valor, metodo })}
      />
      <Seletor
        rotulo={t("cobrancas.filtros.origem")}
        valor={valor.origem}
        opcoes={ORIGENS_PAGAMENTO}
        prefixoI18n="cobrancas.origem"
        onChange={(origem) => onChange({ ...valor, origem })}
      />
    </div>
  );
}
