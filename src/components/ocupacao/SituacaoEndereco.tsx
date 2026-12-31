import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { formatDateTime } from "@/utils/date";
import { cn } from "@/lib/utils";
import { corDaOcupacao, ocupacaoPorPeso, type PesoGuardado } from "@/lib/ocupacaoEndereco";

interface SituacaoEnderecoProps {
  posicaoId: string;
  capacidadeKg?: number | null;
  itens: PesoGuardado[];
}

async function buscarUltimaContagem(posicaoId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("inventario_contagens")
    .select("data_contagem")
    .eq("posicao_id", posicaoId)
    .not("data_contagem", "is", null)
    .order("data_contagem", { ascending: false })
    .limit(1);
  if (error) throw error;
  return data?.[0]?.data_contagem ?? null;
}

/** Quanto do endereço está ocupado, em peso, e quando ele foi contado pela última vez. */
export function SituacaoEndereco({ posicaoId, capacidadeKg, itens }: SituacaoEnderecoProps) {
  const { t } = useTranslation();
  const { hasRole } = useAuth();
  // O banco só mostra contagens a supervisor e admin: para os demais viria vazio, e a tela diria
  // "nunca contado" de um endereço que já foi.
  const podeVerContagem = hasRole("supervisor");
  const contagem = useQuery({
    queryKey: ["ultima-contagem", posicaoId],
    queryFn: () => buscarUltimaContagem(posicaoId),
    enabled: podeVerContagem,
  });
  const ocupacao = ocupacaoPorPeso(itens, capacidadeKg);

  return (
    <div className="space-y-3 text-sm">
      {ocupacao && (
        <div className="space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t("endereco.ocupacao")}</span>
            <span className="font-medium">
              {t("endereco.ocupacaoValor", { ...ocupacao, capacidade: capacidadeKg })}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full", corDaOcupacao(ocupacao.percentual))}
              style={{ width: `${Math.min(100, ocupacao.percentual)}%` }}
            />
          </div>
          {ocupacao.semPeso > 0 && (
            <p className="text-xs text-muted-foreground">
              {t("endereco.semPeso", { itens: ocupacao.semPeso })}
            </p>
          )}
        </div>
      )}
      {podeVerContagem && (
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t("endereco.ultimaContagem")}</span>
          <span className="font-medium">
            {contagem.isLoading && "…"}
            {contagem.isError && t("endereco.contagemIndisponivel")}
            {contagem.isSuccess &&
              (contagem.data ? formatDateTime(contagem.data) : t("endereco.nuncaContado"))}
          </span>
        </div>
      )}
    </div>
  );
}
