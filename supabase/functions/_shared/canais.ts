/**
 * Saída de SMS (Twilio) e WhatsApp (Cloud API da Meta).
 *
 * Só envia com o provedor configurado nos secrets; sem eles a resposta é `nao_configurado` e nada
 * sai. Não há nova tentativa automática: repetir um envio que o provedor aceitou manda duas vezes.
 */
import { validarTelefone } from "./documentos.ts";
import { ErroExterno, fetchExternoJson } from "./fetch-resiliente.ts";

type Env = (nome: string) => string | undefined;

export interface MensagemExterna {
  telefone?: string;
  texto: string;
  /** WhatsApp: modelo aprovado pela Meta. Texto livre só chega a quem escreveu nas últimas 24 h. */
  modelo?: string;
  componentes?: Record<string, unknown>[];
}

export interface ResultadoCanal {
  estado: "enviado" | "nao_configurado" | "sem_telefone" | "falhou";
  provedor_id: string | null;
}

const parou = (estado: ResultadoCanal["estado"]): ResultadoCanal => ({ estado, provedor_id: null });

/** Número brasileiro com ou sem +55, sem o `+`. */
export function telefoneInternacional(bruto: string | undefined): string | null {
  const digitos = (bruto ?? "").replace(/\D/g, "");
  const local = digitos.length > 11 && digitos.startsWith("55") ? digitos.slice(2) : digitos;
  const { valido, normalizado } = validarTelefone(local);
  return valido ? `55${normalizado}` : null;
}

async function enviar(canal: string, chamada: () => Promise<string | undefined>) {
  try {
    return { estado: "enviado", provedor_id: (await chamada()) ?? null } as ResultadoCanal;
  } catch (e) {
    // O corpo do erro do provedor repete o número do destinatário: só o status vai para o log.
    const status = e instanceof ErroExterno ? e.status : "sem status";
    console.error(`[canais] ${canal} falhou: ${status}`);
    return parou("falhou");
  }
}

export async function enviarSms(m: MensagemExterna, env: Env): Promise<ResultadoCanal> {
  const conta = env("TWILIO_ACCOUNT_SID");
  const token = env("TWILIO_AUTH_TOKEN");
  const remetente = env("TWILIO_PHONE_NUMBER");
  if (!conta || !token || !remetente) return parou("nao_configurado");
  const telefone = telefoneInternacional(m.telefone);
  if (!telefone) return parou("sem_telefone");

  return await enviar("sms", async () => {
    const dados = await fetchExternoJson<{ sid?: string }>(
      `https://api.twilio.com/2010-04-01/Accounts/${conta}/Messages.json`,
      {
        servico: "twilio",
        method: "POST",
        headers: { Authorization: `Basic ${btoa(`${conta}:${token}`)}` },
        body: new URLSearchParams({ To: `+${telefone}`, From: remetente, Body: m.texto }),
      },
    );
    return dados.sid;
  });
}

export async function enviarWhatsapp(m: MensagemExterna, env: Env): Promise<ResultadoCanal> {
  const token = env("WHATSAPP_TOKEN");
  const numeroId = env("WHATSAPP_PHONE_ID");
  if (!token || !numeroId) return parou("nao_configurado");
  const telefone = telefoneInternacional(m.telefone);
  if (!telefone) return parou("sem_telefone");

  const conteudo = m.modelo
    ? {
      type: "template",
      template: {
        name: m.modelo,
        language: { code: "pt_BR" },
        components: m.componentes ?? [],
      },
    }
    : { type: "text", text: { body: m.texto } };

  return await enviar("whatsapp", async () => {
    const dados = await fetchExternoJson<{ messages?: { id: string }[] }>(
      `https://graph.facebook.com/${env("WHATSAPP_API_VERSION") ?? "v26.0"}/${numeroId}/messages`,
      {
        servico: "whatsapp",
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", to: telefone, ...conteudo }),
      },
    );
    return dados.messages?.[0]?.id;
  });
}
