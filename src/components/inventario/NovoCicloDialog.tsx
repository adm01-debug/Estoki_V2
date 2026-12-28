import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { TipoCiclo } from "@/hooks/useInventarioCiclico";
import { Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { dataAgendadaLocal } from "./dataAgendada";
import { ptBR } from "date-fns/locale";

const tipoLabels: Record<TipoCiclo, string> = {
  completo: "Completo",
  amostragem: "Amostragem",
  curva_a: "Curva A",
  curva_b: "Curva B",
  curva_c: "Curva C",
  posicao: "Por Posição",
  zona: "Por Zona",
};

/** O Select não aceita valor vazio. */
const TODAS = "todas";

/** Zonas e porta-paletes que existem: digitada à mão, a zona podia não bater com endereço nenhum. */
async function buscarEnderecos() {
  const { linhas } = await buscarPaginado<{ zona: string | null; porta_palete: string | null }>(
    (de, ate) =>
      supabase
        .from("posicoes_estoque")
        .select("zona, porta_palete")
        .neq("status", "bloqueado")
        .order("id")
        .range(de, ate)
  );
  const zonas = new Map<string, Set<string>>();
  for (const { zona, porta_palete } of linhas) {
    if (!zona) continue;
    const pps = zonas.get(zona) ?? new Set<string>();
    if (porta_palete) pps.add(porta_palete);
    zonas.set(zona, pps);
  }
  return [...zonas]
    .map(([zona, pps]) => ({ zona, portaPaletes: [...pps].sort() }))
    .sort((a, b) => a.zona.localeCompare(b.zona));
}

interface NovoCicloDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  criarCiclo: (data: {
    nome: string;
    descricao?: string;
    tipo: TipoCiclo;
    zona_alvo?: string;
    porta_palete_alvo?: string;
    data_agendada: string;
  }) => Promise<unknown>;
}

export function NovoCicloDialog({ open, onOpenChange, criarCiclo }: NovoCicloDialogProps) {
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);
  const { data: enderecos = [] } = useQuery({
    queryKey: ["inventario-enderecos"],
    queryFn: buscarEnderecos,
    enabled: open,
  });
  const [newCiclo, setNewCiclo] = useState({
    nome: "",
    descricao: "",
    tipo: "completo" as TipoCiclo,
    zona_alvo: "",
    porta_palete_alvo: "",
    data_agendada: new Date(),
  });

  const portaPaletes = enderecos.find((e) => e.zona === newCiclo.zona_alvo)?.portaPaletes ?? [];

  const handleCriarCiclo = async () => {
    if (!newCiclo.nome) {
      toast({ title: "Erro", description: "Nome é obrigatório", variant: "destructive" });
      return;
    }
    // Sem o alvo, "por zona" e "por posição" contariam o armazém inteiro.
    const falta =
      newCiclo.tipo === "zona" && !newCiclo.zona_alvo
        ? "inventarioCiclico.novo.faltaZona"
        : newCiclo.tipo === "posicao" && !newCiclo.porta_palete_alvo
          ? "inventarioCiclico.novo.faltaPortaPalete"
          : null;
    if (falta) {
      toast({ title: t(falta), variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const ciclo = await criarCiclo({
      nome: newCiclo.nome,
      descricao: newCiclo.descricao || undefined,
      tipo: newCiclo.tipo,
      zona_alvo: newCiclo.zona_alvo || undefined,
      porta_palete_alvo: newCiclo.porta_palete_alvo || undefined,
      // F281: `toISOString()` converte para UTC e, no fim do dia em Brasilia (UTC-3), a data
      // gravada caia no dia seguinte. Meia-noite LOCAL preserva o dia escolhido no calendario.
      data_agendada: dataAgendadaLocal(newCiclo.data_agendada),
    });
    setSubmitting(false);
    if (ciclo) {
      onOpenChange(false);
      setNewCiclo({
        nome: "",
        descricao: "",
        tipo: "completo",
        zona_alvo: "",
        porta_palete_alvo: "",
        data_agendada: new Date(),
      });
      toast({ title: "Sucesso", description: "Ciclo de inventário criado" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo Ciclo de Inventário</DialogTitle>
          <DialogDescription>Crie um novo ciclo de contagem</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (submitting) return;
            handleCriarCiclo();
          }}
        >
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nome-do-ciclo">Nome do Ciclo *</Label>
              <Input
                id="nome-do-ciclo"
                placeholder="Ex: Inventário Zona A - Semana 51"
                value={newCiclo.nome}
                onChange={(e) => setNewCiclo({ ...newCiclo, nome: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea
                id="descricao"
                placeholder="Descrição opcional"
                value={newCiclo.descricao}
                onChange={(e) => setNewCiclo({ ...newCiclo, descricao: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo</Label>
                <Select
                  value={newCiclo.tipo}
                  onValueChange={(v) => setNewCiclo({ ...newCiclo, tipo: v as TipoCiclo })}
                >
                  <SelectTrigger id="tipo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(tipoLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="zona-alvo">Zona Alvo</Label>
                <Select
                  value={newCiclo.zona_alvo || TODAS}
                  onValueChange={(v) =>
                    setNewCiclo({
                      ...newCiclo,
                      zona_alvo: v === TODAS ? "" : v,
                      porta_palete_alvo: "",
                    })
                  }
                >
                  <SelectTrigger id="zona-alvo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TODAS}>{t("inventarioCiclico.novo.todasZonas")}</SelectItem>
                    {enderecos.map(({ zona }) => (
                      <SelectItem key={zona} value={zona}>
                        {zona}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {portaPaletes.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="porta-palete-alvo">{t("inventarioCiclico.novo.portaPalete")}</Label>
                <Select
                  value={newCiclo.porta_palete_alvo || TODAS}
                  onValueChange={(v) =>
                    setNewCiclo({ ...newCiclo, porta_palete_alvo: v === TODAS ? "" : v })
                  }
                >
                  <SelectTrigger id="porta-palete-alvo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TODAS}>
                      {t("inventarioCiclico.novo.todosPortaPaletes")}
                    </SelectItem>
                    {portaPaletes.map((pp) => (
                      <SelectItem key={pp} value={pp}>
                        {pp}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2">
              <Label>Data Agendada</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start"
                    aria-label={`Data Agendada: ${format(newCiclo.data_agendada, "dd/MM/yyyy", { locale: ptBR })}`}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                    {format(newCiclo.data_agendada, "dd/MM/yyyy", { locale: ptBR })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={newCiclo.data_agendada}
                    onSelect={(date) => date && setNewCiclo({ ...newCiclo, data_agendada: date })}
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Criar Ciclo
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
