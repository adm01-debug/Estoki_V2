import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { gerarCodigoOnda } from "@/lib/codigoOnda";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

export function NovoOndaDialog({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<{
    codigo: string;
    descricao: string;
    prioridade: "alta" | "baixa" | "media" | "urgente";
    zona_alvo: string;
    rota: string;
  }>({
    codigo: gerarCodigoOnda(),
    descricao: "",
    prioridade: "media",
    zona_alvo: "",
    rota: "",
  });

  const abrirComCodigoNovo = (aberto: boolean) => {
    setOpen(aberto);
    // O codigo e gerado no mount do componente; se o dialog ficar muito tempo
    // fechado dois usuarios poderiam receber o mesmo valor.
    if (aberto) setFormData((atual) => ({ ...atual, codigo: gerarCodigoOnda() }));
  };

  const codigoJaExiste = async (codigo: string) => {
    const { data, error } = await supabase
      .from("ondas_separacao")
      .select("id")
      .eq("codigo", codigo)
      .limit(1);
    if (error) throw error;
    return (data ?? []).length > 0;
  };

  const vincularTarefasDoEscopo = async (
    ondaId: string,
    escopo: { zona_alvo: string; rota: string }
  ) => {
    // eslint-disable-next-line local/update-delete-exige-select -- a cadeia termina em
    // `query.select("id")` abaixo; a regra só reconhece o select inline.
    let query = supabase
      .from("tarefas")
      .update({ onda_id: ondaId })
      .is("onda_id", null)
      .eq("tipo", "separacao")
      .eq("status", "pendente");
    const zona = escopo.zona_alvo.trim();
    const rota = escopo.rota.trim();
    if (zona) query = query.eq("zona", zona);
    if (rota) query = query.or(`rota.is.null,rota.eq.${rota}`);

    const { data, error } = await query.select("id");
    if (error) throw error;
    const total = data?.length ?? 0;

    if (total > 0) {
      const resultado = await supabase
        .from("ondas_separacao")
        .update({ total_tarefas: total })
        .eq("id", ondaId)
        .select("id");
      exigirLinhaAfetada(resultado, "gravar o total de tarefas da onda");
    }
    return total;
  };

  const handleSave = async () => {
    if (!formData.codigo.trim()) {
      toast.error(t("ondas.codigoObrigatorio"));
      return;
    }
    setSaving(true);
    try {
      let codigo = formData.codigo.trim();
      let criada: { id: string } | null = null;

      // F351: a onda nasce ja com as tarefas do escopo vinculadas. Antes ela era
      // criada vazia e nenhum codigo gravava tarefas.onda_id, entao o progresso
      // ficava 0/0 e a onda nunca saia de 'pendente'.
      //
      // E-162: `ondas_separacao.codigo` e unico por tenant. O SELECT acima nao basta,
      // porque outro operador pode inserir entre ele e o INSERT; nesse caso o banco
      // recusa com 23505 e aqui o codigo e regerado em vez de mostrar "Erro ao criar onda".
      for (let tentativa = 0; tentativa < 5; tentativa++) {
        if (await codigoJaExiste(codigo)) {
          codigo = gerarCodigoOnda();
          continue;
        }

        const { data, error } = await supabase
          .from("ondas_separacao")
          .insert([
            {
              ...formData,
              codigo,
              status: "pendente",
              data_criacao: new Date().toISOString(),
              total_tarefas: 0,
              tarefas_concluidas: 0,
            },
          ])
          .select("id")
          .single();

        if (!error) {
          criada = data;
          break;
        }
        if (error.code !== "23505") throw error;
        codigo = gerarCodigoOnda();
      }

      if (!criada) throw new Error("Nenhum código de onda livre nas 5 tentativas");

      let vinculadas = 0;
      if (criada.id) {
        try {
          vinculadas = await vincularTarefasDoEscopo(criada.id, formData);
        } catch (erroVinculo) {
          // A onda ja existe: falhar o vinculo aqui nao deve desfazer a criacao,
          // mas o usuario precisa saber que ela esta vazia.
          toast.warning("Onda criada, mas não foi possível vincular as tarefas pendentes.");
        }
      }

      toast.success(
        vinculadas > 0
          ? `Onda de separação criada com ${vinculadas} tarefa(s)!`
          : "Onda de separação criada sem tarefas pendentes no escopo"
      );
      setOpen(false);
      onSuccess();
    } catch (err) {
      toast.error("Erro ao criar onda");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={abrirComCodigoNovo}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          <span>Nova Onda</span>
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Nova Onda de Separação</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (saving) return;
            handleSave();
          }}
        >
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="codigo">Código</Label>
                <Input
                  id="codigo"
                  value={formData.codigo}
                  onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prioridade">Prioridade</Label>
                <Select
                  value={formData.prioridade}
                  onValueChange={(v) => setFormData({ ...formData, prioridade: v as any })}
                >
                  <SelectTrigger id="prioridade">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baixa">Baixa</SelectItem>
                    <SelectItem value="media">Média</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="urgente">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Input
                id="descricao"
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Ex: Pedidos E-commerce Manhã"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="zona-alvo">Zona Alvo</Label>
                <Input
                  id="zona-alvo"
                  value={formData.zona_alvo}
                  onChange={(e) => setFormData({ ...formData, zona_alvo: e.target.value })}
                  placeholder="Ex: A, B, C"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rota">Rota</Label>
                <Input
                  id="rota"
                  value={formData.rota}
                  onChange={(e) => setFormData({ ...formData, rota: e.target.value })}
                  placeholder="Ex: Norte"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Criar Onda
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
