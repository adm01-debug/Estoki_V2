/**
 * Idempotência e acknowledgment dos eventos de pedido do iFood (F677).
 *
 * O polling (`GET /order/v1.0/events:polling`) NÃO remove o evento da fila do iFood: enquanto o
 * `POST /order/v1.0/events/acknowledgment` não confirma os ids consumidos, a mesma leva volta em
 * toda chamada — mesmo pedido processado várias vezes (confirmação, baixa de estoque, separação)
 * e fila que nunca drena.
 *
 * Aqui ficam as duas metades isoladas do fetch, para poder testar sem subir servidor:
 *  - `idsNovos`: descarta o que já está em `webhook_events` (chave única source+external_id);
 *  - `gravarEventos`: registra os novos e devolve os aceitos (o que pode ser confirmado ao iFood);
 *  - `corpoAcknowledgment`: monta o corpo exato do ack.
 */

export const SOURCE_IFOOD = "ifood";

/** Evento de polling do iFood. Só `id` (e às vezes `code`) são estáveis; o resto varia. */
export interface EventoIfood {
  id?: string;
  code?: string;
  fullCode?: string;
  orderId?: string;
  createdAt?: string;
  [chave: string]: unknown;
}

function idDoEvento(evento: EventoIfood): string | null {
  const candidatos = [evento.id, evento.code, evento.fullCode];
  for (const candidato of candidatos) {
    if (typeof candidato === "string" && candidato.trim()) return candidato.trim().slice(0, 200);
  }
  return null;
}

/** Normaliza a resposta do polling (array ou envelope `{events:[...]}`) em lista de eventos. */
export function listaDeEventos(resposta: unknown): EventoIfood[] {
  if (Array.isArray(resposta)) return resposta as EventoIfood[];
  if (resposta && typeof resposta === "object") {
    const reg = resposta as Record<string, unknown>;
    if (Array.isArray(reg.events)) return reg.events as EventoIfood[];
    if (Array.isArray(reg.data)) return reg.data as EventoIfood[];
  }
  return [];
}

export interface NovoEvento {
  externalId: string;
  eventType: string;
  payload: Record<string, unknown>;
}

function normalizar(evento: EventoIfood): NovoEvento | null {
  const id = idDoEvento(evento);
  if (!id) return null;
  const tipo =
    (typeof evento.fullCode === "string" && evento.fullCode) ||
    (typeof evento.code === "string" && evento.code) ||
    "ifood_event";
  return { externalId: id, eventType: tipo.slice(0, 100), payload: evento };
}

/** Tipos mínimos do cliente Supabase usados aqui (estrutural, para o fake dos testes servir). */
export interface ClienteEventosIfood {
  from(tabela: string): {
    select(colunas: string): {
      in(coluna: string, valores: string[]): PromiseLike<{
        data: { external_id: string }[] | null;
        error: { message: string } | null;
      }>;
    };
    insert(
      valores: Record<string, unknown> | Record<string, unknown>[],
    ): PromiseLike<{ error: { code?: string; message: string } | null }>;
  };
}

/**
 * Ids do iFood que ainda NÃO foram registrados aqui. Sem essa checagem, o mesmo evento geraria
 * efeito colateral de novo (o insert em `webhook_events` é a chave única que garante isso).
 */
export async function idsNovos(
  supabase: ClienteEventosIfood,
  eventos: EventoIfood[],
): Promise<{ novos: NovoEvento[]; jaConhecidos: string[] }> {
  const normalizados = eventos
    .map(normalizar)
    .filter((e): e is NovoEvento => e !== null);
  const jaConhecidos: string[] = [];

  if (normalizados.length === 0) return { novos: [], jaConhecidos };

  // Deduplica dentro da própria leva antes de ir ao banco.
  const unicos = new Map<string, NovoEvento>();
  for (const evento of normalizados) if (!unicos.has(evento.externalId)) unicos.set(evento.externalId, evento);

  const { data, error } = await supabase
    .from("webhook_events")
    .select("external_id")
    .in("external_id", [...unicos.keys()]);

  if (error) throw new Error(`falha ao consultar eventos do iFood: ${error.message}`);
  for (const linha of data ?? []) {
    if (linha.external_id) {
      jaConhecidos.push(linha.external_id);
      unicos.delete(linha.external_id);
    }
  }

  return { novos: [...unicos.values()], jaConhecidos };
}

/**
 * Grava os eventos novos em `webhook_events` e devolve os ids que podem ser confirmados ao iFood.
 * Conflito de chave única (23505) = outra execução simultânea já gravou: também entra no ack.
 */
export async function gravarEventos(
  supabase: ClienteEventosIfood,
  novos: NovoEvento[],
): Promise<{ aceitos: string[]; falhas: string[] }> {
  const aceitos: string[] = [];
  const falhas: string[] = [];
  if (novos.length === 0) return { aceitos, falhas };

  const { error } = await supabase.from("webhook_events").insert(
    novos.map((evento) => ({
      source: SOURCE_IFOOD,
      external_id: evento.externalId,
      event_type: evento.eventType,
      payload: evento.payload,
      processed_at: new Date().toISOString(),
    })),
  );

  if (!error) {
    for (const evento of novos) aceitos.push(evento.externalId);
    return { aceitos, falhas };
  }
  if (error.code === "23505") {
    // Corrida: os ids já existem, logo já foram (ou estão sendo) tratados.
    for (const evento of novos) aceitos.push(evento.externalId);
    return { aceitos, falhas };
  }
  for (const evento of novos) falhas.push(evento.externalId);
  return { aceitos, falhas };
}

/** Corpo do `POST /order/v1.0/events/acknowledgment`, no formato que o iFood espera. */
export function corpoAcknowledgment(ids: string[]): Record<string, unknown> {
  return { acknowledgedEventIds: ids };
}
