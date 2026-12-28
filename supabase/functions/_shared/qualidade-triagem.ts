/**
 * Regra do alerta de qualidade da triagem (`alert-quality`).
 *
 * Fica aqui, separada da edge, para poder ser testada sem rede: a conta e
 * `reprovado / (aprovado + reprovado)` das triagens concluidas do periodo,
 * agrupada por tenant. Aprovado e reprovado vem em pecas, entao a taxa e de
 * pecas, nao de eventos.
 */

export interface TriagemParaQualidade {
  tenant_id: string;
  quantidade_aprovada: number | null;
  quantidade_reprovada: number | null;
}

export interface QualidadeDoTenant {
  tenant_id: string;
  aprovado: number;
  reprovado: number;
  avaliado: number;
  /** Percentual de pecas reprovadas, 0 a 100, com 2 casas. */
  taxa: number;
  triagens: number;
}

export interface AlertaDeQualidade {
  tenant_id: string;
  severidade: "aviso" | "critico";
  titulo: string;
  mensagem: string;
  dados_contexto: Record<string, unknown>;
}

/** Acima disto a taxa vira `critico` em vez de `aviso`. */
export const TAXA_CRITICA = 30;
export const JANELA_PADRAO_DIAS = 30;
export const TAXA_MINIMA_PADRAO = 10;

/** Soma as pecas por tenant. Triagem com tenant nulo fica de fora: nasceria invisivel na RLS. */
export function medirPorTenant(triagens: TriagemParaQualidade[]): QualidadeDoTenant[] {
  const porTenant = new Map<string, QualidadeDoTenant>();
  for (const t of triagens) {
    if (!t.tenant_id) continue;
    const atual = porTenant.get(t.tenant_id) ??
      { tenant_id: t.tenant_id, aprovado: 0, reprovado: 0, avaliado: 0, taxa: 0, triagens: 0 };
    atual.aprovado += t.quantidade_aprovada ?? 0;
    atual.reprovado += t.quantidade_reprovada ?? 0;
    atual.triagens += 1;
    porTenant.set(t.tenant_id, atual);
  }
  const medidos: QualidadeDoTenant[] = [];
  for (const m of porTenant.values()) {
    m.avaliado = m.aprovado + m.reprovado;
    // Sem peca avaliada no periodo nao ha taxa: nao inventa alerta nem numero.
    if (m.avaliado === 0) continue;
    m.taxa = Number(((m.reprovado / m.avaliado) * 100).toFixed(2));
    medidos.push(m);
  }
  return medidos;
}

/** Monta o alerta so dos tenants que passaram do limite. */
export function alertasDeQualidade(
  medidos: QualidadeDoTenant[],
  taxaMinima: number = TAXA_MINIMA_PADRAO,
  janelaDias: number = JANELA_PADRAO_DIAS,
): AlertaDeQualidade[] {
  return medidos
    .filter((m) => m.taxa >= taxaMinima)
    .map((m) => ({
      tenant_id: m.tenant_id,
      severidade: m.taxa >= TAXA_CRITICA ? "critico" : "aviso",
      titulo: `Taxa de reprovação na triagem: ${m.taxa.toFixed(1)}%`,
      mensagem:
        `${m.reprovado} de ${m.avaliado} peças reprovadas na triagem nos últimos ${janelaDias} dias ` +
        `(${m.triagens} triagens concluídas). Limite configurado: ${taxaMinima}%.`,
      dados_contexto: {
        aprovado: m.aprovado,
        reprovado: m.reprovado,
        avaliado: m.avaliado,
        taxa: m.taxa,
        taxa_minima: taxaMinima,
        triagens: m.triagens,
        janela_dias: janelaDias,
        fonte: "alert-quality",
      },
    }));
}
