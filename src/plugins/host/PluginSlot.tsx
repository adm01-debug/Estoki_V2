import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePluginContext } from "./pluginContext";
import { usePluginContribuicoes } from "./permissaoDeRota";

/** O grid do dashboard tem 2 colunas; widget de 3+ ocupa a linha inteira. */
const COLSPAN: Record<number, string> = {
  1: "lg:col-span-1",
  2: "lg:col-span-2",
  3: "lg:col-span-2",
  4: "lg:col-span-2",
};

/**
 * Area do dashboard que recebe os widgets dos plugins ativos. Sem plugin
 * ativo nao renderiza nada — o dashboard continua identico ao de hoje.
 */
export function PluginSlot() {
  const ctx = usePluginContext();
  const contribuicoes = usePluginContribuicoes();
  const widgets = contribuicoes.flatMap((c) =>
    c.widgets.map((widget) => ({ widget, pluginId: c.pluginId }))
  );
  if (widgets.length === 0) return null;

  return (
    <>
      {widgets.map(({ widget, pluginId }) => {
        const Componente = widget.component;
        return (
          <Card key={`${pluginId}:${widget.id}`} className={COLSPAN[widget.colSpan ?? 1]}>
            <CardHeader>
              <CardTitle className="text-base">{widget.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <Componente ctx={ctx} />
            </CardContent>
          </Card>
        );
      })}
    </>
  );
}
