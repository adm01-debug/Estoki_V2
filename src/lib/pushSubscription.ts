/**
 * Registra no servidor a inscricao Web Push do navegador.
 *
 * Antes deste modulo a inscricao morria no browser: `register-sw.ts:subscribeToPush`
 * criava a PushSubscription e nenhum codigo a enviava para lugar nenhum, entao a
 * edge `notification-push` nao tinha destinatario. Aqui a inscricao vira linha em
 * `push_subscriptions` (endpoint + p256dh + auth) via `push-subscribe`.
 */
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { subscribeToPush } from "@/lib/register-sw";

const chaveB64 = (valor: ArrayBuffer | null): string => {
  if (!valor) return "";
  const bytes = new Uint8Array(valor);
  let binario = "";
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function registrar(
  acao: "registrar" | "remover",
  endpoint: string,
  chaves?: { p256dh: string; auth: string }
) {
  const { error } = await supabase.functions.invoke("push-subscribe", {
    body: { acao, endpoint, ...(chaves ? { keys: chaves } : {}) },
  });
  if (error) throw error;
}

/**
 * Pede permissao (se preciso), cria a inscricao e a persiste no servidor.
 * Devolve `false` quando o navegador nao suporta, o usuario nega ou falta a
 * chave VAPID publica — nesses casos nao ha o que registrar.
 */
export async function ativarPushNoNavegador(): Promise<boolean> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return false;
  if (!import.meta.env.VITE_VAPID_PUBLIC_KEY) {
    if (import.meta.env.DEV) logger.debug("Push: VITE_VAPID_PUBLIC_KEY ausente, registro ignorado");
    return false;
  }
  const registration = await navigator.serviceWorker.ready;
  const assinatura = await subscribeToPush(registration);
  if (!assinatura) return false;

  try {
    await registrar("registrar", assinatura.endpoint, {
      p256dh: chaveB64(assinatura.getKey("p256dh")),
      auth: chaveB64(assinatura.getKey("auth")),
    });
    return true;
  } catch (erro) {
    if (import.meta.env.DEV)
      logger.debug("Push: falha ao registrar inscricao", { erro: String(erro) });
    return false;
  }
}

/** Desativa a inscricao no servidor e no navegador (switch "Notificacoes Push" desligado). */
export async function desativarPushNoNavegador(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.ready;
    const assinatura = await registration.pushManager.getSubscription();
    if (!assinatura) return;
    await registrar("remover", assinatura.endpoint);
    await assinatura.unsubscribe();
  } catch (erro) {
    if (import.meta.env.DEV)
      logger.debug("Push: falha ao remover inscricao", { erro: String(erro) });
  }
}
