/**
 * Leitura de resposta de terceiro (ERP/marketplace) que NAO engole falha.
 *
 * Antes, as functions de integracao faziam `result = await resp.json()` sem olhar `resp.ok`:
 * um 401 do ERP virava `{ success: true, data: { error: ... } }` e a tela pintava "Ativo".
 * `readUpstream` so devolve o corpo quando o terceiro respondeu 2xx; caso contrario lanca
 * UpstreamError, que o handler traduz em HTTP 502 com upstream_status/upstream_body.
 */

const CORPO_MAX = 500;

export class UpstreamError extends Error {
  readonly status: number;
  readonly body: string;
  readonly etapa: string;

  constructor(status: number, body: string, etapa: string) {
    super(`Terceiro respondeu ${status} em ${etapa}`);
    this.name = "UpstreamError";
    this.status = status;
    this.body = body;
    this.etapa = etapa;
  }
}

/**
 * Devolve o corpo da resposta quando `resp.ok`. Senao lanca UpstreamError com o status e o
 * corpo truncado em 500 caracteres.
 *
 * Corpo vazio (204 e os POST de confirmacao de iFood/Rappi) devolve `null` em vez de estourar
 * em JSON.parse; corpo que nao e JSON valido devolve o texto cru.
 */
export async function readUpstream(resp: Response, etapa: string): Promise<unknown> {
  const texto = await resp.text().catch(() => "");

  if (!resp.ok) {
    throw new UpstreamError(resp.status, texto.slice(0, CORPO_MAX), etapa);
  }

  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}
