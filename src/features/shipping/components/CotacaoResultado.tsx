import { useTranslation } from "react-i18next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { ResultadoCotacao } from "../services/cotacaoFreteService";

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function CotacaoResultado({ resultado }: { resultado: ResultadoCotacao }) {
  const { t } = useTranslation();

  // Sem credenciais dos Correios a edge devolve valores aleatorios: nao mostrar como preco.
  if (resultado.mode === "simulated") {
    return (
      <Alert variant="destructive" data-testid="cotacao-simulada">
        <AlertTitle>{t("fluxo.cotacaoFrete.simuladoTitulo")}</AlertTitle>
        <AlertDescription>{t("fluxo.cotacaoFrete.simuladoDescricao")}</AlertDescription>
      </Alert>
    );
  }
  if (resultado.quotes.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("fluxo.cotacaoFrete.semServico")}</p>;
  }
  return (
    <div className="overflow-hidden rounded-md border" data-testid="cotacao-resultado">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left">
          <tr>
            <th scope="col" className="p-2">
              {t("fluxo.cotacaoFrete.colServico")}
            </th>
            <th scope="col" className="p-2 text-right">
              {t("fluxo.cotacaoFrete.colPreco")}
            </th>
            <th scope="col" className="p-2 text-right">
              {t("fluxo.cotacaoFrete.colPrazo")}
            </th>
          </tr>
        </thead>
        <tbody>
          {resultado.quotes.map((q) => (
            <tr key={q.code} className="border-t">
              <td className="p-2">{q.service}</td>
              <td className="p-2 text-right font-medium">{BRL.format(q.price)}</td>
              <td className="p-2 text-right">
                {t("fluxo.cotacaoFrete.prazoDias", { count: q.delivery_days })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
