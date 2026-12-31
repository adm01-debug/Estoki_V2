/**
 * Registro central de notificacao (F181 / substituicao do Bitrix24).
 *
 * Antes existiam quatro edges de "envio" que devolviam 501 (`send-push`, `send-sms`,
 * `send-whatsapp`, `push-notification`) e uma (`notification-push`) que so fazia Web Push.
 * Push, SMS e WhatsApp nunca ficavam registrados, entao o operador nao via nada e o
 * historico se perdia.
 *
 * Aqui toda notificacao vira linha em `notificacoes` (a caixa de entrada que a tela /notificacoes
 * le) com `tipo` = `push` | `sms` | `whatsapp`, e o Web Push e disparado pelo mesmo contrato de
 * `notification-push` (assinatura expirada = `ativo = false`).
 *
 * O canal externo (SMS/WhatsApp) sai por `canais.ts` e so quando houver provedor configurado —
 * nenhum provedor esta contratado hoje. Sem provedor a linha fica registrada e a resposta diz `canal_externo:
 * "nao_configurado"`; nunca mais `success: true` de um envio que nao aconteceu sem que o estado
 * real apareca no corpo.
 */
import { chavesVapidDoAmbiente, enviarPush, type AssinaturaPush } from "./webpush.ts";

export type Canal = "push" | "sms" | "whatsapp";

export interface EntradaNotificacao {
  canal: Canal;
  titulo: string;
  mensagem: string;
  url?: string;
  tag?: string;
  referencia_tipo?: string;
  referencia_id?: string;
}

export interface ResultadoNotificacao {
  ok: boolean;
  notificacao_id: string | null;
  canal: Canal;
  /** `enviado` | `parcial` | `sem_assinatura` | `nao_configurado` | `falhou` */
  push: string;
  enviados: number;
  expiradas: number;
  falhas: number;
}

export function chavesVapid(env: (nome: string) => string | undefined) {
  return chavesVapidDoAmbiente(env);
}

/** Cria a linha em `notificacoes` para cada destinatario. Devolve os ids na mesma ordem. */
export async function registrarNotificacao(
  supabase: unknown,
  destinatarios: string[],
  entrada: EntradaNotificacao,
): Promise<string[]> {
  const client = supabase as {
    from: (tabela: string) => {
      insert: (valor: Record<string, unknown>[]) => {
        select: (colunas: string) => Promise<{ data: { id: string }[] | null; error: unknown }>;
      };
    };
  };
  const linhas = destinatarios.map((user_id) => ({
    user_id,
    tipo: entrada.canal,
    titulo: entrada.titulo,
    mensagem: entrada.mensagem,
    referencia_tipo: entrada.referencia_tipo ?? null,
    referencia_id: entrada.referencia_id ?? null,
  }));
  const { data, error } = await client.from("notificacoes").insert(linhas).select("id");
  if (error) throw error;
  return (data ?? []).map((linha) => linha.id);
}

/** Dispara Web Push para as inscricoes ativas dos destinatarios e mantem a saude da tabela. */
export async function enviarWebPush(
  supabase: unknown,
  destinatarios: string[],
  mensagem: { titulo: string; corpo?: string; url?: string; tag?: string },
  chaves: NonNullable<ReturnType<typeof chavesVapidDoAmbiente>>,
): Promise<{ estado: string; enviados: number; expiradas: number; falhas: number }> {
  const client = supabase as {
    from: (tabela: string) => {
      select: (colunas: string) => {
        in: (coluna: string, valores: string[]) => {
          eq: (coluna: string, valor: boolean) => {
            limit: (n: number) => Promise<{
              data: { id: string; endpoint: string; p256dh: string; auth: string }[] | null;
              error: unknown;
            }>;
          };
        };
      };
      update: (valor: Record<string, unknown>) => {
        in: (coluna: string, valores: string[]) => Promise<unknown>;
        eq: (coluna: string, valor: string) => Promise<unknown>;
      };
    };
  };

  const { data: inscricoes, error } = await client
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth")
    .in("user_id", destinatarios)
    .eq("ativo", true)
    .limit(2000);
  if (error) throw error;
  if (!inscricoes?.length) {
    return { estado: "sem_assinatura", enviados: 0, expiradas: 0, falhas: 0 };
  }

  const morte: string[] = [];
  const falhas: { id: string; status: number; motivo: string }[] = [];
  let enviados = 0;

  for (const inscricao of inscricoes) {
    const assinatura: AssinaturaPush = {
      endpoint: inscricao.endpoint,
      p256dh: inscricao.p256dh,
      auth: inscricao.auth,
    };
    const resultado = await enviarPush(assinatura, mensagem, chaves);
    if (resultado.ok) {
      enviados += 1;
    } else if (resultado.expirada) {
      morte.push(inscricao.id);
    } else {
      falhas.push({ id: inscricao.id, status: resultado.status, motivo: resultado.motivo });
    }
  }

  const agora = new Date().toISOString();
  if (morte.length) {
    await client
      .from("push_subscriptions")
      .update({ ativo: false, ultima_falha_em: agora, ultimo_erro: "endpoint expirado (404/410)" })
      .in("id", morte);
  }
  const ok = inscricoes
    .map((i) => i.id)
    .filter((id) => !morte.includes(id) && !falhas.some((f) => f.id === id));
  if (ok.length) {
    await client
      .from("push_subscriptions")
      .update({ ultimo_sucesso_em: agora, ultimo_erro: null })
      .in("id", ok);
  }
  for (const falha of falhas) {
    await client
      .from("push_subscriptions")
      .update({
        ultima_falha_em: agora,
        ultimo_erro: `${falha.status}: ${falha.motivo}`.slice(0, 400),
      })
      .eq("id", falha.id);
  }

  const estado = enviados === 0 ? "falhou" : enviados === inscricoes.length ? "enviado" : "parcial";
  return { estado, enviados, expiradas: morte.length, falhas: falhas.length };
}
