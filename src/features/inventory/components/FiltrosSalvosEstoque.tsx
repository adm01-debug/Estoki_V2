import { useCallback } from "react";
import { SavedFiltersDropdown } from "@/components/filters/SavedFiltersDropdown";
import { useApplyDefaultSavedFilter } from "@/hooks/useSavedFilters";
import { doFiltroSalvo, paraSalvar, type FiltrosEstoque } from "../lib/filtrosEstoque";

interface FiltrosSalvosEstoqueProps {
  filtros: FiltrosEstoque;
  ruas: string[];
  niveis: string[];
  /** Quem chegou pelo leitor ou por um link quer ver aquela posição, não o filtro padrão. */
  aplicarPadrao: boolean;
  onAplicar: (filtros: FiltrosEstoque) => void;
}

export function FiltrosSalvosEstoque({
  filtros,
  ruas,
  niveis,
  aplicarPadrao,
  onAplicar,
}: FiltrosSalvosEstoqueProps) {
  const aplicar = useCallback(
    (salvo: Record<string, unknown>) => onAplicar(doFiltroSalvo(salvo, ruas, niveis)),
    [onAplicar, ruas, niveis]
  );
  const aplicarSePadrao = useCallback(
    (salvo: Record<string, unknown>) => {
      if (aplicarPadrao) aplicar(salvo);
    },
    [aplicar, aplicarPadrao]
  );
  useApplyDefaultSavedFilter("estoque", aplicarSePadrao);

  return (
    <SavedFiltersDropdown
      entityType="estoque"
      currentFilters={paraSalvar(filtros, ruas, niveis)}
      onApplyFilter={aplicar}
    />
  );
}
