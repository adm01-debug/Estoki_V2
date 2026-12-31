/**
 * Relatorios agendados (F667): mapa entre o "tipo" que a tela grava e o relatorio que a
 * funcao `reports` sabe gerar, a periodicidade da frequencia e o HTML do e-mail.
 *
 * A tela gravava tipos de negocio ("estoque", "triagem") e mandava `reportType` para
 * `send-email-alert`, cujo schema pede `to`/`subject`/`html`. O corpo era recusado com 400,
 * o erro era engolido e a linha levava `ultimo_envio` como se tivesse sido enviada.
 */

/** Relatorios existentes no enum de `supabase/functions/reports/index.ts`. */
export const RELATORIO_POR_TIPO: Record<string, string> = {
  estoque: "inventory_summary",
  movimentacao: "stock_movement_history",
  triagem: "receiving_performance",
  recebimento: "receiving_performance",
  expedicao: "shipping_performance",
  kpis: "kpi_dashboard",
  ocupacao: "location_utilization",
  validade: "expiry_report",
  divergencias: "inventory_accuracy",
  financeiro: "inventory_valuation",
  compras: "supplier_performance",
};

/** Quem chama nao escolhe relatorio arbitrario: `tipo` tem de estar aqui. */
export function relatorioDoTipo(tipo: string): string | null {
  return RELATORIO_POR_TIPO[tipo] ?? null;
}

const DIA = 86_400_000;

/** Intervalo em dias de cada frequencia. Frequencia desconhecida = null (nunca devido). */
export function periodicidadeEmDias(frequencia: string): number | null {
  switch (frequencia) {
    case "diario":
      return 1;
    case "semanal":
      return 7;
    case "mensal":
      return 30;
    default:
      return null;
  }
}

/**
 * ISO de quando o proximo envio passa a valer.
 *
 * Frequencia desconhecida vale 1 dia. Antes devolvia `null`, que ia para `proximo_envio`, e o
 * cron trata `proximo_envio` NULL como vencido: o relatorio saia de novo a cada rodada.
 * Medido na Resend em 21/12/2026: 23 e-mails "Movimentacao Diaria" em 24 h, um por hora (a
 * medicao de 20/12 registra a linha com frequencia "diaria"; aqui so existia "diario").
 */
export function proximoEnvio(frequencia: string, desde: Date = new Date()): string {
  const dias = periodicidadeEmDias(frequencia) ?? 1;
  return new Date(desde.getTime() + dias * DIA).toISOString();
}

/** Inicio do periodo que o relatorio cobre: um dia no diario, sete no semanal, trinta no mensal. */
export function inicioDoPeriodo(frequencia: string, ate: Date = new Date()): string {
  const dias = periodicidadeEmDias(frequencia) ?? 1;
  return new Date(ate.getTime() - dias * DIA).toISOString();
}

const escaparHtml = (valor: string) =>
  valor.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Nome em portugues dos campos que `reports` devolve; o que faltar sai com o proprio nome. */
const ROTULOS: Record<string, string> = {
  accuracy_rate: "Acuracidade (%)",
  acuracidade_percent: "Acuracidade (%)",
  avg_processing_time_hours: "Tempo médio (horas)",
  by_carrier: "Por transportadora",
  by_curva_abc: "Por curva ABC",
  by_status: "Por situação",
  by_type: "Por tipo",
  completed: "Concluídos",
  created_at: "Data",
  criticos: "Críticos (nota abaixo de 70)",
  data_validade: "Validade",
  expired: "Vencidos",
  expiring_soon: "A vencer",
  from_location: "Origem",
  janela_dias: "Janela (dias)",
  lead_time_medio_dias: "Prazo médio (dias)",
  movement_breakdown: "Movimentações por tipo",
  movements: "Movimentações",
  movements_this_month: "Movimentações no mês",
  numero_lote: "Lote",
  ocupacao_percent: "Ocupação (%)",
  pending: "Pendentes",
  por_curva_abc: "Por curva ABC",
  posicoes: "Posições",
  produtos_com_minimo_definido: "Produtos com estoque mínimo",
  produtos_sem_preco: "Produtos sem preço de custo",
  quantity: "Quantidade",
  receiving_today: "Recebimentos hoje",
  score: "Nota",
  score_medio: "Nota média",
  shipping_today: "Expedições hoje",
  sku: "SKU",
  to_location: "Destino",
  total_documents: "Recebimentos",
  total_expired: "Total de lotes vencidos",
  total_expiring: "Total de lotes a vencer",
  total_items: "Unidades em estoque",
  total_posicoes: "Total de posições",
  total_shipments: "Expedições",
  total_value: "Valor total",
  type: "Tipo",
  ultima_entrega: "Última entrega",
  valor_total_estimado: "Valor total estimado",
};

