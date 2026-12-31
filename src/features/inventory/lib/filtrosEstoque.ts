import type { StatusPosicao } from "@/types/inventory";

export const STATUS_POSICAO: StatusPosicao[] = ["livre", "ocupado", "reservado", "bloqueado"];

export interface FiltrosEstoque {
  status: StatusPosicao[];
  ruas: string[];
  niveis: string[];
  search: string;
}

/** "Todas as ruas" é salvo como lista vazia: rua criada depois entra no filtro salvo. */
export function paraSalvar(filtros: FiltrosEstoque, ruas: string[], niveis: string[]) {
  return {
    ...filtros,
    ruas: filtros.ruas.length === ruas.length ? [] : filtros.ruas,
    niveis: filtros.niveis.length === niveis.length ? [] : filtros.niveis,
  };
}

const textos = (valor: unknown): string[] =>
  Array.isArray(valor) ? valor.filter((v): v is string => typeof v === "string") : [];

/** Rua ou nível que não existe mais sai do filtro; se não sobrar nenhum, valem todos. */
export function doFiltroSalvo(
  salvo: Record<string, unknown>,
  ruas: string[],
  niveis: string[]
): FiltrosEstoque {
  const validos = (valor: unknown, existentes: string[]) => {
    if (existentes.length === 0) return textos(valor);
    const achados = textos(valor).filter((v) => existentes.includes(v));
    return achados.length > 0 ? achados : existentes;
  };
  const status = STATUS_POSICAO.filter((s) => textos(salvo.status).includes(s));
  return {
    status: status.length > 0 ? status : STATUS_POSICAO,
    ruas: validos(salvo.ruas, ruas),
    niveis: validos(salvo.niveis, niveis),
    search: typeof salvo.search === "string" ? salvo.search : "",
  };
}
