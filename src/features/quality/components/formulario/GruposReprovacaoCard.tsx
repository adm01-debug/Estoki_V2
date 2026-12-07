import { useTranslation } from "react-i18next";
import { Plus, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DESTINOS_REPROVACAO,
  MAX_GRUPOS_REPROVACAO,
  MOTIVOS_REPROVACAO,
  type GrupoReprovacao,
} from "../../services/triagemConclusao";

const SEM_FOTO = "__sem_foto__";

interface GruposReprovacaoCardProps {
  grupos: GrupoReprovacao[];
  onChange: (grupos: GrupoReprovacao[]) => void;
  /** URLs das fotos ja enviadas nesta triagem (a foto do grupo e escolhida entre elas). */
  fotos: string[];
}

/** RB-100: ate 4 grupos de reprovacao, cada um com quantidade, motivo, foto e destino. */
export function GruposReprovacaoCard({ grupos, onChange, fotos }: GruposReprovacaoCardProps) {
  const { t } = useTranslation();

  const alterar = (indice: number, parcial: Partial<GrupoReprovacao>) =>
    onChange(grupos.map((g, i) => (i === indice ? { ...g, ...parcial } : g)));

  const adicionar = () =>
    onChange([...grupos, { quantidade: 1, motivo: "outro", destino: "troca" }]);

  return (
    <Card className="border-destructive/20 shadow-md">
      <CardHeader className="border-b border-destructive/10 bg-destructive/5">
        <CardTitle className="flex items-center gap-2 text-lg">
          <XCircle className="h-5 w-5 text-destructive" />
          {t("triagemConclusao.grupos.titulo")}
        </CardTitle>
        <CardDescription>
          {t("triagemConclusao.grupos.descricao", { max: MAX_GRUPOS_REPROVACAO })}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        {grupos.length === 0 && (
          <p className="text-sm text-muted-foreground">{t("triagemConclusao.grupos.vazio")}</p>
        )}
        {grupos.map((grupo, indice) => (
          <div
            key={indice}
            className="grid grid-cols-1 gap-2 rounded-xl border border-border/40 p-3 md:grid-cols-[6rem_1fr_1fr_1fr_auto]"
          >
            <Input
              type="number"
              min={1}
              aria-label={`${t("triagemConclusao.grupos.grupo", { grupo: indice + 1 })} · ${t("triagemConclusao.grupos.quantidade")}`}
              value={grupo.quantidade}
              onChange={(e) => alterar(indice, { quantidade: Number(e.target.value) })}
            />
            <Select
              value={grupo.motivo}
              onValueChange={(v) => alterar(indice, { motivo: v as GrupoReprovacao["motivo"] })}
            >
              <SelectTrigger aria-label={t("triagemConclusao.grupos.motivo")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MOTIVOS_REPROVACAO.map((motivo) => (
                  <SelectItem key={motivo} value={motivo}>
                    {t(`triagemConclusao.motivos.${motivo}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={grupo.destino}
              onValueChange={(v) => alterar(indice, { destino: v as GrupoReprovacao["destino"] })}
            >
              <SelectTrigger aria-label={t("triagemConclusao.grupos.destino")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DESTINOS_REPROVACAO.map((destino) => (
                  <SelectItem key={destino} value={destino}>
                    {t(`triagemConclusao.destinos.${destino}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={grupo.foto_url || SEM_FOTO}
              onValueChange={(v) => alterar(indice, { foto_url: v === SEM_FOTO ? undefined : v })}
            >
              <SelectTrigger aria-label={t("triagemConclusao.grupos.foto")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SEM_FOTO}>{t("triagemConclusao.grupos.semFoto")}</SelectItem>
                {fotos.map((url, i) => (
                  <SelectItem key={url} value={url}>
                    {t("triagemConclusao.grupos.foto")} {i + 1}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("triagemConclusao.grupos.remover", { grupo: indice + 1 })}
              onClick={() => onChange(grupos.filter((_, i) => i !== indice))}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          className="w-full"
          onClick={adicionar}
          disabled={grupos.length >= MAX_GRUPOS_REPROVACAO}
        >
          <Plus className="mr-2 h-4 w-4" />
          {t("triagemConclusao.grupos.adicionar")}
        </Button>
      </CardContent>
    </Card>
  );
}