const VALORES: Record<string, string> = { in: "Entrada", out: "Saída" };

function rotulo(chave: string): string {
  const texto = ROTULOS[chave] ?? VALORES[chave] ?? chave.replace(/_/g, " ");
  return escaparHtml(texto.charAt(0).toUpperCase() + texto.slice(1));
}

/** Achata um valor da resposta do `reports` numa celula legivel. */
function celula(valor: unknown): string {
  if (valor === null || valor === undefined) return "";
  if (typeof valor === "number") return valor.toLocaleString("pt-BR");
  if (typeof valor === "boolean") return valor ? "Sim" : "Não";
  if (typeof valor === "object") return escaparHtml(JSON.stringify(valor));
  const texto = String(valor);
  const dia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (dia) return `${dia[3]}/${dia[2]}/${dia[1]}`;
  if (/^\d{4}-\d{2}-\d{2}T/.test(texto) && !Number.isNaN(Date.parse(texto))) {
    return new Date(texto).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  }
  return escaparHtml(VALORES[texto] ?? texto);
}

const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Codigo interno do banco nao diz nada a quem le o e-mail. */
const colunaInterna = (chave: string) => chave === "id" || chave.endsWith("_id");

function tabela(linhas: Record<string, unknown>[], limiteLinhas: number): string {
  const chaves = [...new Set(linhas.flatMap((l) => Object.keys(l)))];
  const colunas = chaves.filter((c) => !colunaInterna(c) && linhas.some((l) => l[c] != null))
    .slice(0, 12);
  const cabecalho = colunas.map((c) => `<th>${rotulo(c)}</th>`).join("");
  const corpo = linhas
    .slice(0, limiteLinhas)
    .map((l) => `<tr>${colunas.map((c) => `<td>${celula(l[c])}</td>`).join("")}</tr>`)
    .join("");
  const aviso = linhas.length > limiteLinhas
    ? `<p>Mostrando ${limiteLinhas} de ${linhas.length} linhas.</p>`
    : "";
  return `<table border="1" cellspacing="0" cellpadding="4"><thead><tr>${cabecalho}</tr></thead><tbody>${corpo}</tbody></table>${aviso}`;
}

/** Numeros soltos viram um quadro; lista e agrupamento viram tabela propria, com titulo. */
function secoes(dados: Record<string, unknown>, limiteLinhas: number): string {
  const soltos: [string, unknown][] = [];
  let resto = "";
  for (const [chave, valor] of Object.entries(dados)) {
    if (valor === null || valor === undefined || colunaInterna(chave)) continue;
    if (Array.isArray(valor)) {
      const linhas = valor.filter(ehObjeto);
      if (linhas.length > 0) resto += `<h3>${rotulo(chave)}</h3>${tabela(linhas, limiteLinhas)}`;
    } else if (!ehObjeto(valor)) {
      soltos.push([chave, valor]);
    } else if (chave === "summary") {
      resto = secoes(valor, limiteLinhas) + resto;
    } else if (Object.keys(valor).length > 0) {
      const linhas = Object.entries(valor).map(([item, v]) => ({
        item: VALORES[item] ?? item.replace(/_/g, " "),
        ...(ehObjeto(v) ? v : { quantidade: v }),
      }));
      resto += `<h3>${rotulo(chave)}</h3>${tabela(linhas, limiteLinhas)}`;
    }
  }
  const quadro = soltos.length > 0
    ? `<table border="1" cellspacing="0" cellpadding="4"><tbody>${
      soltos.map(([c, v]) => `<tr><th align="left">${rotulo(c)}</th><td>${celula(v)}</td></tr>`)
        .join("")
    }</tbody></table>`
    : "";
  return quadro + resto;
}

/**
 * HTML do e-mail a partir do que `reports` devolveu.
 *
 * So entendia `{ dados: [...] }`, `{ rows: [...] }` ou lista direta, e nenhum relatorio responde
 * assim: todo e-mail agendado saia com "Sem dados para o periodo". Agora le qualquer objeto.
 */
export function montarHtmlRelatorio(
  nome: string,
  tipo: string,
  resultado: unknown,
  limiteLinhas = 50
): string {
  const titulo = `<h2>${escaparHtml(nome)}</h2><p>Tipo: ${escaparHtml(tipo)}</p>`;
  const dados = Array.isArray(resultado) ? { registros: resultado } : resultado;
  const corpo = ehObjeto(dados) ? secoes(dados, limiteLinhas) : "";
  return titulo + (corpo || "<p>Sem dados para o periodo.</p>");
}
