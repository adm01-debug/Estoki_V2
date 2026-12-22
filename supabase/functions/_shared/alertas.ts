export interface RegraAlerta {
  tipo: string;
  ativo: boolean;
  threshold_valor: number | null;
  threshold_dias: number | null;
  severidade: string;
}

export interface ProdutoComEstoque {
  id: string;
  tenant_id: string | null;
  sku: string | null;
  nome: string | null;
  estoque_minimo: number | null;
  estoque_maximo: number | null;
  ponto_pedido: number | null;
  estoque_atual: number;
  /**
   * O produto tem controle de estoque no WMS? `false` só quando o chamador sabe que
   * não (produto de catálogo, sem posição e sem limiar configurado). Ausente = true,
   * preservando o comportamento de quem não calcula o sinal.
   */
  tem_controle_estoque?: boolean;
}

export interface AlertaGerado {
  produto_id: string;
  tenant_id: string | null;
  tipo: string;
  severidade: string;
  titulo: string;
  mensagem: string;
  status: "ativo";
  dados_contexto: Record<string, unknown>;
}

const SEVERIDADES = new Set(["info", "aviso", "critico", "urgente"]);

export const SEVERIDADE_PADRAO: Record<string, string> = {
  estoque_minimo: "critico",
  ponto_pedido: "aviso",
  estoque_maximo: "aviso",
};

export function mapaDeRegras(config: RegraAlerta[] | null | undefined): Map<string, RegraAlerta> {
  const mapa = new Map<string, RegraAlerta>();
  for (const regra of config ?? []) {
    if (regra?.tipo) mapa.set(regra.tipo, regra);
  }
  return mapa;
}

// Sem linha em alertas_config a regra continua valendo (comportamento historico); a
// configuracao so desliga ou muda a severidade quando existe.
export function regraAtiva(mapa: Map<string, RegraAlerta>, tipo: string): boolean {
  const regra = mapa.get(tipo);
  return regra ? regra.ativo !== false : true;
}

export function severidadeDe(mapa: Map<string, RegraAlerta>, tipo: string): string {
  const daConfig = mapa.get(tipo)?.severidade;
  if (daConfig && SEVERIDADES.has(daConfig)) return daConfig;
  return SEVERIDADE_PADRAO[tipo] ?? "aviso";
}

/**
 * Limiar efetivo de um tipo: o valor do produto manda; `alertas_config.threshold_valor`
 * so entra quando o produto nao tem valor proprio. Sem os dois, o tipo nao alerta.
 */
function limiarEfetivo(
  mapa: Map<string, RegraAlerta>,
  tipo: string,
  doProduto: number | null | undefined
): number {
  if (doProduto != null && doProduto > 0) return doProduto;
  const daConfig = mapa.get(tipo)?.threshold_valor;
  return daConfig != null && daConfig > 0 ? daConfig : 0;
}

export function montarAlertas(
  produtos: ProdutoComEstoque[] | null | undefined,
  config: RegraAlerta[] | null | undefined
): AlertaGerado[] {
  const mapa = mapaDeRegras(config);
  const alertas: AlertaGerado[] = [];

  for (const produto of produtos ?? []) {
    const atual = produto.estoque_atual ?? 0;
    const minimo = limiarEfetivo(mapa, "estoque_minimo", produto.estoque_minimo);
    const ponto = limiarEfetivo(mapa, "ponto_pedido", produto.ponto_pedido);
    const maximo = limiarEfetivo(mapa, "estoque_maximo", produto.estoque_maximo);
    const nome = produto.nome ?? produto.sku ?? produto.id;

    // Ruptura: estoque zerado (ou negativo) e o pior caso possivel e nao dependia de
    // ter `estoque_minimo` configurado. Antes nao gerava alerta nenhum: a regra exigia
    // `minimo > 0`, e `out_of_stock` ficava so como metrica da resposta da funcao.
    // Ruptura só vale para produto que o WMS controla. Catálogo importado (21k SKUs do
    // Promo) não tem posição nem limiar: sem esta guarda cada SKU zerado virava "ruptura
    // de estoque" e a Central de Alertas acumulou 933 alertas, dos quais 923 sem
    // controle algum (medido em produção 12/12/2026).
    if (atual <= 0 && produto.tem_controle_estoque !== false && regraAtiva(mapa, "estoque_minimo")) {
      alertas.push({
        produto_id: produto.id,
        tenant_id: produto.tenant_id ?? null,
        tipo: "estoque_minimo",
        severidade: "urgente",
        titulo: `Ruptura de estoque: ${nome}`,
        mensagem: `${produto.sku}: 0 un. em estoque`,
        status: "ativo",
        dados_contexto: {
          sku: produto.sku,
          estoque_atual: atual,
          estoque_minimo: minimo,
          ponto_pedido: produto.ponto_pedido,
          fonte: "stock-alert",
          motivo: "ruptura",
        },
      });
    } else if (minimo > 0 && atual <= minimo && regraAtiva(mapa, "estoque_minimo")) {
      alertas.push({
        produto_id: produto.id,
        tenant_id: produto.tenant_id ?? null,
        tipo: "estoque_minimo",
        severidade: severidadeDe(mapa, "estoque_minimo"),
        titulo: `Estoque abaixo do mínimo: ${nome}`,
        mensagem: `${produto.sku}: ${atual} un. (mínimo ${minimo})`,
        status: "ativo",
        dados_contexto: {
          sku: produto.sku,
          estoque_atual: atual,
          estoque_minimo: minimo,
          ponto_pedido: produto.ponto_pedido,
          fonte: "stock-alert",
          motivo: "abaixo_minimo",
        },
      });
    }

    if (minimo > 0 && ponto > 0 && atual >= minimo && atual <= ponto && regraAtiva(mapa, "ponto_pedido")) {
      alertas.push({
        produto_id: produto.id,
        tenant_id: produto.tenant_id ?? null,
        tipo: "ponto_pedido",
        severidade: severidadeDe(mapa, "ponto_pedido"),
        titulo: `Ponto de pedido atingido: ${nome}`,
        mensagem: `${produto.sku}: ${atual} un. (ponto de pedido ${ponto})`,
        status: "ativo",
        dados_contexto: {
          sku: produto.sku,
          estoque_atual: atual,
          estoque_minimo: minimo,
          ponto_pedido: ponto,
          fonte: "stock-alert",
        },
      });
    }

    if (maximo > 0 && atual > maximo && regraAtiva(mapa, "estoque_maximo")) {
      alertas.push({
        produto_id: produto.id,
        tenant_id: produto.tenant_id ?? null,
        tipo: "estoque_maximo",
        severidade: severidadeDe(mapa, "estoque_maximo"),
        titulo: `Estoque acima do máximo: ${nome}`,
        mensagem: `${produto.sku}: ${atual} un. (máximo ${maximo})`,
        status: "ativo",
        dados_contexto: {
          sku: produto.sku,
          estoque_atual: atual,
          estoque_maximo: maximo,
          fonte: "stock-alert",
        },
      });
    }
  }

  return alertas;
}
