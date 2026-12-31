import { useCallback, useId } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { useEnderecoPorCep, type EnderecoDoCep } from "@/hooks/useEnderecoPorCep";
import { maskCEP } from "@/lib/masks";

interface ComEndereco {
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
}

interface CampoCepProps<T extends ComEndereco> {
  id?: string;
  rotulo: string;
  form: T;
  setForm: (atualizar: (anterior: T) => T) => void;
}

/** CEP com máscara. Completo, preenche cidade e UF, e a rua quando ela ainda está vazia. */
export function CampoCep<T extends ComEndereco>({ id, rotulo, form, setForm }: CampoCepProps<T>) {
  const { t } = useTranslation();
  const idAviso = useId();
  const preencher = useCallback(
    (achado: EnderecoDoCep) =>
      setForm((anterior) => ({
        ...anterior,
        endereco: anterior.endereco.trim() ? anterior.endereco : achado.endereco,
        cidade: achado.cidade,
        estado: achado.estado,
      })),
    [setForm]
  );
  const { situacao, consultar } = useEnderecoPorCep(preencher);

  return (
    <div className="space-y-1">
      <Input
        id={id}
        placeholder={rotulo}
        aria-label={rotulo}
        aria-describedby={idAviso}
        inputMode="numeric"
        value={form.cep}
        onChange={(e) => {
          const cep = maskCEP(e.target.value);
          setForm((anterior) => ({ ...anterior, cep }));
          void consultar(cep);
        }}
      />
      <p id={idAviso} role="status" className="text-xs text-muted-foreground">
        {situacao === "buscando" && t("cep.buscando")}
        {situacao === "naoEncontrado" && t("cep.naoEncontrado")}
      </p>
    </div>
  );
}
