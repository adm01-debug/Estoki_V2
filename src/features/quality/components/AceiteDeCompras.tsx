import { useTranslation } from "react-i18next";
import { HandCoins } from "lucide-react";

interface Props {
  triagem: { aceite_de_compras?: string | null; data_fim?: string | null };
}

/** Triagem que o sistema abriu porque Compras aceitou as peças reprovadas. Quem tria ainda decide. */
export function AceiteDeCompras({ triagem }: Props) {
  const { t } = useTranslation();
  if (!triagem.aceite_de_compras || triagem.data_fim) return null;
  return (
    <p
      role="note"
      className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm"
    >
      <HandCoins aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      {t(`triagemConclusao.aceite.${triagem.aceite_de_compras}`)}
    </p>
  );
}
