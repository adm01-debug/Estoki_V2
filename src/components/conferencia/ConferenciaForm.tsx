import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VolumeContagem } from "@/features/quality/components/VolumeContagem";
import { VolumeData, TipoEmbalagem } from "./types";
import { Button } from "@/components/ui/button";
import { Scale } from "lucide-react";

interface ConferenciaFormProps {
  volumes: VolumeData[];
  quantidadeConferida: number;
  setQuantidadeConferida: (val: number) => void;
  pesoConferido: number;
  setPesoConferido: (val: number) => void;
  tipoEmbalagem: TipoEmbalagem;
  setTipoEmbalagem: (val: TipoEmbalagem) => void;
  observacoes: string;
  setObservacoes: (val: string) => void;
  quantidadeEsperada: number;
  onNumeroVolumesChange: (total: number) => void;
  handleVolumeChange: (id: number, qtd: number) => void;
  handleVolumeConfirm: (id: number) => void;
  handleVolumeIntegrityChange?: (id: number, integridade: "ok" | "avaiado" | "critico") => void;
  handleVolumeHandoff?: (id: number) => void;
  balancaConectada: boolean;
  leituraBalanca: { peso: number } | null;
}

export function ConferenciaForm({
  volumes,
  quantidadeConferida,
  setQuantidadeConferida,
  pesoConferido,
  setPesoConferido,
  tipoEmbalagem,
  setTipoEmbalagem,
  observacoes,
  setObservacoes,
  quantidadeEsperada,
  onNumeroVolumesChange,
  handleVolumeChange,
  handleVolumeConfirm,
  handleVolumeIntegrityChange,
  handleVolumeHandoff,
  balancaConectada,
  leituraBalanca,
}: ConferenciaFormProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="volume-count">Volumes recebidos</Label>
        <Input
          id="volume-count"
          type="number"
          min={1}
          max={200}
          value={volumes.length}
          onChange={(e) => onNumeroVolumesChange(Number(e.target.value))}
          className="mt-1 max-w-32"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          Informe quantos volumes chegaram fisicamente — nada é estimado pelo sistema.
        </p>
      </div>

      <div>
        <Label htmlFor="quantidade">Quantidade Conferida</Label>
        <VolumeContagem
          volumes={volumes}
          onVolumeChange={handleVolumeChange}
          onVolumeConfirm={handleVolumeConfirm}
          onVolumeIntegrityChange={handleVolumeIntegrityChange}
          onVolumeHandoff={handleVolumeHandoff}
          totalEsperado={quantidadeEsperada}
          className="mb-4"
        />
        <Input
          id="quantidade"
          type="number"
          value={quantidadeConferida}
          onChange={(e) => setQuantidadeConferida(Number(e.target.value))}
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="peso">Peso Conferido (kg)</Label>
        <div className="mt-1 flex gap-2">
          <Input
            id="peso"
            type="number"
            step="0.001"
            value={pesoConferido}
            onChange={(e) => setPesoConferido(Number(e.target.value))}
          />
          {balancaConectada && leituraBalanca && (
            <Button variant="outline" onClick={() => setPesoConferido(leituraBalanca.peso)}>
              <Scale className="mr-2 h-4 w-4" />
              Capturar
            </Button>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="tipo-de-embalagem">Tipo de Embalagem</Label>
        <Select value={tipoEmbalagem} onValueChange={(v) => setTipoEmbalagem(v as TipoEmbalagem)}>
          <SelectTrigger id="tipo-de-embalagem" className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="original">Original do Fabricante</SelectItem>
            <SelectItem value="plastica">Caixa Plástica</SelectItem>
            <SelectItem value="generica">Embalagem Genérica</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="observacoes">Observações</Label>
        <Textarea
          id="observacoes"
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
          placeholder="Observações sobre o recebimento..."
          className="mt-1"
          rows={3}
        />
      </div>
    </div>
  );
}
