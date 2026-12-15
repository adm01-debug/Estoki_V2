import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame, TrendingUp, Info } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { PosicaoEstoque } from "../types";

interface ZonaPressao {
  nome: string;
  ocupacao: number;
  total: number;
  ocupadas: number;
}

/** Grupos fisicos de uma posicao, do mais especifico para o mais generico. */
function zonaDaPosicao(p: PosicaoEstoque): string {
  return p.zona?.trim() || p.secao?.trim() || (p.tipo === "box" ? "Boxes" : "Porta-paletes");
}

function zonaDePressao(posicoes: PosicaoEstoque[]): ZonaPressao[] {
  const grupos = new Map<string, { total: number; ocupadas: number }>();
  for (const posicao of posicoes) {
    const nome = zonaDaPosicao(posicao);
    const atual = grupos.get(nome) ?? { total: 0, ocupadas: 0 };
    atual.total += 1;
    if (posicao.status === "ocupado" || posicao.status === "reservado") atual.ocupadas += 1;
    grupos.set(nome, atual);
  }
  return [...grupos.entries()]
    .map(([nome, { total, ocupadas }]) => ({
      nome,
      total,
      ocupadas,
      ocupacao: total > 0 ? Math.round((ocupadas / total) * 100) : 0,
    }))
    .sort((a, b) => b.ocupacao - a.ocupacao || b.total - a.total)
    .slice(0, 6);
}

/**
 * Ocupacao real das zonas fisicas, calculada das `posicoes` carregadas pela pagina.
 * Antes eram quatro porcentagens fixas no codigo (92/45/78/30) com o mesmo texto de
 * sugestao sempre, entao o painel nunca refletia o armazem.
 */
export function MapaCalorOcupacao({ posicoes = [] }: { posicoes?: PosicaoEstoque[] }) {
  const zonas = useMemo(() => zonaDePressao(posicoes), [posicoes]);

  const critica = zonas.find((z) => z.ocupacao > 85);
  const maisLivre = [...zonas].reverse().find((z) => z.ocupacao < 60);

  return (
    <Card className="overflow-hidden border-none bg-linear-to-br from-card to-card/50 shadow-xl">
      <CardHeader className="border-b border-border/10 pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-bold">
            <Flame className="h-4 w-4 text-warning" />
            Zonas de Pressão (Calor)
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-success" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-4">
        {zonas.map((zona) => (
          <div key={zona.nome} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">
                {zona.nome} · {zona.ocupadas}/{zona.total}
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={
                    zona.ocupacao > 85 ? "font-bold text-destructive" : "text-muted-foreground"
                  }
                >
                  {zona.ocupacao}%
                </span>
                {zona.ocupacao > 85 && (
                  <Badge variant="destructive" className="h-4 animate-pulse px-1 text-[9px]">
                    OVERLOAD
                  </Badge>
                )}
              </div>
            </div>
            <Progress
              value={zona.ocupacao}
              className="h-1.5"
              style={{
                background: zona.ocupacao > 85 ? "rgba(239, 68, 68, 0.2)" : undefined,
              }}
            />
          </div>
        ))}

        {critica && maisLivre && (
          <div className="flex items-start gap-2 rounded-lg border border-primary/10 bg-primary/5 p-2 pt-2">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              <span className="font-bold text-primary">Sugestão:</span> {critica.nome} está em{" "}
              {critica.ocupacao}% ({critica.ocupadas}/{critica.total}) — redirecionar novas entradas
              para {maisLivre.nome}, com {maisLivre.ocupacao}%.
            </p>
          </div>
        )}

        {zonas.length === 0 && (
          <p className="text-[10px] leading-relaxed text-muted-foreground">
            Sem posições cadastradas para medir a ocupação por zona.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
