import { useTranslation } from "react-i18next";
import type { AtalhoNavegacao, CategoriaAtalho, ModifierKey } from "@/hooks/useNavigationShortcuts";

/**
 * Lista do painel de atalhos, agrupada por categoria.
 * U-044: a secao "Gestos" entra aqui — gesto nao tem tecla, so descricao.
 */

const ORDEM_CATEGORIAS: readonly CategoriaAtalho[] = ["navegacao", "acoes", "ajuda", "gestos"];

const ROTULO_MODIFICADOR: Record<ModifierKey, string> = {
  ctrl: "Ctrl",
  meta: "Cmd",
  shift: "Shift",
  alt: "Alt",
};

const CLASSE_KBD =
  "flex h-6 min-w-[24px] items-center justify-center rounded border border-border/50 bg-muted px-1.5 font-mono text-[10px] font-black uppercase shadow-xs";

function Teclas({ atalho }: { atalho: AtalhoNavegacao }) {
  return (
    <div className="flex gap-1.5">
      {atalho.modifiers.map((modificador) => (
        <kbd key={modificador} className={CLASSE_KBD}>
          {ROTULO_MODIFICADOR[modificador]}
        </kbd>
      ))}
      <kbd className="flex h-6 min-w-[24px] items-center justify-center rounded border border-primary/20 bg-primary/5 px-1.5 font-mono text-[11px] font-black text-primary uppercase shadow-xs">
        {atalho.teclaVisivel ?? atalho.key}
      </kbd>
    </div>
  );
}

export function ShortcutsHUDList({ atalhos }: { atalhos: readonly AtalhoNavegacao[] }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      {ORDEM_CATEGORIAS.map((categoria) => {
        const itens = atalhos.filter((atalho) => atalho.categoria === categoria);
        if (itens.length === 0) return null;

        return (
          <section key={categoria} aria-labelledby={`atalhos-${categoria}`}>
            <h3
              id={`atalhos-${categoria}`}
              className="mb-1 px-3 text-[10px] font-bold tracking-widest text-muted-foreground uppercase"
            >
              {t(`acessibilidade.categorias.${categoria}`)}
            </h3>
            <ul className="grid grid-cols-1 gap-1">
              {itens.map((atalho) => (
                <li
                  key={`${categoria}-${atalho.key}`}
                  className="group flex items-center justify-between rounded-2xl p-3 transition-colors hover:bg-muted/50"
                >
                  <span className="text-sm font-medium text-foreground/80 transition-colors group-hover:text-foreground">
                    {t(atalho.descricaoKey)}
                  </span>
                  {categoria !== "gestos" && <Teclas atalho={atalho} />}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
