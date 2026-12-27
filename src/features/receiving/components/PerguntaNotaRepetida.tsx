import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type { LoteDaNota } from "../utils/lotesDaNota";

interface Props {
  titulo: string;
  lotes: LoteDaNota[];
  enviando: boolean;
  pergunta: string;
  mesma: string;
  outra: string;
  onMesma: () => void;
  onOutra: () => void;
}

/** "Esta nota já tem lote": pergunta antes de criar outro, sem bloquear quem recebe outra parte. */
export function PerguntaNotaRepetida({
  titulo,
  lotes,
  enviando,
  pergunta,
  mesma,
  outra,
  onMesma,
  onOutra,
}: Props) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="space-y-3 rounded-lg border border-warning/40 bg-warning/10 p-3">
      <p className="text-sm font-medium">{titulo}</p>
      <ul className="max-h-40 space-y-1 overflow-y-auto text-sm">
        {lotes.map((l) => (
          <li key={l.numero_lote}>
            <strong>{l.numero_lote}</strong> · {l.produto} ·{" "}
            {t("chegada.pecas", { quantidade: l.quantidade })} · {l.fornecedor || "—"}
            {l.sem_nota && ` · ${t("chegada.chegouSemNota")}`}
          </li>
        ))}
      </ul>
      <p className="text-sm">{pergunta}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" disabled={enviando} onClick={onMesma}>
          {mesma}
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={enviando} onClick={onOutra}>
          {outra}
        </Button>
      </div>
    </div>
  );
}
