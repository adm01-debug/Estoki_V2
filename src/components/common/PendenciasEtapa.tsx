import { useTranslation } from "react-i18next";
import { AlertTriangle, Circle } from "lucide-react";

export interface Pendencia {
  id: string;
  /** Texto ja traduzido pela tela que montou a lista. */
  rotulo: string;
  /** Seletor CSS do campo/bloco a focar; sem ele o item fica sem link. */
  seletor?: string;
}

const FOCAVEIS = "input, select, textarea, button, [tabindex]:not([tabindex='-1'])";

function levarAoCampo(seletor: string) {
  const alvo = document.querySelector<HTMLElement>(seletor);
  if (!alvo) return;
  alvo.scrollIntoView({ behavior: "smooth", block: "center" });
  const focavel = alvo.matches(FOCAVEIS) ? alvo : alvo.querySelector<HTMLElement>(FOCAVEIS);
  focavel?.focus({ preventScroll: true });
}

/**
 * Lista o que falta para avancar, item por item, em vez do aviso generico
 * "Complete todos os requisitos da <etapa>". Cada linha com `seletor` e um botao que rola ate o
 * campo e o foca — sem isso o operador tinha de procurar a pendencia num formulario longo.
 */
export function PendenciasEtapa({ pendencias }: { pendencias: Pendencia[] }) {
  const { t } = useTranslation();
  if (pendencias.length === 0) return null;

  return (
    <div className="rounded-xl border border-warning/30 bg-warning/5 p-4">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-warning">
        <AlertTriangle aria-hidden="true" className="h-4 w-4" />
        {t("fluxo.pendencias.titulo", { count: pendencias.length })}
      </p>
      <ul className="space-y-1">
        {pendencias.map((pendencia) => (
          <li key={pendencia.id} className="flex items-center gap-2 text-sm">
            <Circle aria-hidden="true" className="h-3 w-3 shrink-0 text-muted-foreground" />
            {pendencia.seletor ? (
              <button
                type="button"
                className="text-left underline decoration-dotted underline-offset-2 hover:text-primary"
                onClick={() => levarAoCampo(pendencia.seletor as string)}
              >
                {pendencia.rotulo}
              </button>
            ) : (
              <span>{pendencia.rotulo}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
