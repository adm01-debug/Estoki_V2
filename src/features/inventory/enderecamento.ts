/**
 * Motor de endereçamento do armazenamento: decide em qual posição a mercadoria
 * deve ser guardada a partir do peso e da rotatividade do item (F421).
 *
 * Vivía dentro de `src/pages/Armazenamento.tsx`, onde só rodava se alguém
 * abrisse a tela e não podia ser testado. A cobertura cobre `src/features/*`,
 * então aqui as regras passam a ser medidas.
 */
import type { PosicaoEstoque } from "./hooks/useEstoque";

export type Rotatividade = "alta" | "media" | "baixa";

export interface ItemArmazenar {
  id: string;
  sku: string;
  descricao: string;
  peso: number;
  rotatividade: Rotatividade;
  quantidade: number;
  volumes: number;
  produtoId?: string;
  loteId?: string;
  dimensoes?: { c: number; l: number; a: number };
}

export interface PosicaoSugerida {
  id: string;
  codigo: string;
  zona?: string;
  tipo: string;
  status: string;
  score: number;
  motivos: string[];
  rua: string;
  nivelNumero: number;
  coluna: number;
  /** Capacidade da posicao; null quando o cadastro nao informou. */
  capacidade_kg: number | null;
}

type CodigoPosicao = { rua: string; nivel: number; coluna: number };

/** Códigos no padrão `A103` (rua, nível, coluna) ou `PP1-S12-N2`. */
export const parsePosicaoCodigo = (codigo: string): CodigoPosicao => {
  const match = codigo.match(/([A-Z]+)(\d)(\d{2})/);
  if (match) return { rua: match[1], nivel: parseInt(match[2]), coluna: parseInt(match[3]) };
  const ppMatch = codigo.match(/PP(\d)-S(\d+)-N(\d)/);
  if (ppMatch)
    return { rua: `PP${ppMatch[1]}`, nivel: parseInt(ppMatch[3]), coluna: parseInt(ppMatch[2]) };
  return { rua: "A", nivel: 1, coluna: 1 };
};

export const calcularSugestoes = (
  posicoes: PosicaoEstoque[],
  item: Pick<ItemArmazenar, "peso" | "rotatividade">
): PosicaoSugerida[] => {
  const { peso, rotatividade } = item;
  const faixaPeso = peso <= 10 ? "leve" : peso <= 30 ? "medio" : "pesado";

  return posicoes
    .filter((p) => p.status === "livre")
    .map((p) => {
      const parsed = parsePosicaoCodigo(p.codigo);
      let score = 100;
      const motivos: string[] = [];

      // Lógica de Peso/Nível
      if (faixaPeso === "pesado") {
        if (parsed.nivel === 1) {
          score += 60;
          motivos.push("Nível 1 é ideal para itens pesados (Segurança)");
        } else if (parsed.nivel === 2) {
          score += 30;
          motivos.push("Nível ergonômico aceitável");
        } else {
          score -= 50;
          motivos.push("Risco: Item pesado em nível alto");
        }
      } else if (faixaPeso === "leve") {
        if (parsed.nivel >= 3) {
          score += 40;
          motivos.push("Aproveitamento de espaço vertical para itens leves");
        }
      }

      // Lógica de Rotatividade (Layout Golden Zone)
      if (rotatividade === "alta") {
        if (parsed.rua === "A" || parsed.rua.includes("1")) {
          score += 50;
          motivos.push("Próximo à expedição (Cross-docking natural)");
        }
        if (parsed.coluna <= 5) {
          score += 20;
          motivos.push("Início de corredor para acesso rápido");
        }
      } else if (rotatividade === "baixa") {
        if (parsed.rua === "D" || parsed.rua === "E") {
          score += 30;
          motivos.push("Fundo do armazém ideal para itens lentos");
        }
      }

      // Ergonometria (Zona de Ouro)
      if (parsed.nivel === 2 || parsed.nivel === 3) {
        score += 20;
        motivos.push("Zona ergonômica (sem necessidade de escada ou agachamento)");
      }

      return {
        id: p.id,
        codigo: p.codigo,
        tipo: p.tipo,
        status: p.status,
        zona: p.zona,
        score,
        motivos,
        rua: parsed.rua,
        nivelNumero: parsed.nivel,
        coluna: parsed.coluna,
        capacidade_kg: p.capacidade_kg ?? null,
      } as PosicaoSugerida;
    })
    .sort((a, b) => b.score - a.score);
};
