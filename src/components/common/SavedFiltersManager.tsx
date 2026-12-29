import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import type { TablesInsert } from "@/integrations/supabase/types";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Bookmark, Save, Trash2, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

interface SavedFiltersManagerProps {
  modulo: string;
  currentFilters: Record<string, unknown>;
  onApplyFilter: (filters: Record<string, unknown>) => void;
}

interface SavedFilter {
  id: string;
  name: string;
  entity_type: string;
  filters: Record<string, unknown>;
  created_at: string;
}

export function SavedFiltersManager({
  modulo,
  currentFilters,
  onApplyFilter,
}: SavedFiltersManagerProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [filterName, setFilterName] = useState("");

  // O componente lia "modulo"/"nome"/"filtros": colunas que nunca existiram em
  // public.saved_filters (as reais sao entity_type/name/filters). O select passava so
  // porque o .from() estava forjado com `as any`; o insert falhava sempre no banco (F161).
  // Agora usa a mesma nomenclatura do hook vivo useSavedFilters/SavedFiltersDropdown.
  const { data: savedFilters = [] } = useQuery<SavedFilter[]>({
    queryKey: ["saved-filters", modulo, user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      // Paginado: filtro salvo depois do 500o nao aparecia no menu, e o usuario nao achava o
      // proprio atalho.
      const { linhas } = await buscarPaginado<SavedFilter>(
        (de, ate) =>
          supabase
            .from("saved_filters")
            .select("*")
            .eq("user_id", user.id)
            .eq("entity_type", modulo)
            .order("created_at", { ascending: false })
            .order("id")
            .range(de, ate) as never
      );
      return linhas;
    },
    enabled: !!user?.id,
  });

  const saveMutation = useMutation({
    mutationFn: async (nome: string) => {
      if (!user?.id) throw new Error("Não autenticado");
      const { error } = await supabase.from("saved_filters").insert({
        user_id: user.id,
        name: nome,
        entity_type: modulo,
        filters: currentFilters as unknown as TablesInsert<"saved_filters">["filters"],
        icon: "filter",
        color: "blue",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-filters", modulo, user?.id] });
      toast.success("Filtro salvo com sucesso!");
      setShowSaveDialog(false);
      setFilterName("");
    },
    onError: () => toast.error("Erro ao salvar filtro"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const resultado = await supabase.from("saved_filters").delete().eq("id", id).select("id");
      exigirLinhaAfetada(resultado, "remover o filtro");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-filters", modulo, user?.id] });
      toast.success("Filtro removido");
    },
  });

  const hasActiveFilters = Object.values(currentFilters).some(
    (v) => v !== "" && v !== undefined && v !== null
  );

  return (
    <>
      <div className="flex items-center gap-2">
        {hasActiveFilters && (
          <Button variant="outline" size="sm" onClick={() => setShowSaveDialog(true)}>
            <Save className="mr-1 h-4 w-4" /> Salvar Filtro
          </Button>
        )}

        {savedFilters.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Bookmark className="mr-1 h-4 w-4" /> Meus Filtros
                <ChevronDown className="ml-1 h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filtros Salvos</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {savedFilters.map((filter) => (
                <DropdownMenuItem key={filter.id} className="flex items-center justify-between">
                  <span
                    className="flex-1 cursor-pointer"
                    onClick={() => onApplyFilter(filter.filters)}
                  >
                    {filter.name}
                  </span>
                  <Button
                    aria-label="Excluir filtro salvo"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteMutation.mutate(filter.id);
                    }}
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Salvar Filtro</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!filterName || saveMutation.isPending) return;
              saveMutation.mutate(filterName);
            }}
          >
            <Input
              aria-label="Nome do filtro"
              placeholder="Nome do filtro..."
              value={filterName}
              onChange={(e) => setFilterName(e.target.value)}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowSaveDialog(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={!filterName || saveMutation.isPending}>
                Salvar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
