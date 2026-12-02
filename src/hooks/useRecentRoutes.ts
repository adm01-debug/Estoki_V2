import { useSyncExternalStore } from "react";

export interface RotaRecente {
  path: string;
  label: string;
}

const CHAVE = "rotas_recentes";
const MAXIMO = 6;

function carregar(): RotaRecente[] {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return [];
    const dados: unknown = JSON.parse(bruto);
    if (!Array.isArray(dados)) return [];
    return dados
      .filter(
        (item): item is RotaRecente =>
          typeof (item as RotaRecente)?.path === "string" &&
          typeof (item as RotaRecente)?.label === "string"
      )
      .slice(0, MAXIMO);
  } catch {
    return [];
  }
}

let pilha: RotaRecente[] = carregar();
const ouvintes = new Set<() => void>();

function notificar(): void {
  for (const ouvinte of ouvintes) ouvinte();
}

/**
 * Empilha a rota visitada (U-028). A mais recente fica em primeiro e repetição
 * não duplica — é a pilha que alimenta o menu "Recentes" do header.
 */
export function registrarRotaRecente(rota: RotaRecente): void {
  if (!rota.path || !rota.label) return;
  if (pilha[0]?.path === rota.path && pilha[0]?.label === rota.label) return;
  pilha = [rota, ...pilha.filter((item) => item.path !== rota.path)].slice(0, MAXIMO);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(pilha));
  } catch {
    // Sem persistência a pilha ainda vale para a sessão corrente.
  }
  notificar();
}

function inscrever(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

function lerPilha(): RotaRecente[] {
  return pilha;
}

export function useRotasRecentes(): RotaRecente[] {
  return useSyncExternalStore(inscrever, lerPilha, lerPilha);
}
