/**
 * Configuracoes operacionais (alertas, limiares de estoque e preferencias do
 * usuario) gravadas em `system_settings` por tenant.
 *
 * O F375 achou a tela /configuracoes salvando apenas em localStorage com um
 * `setTimeout` de 500 ms simulando a gravacao: o supervisor configurava o
 * sistema, via "Configuracoes salvas!" e o valor sumia ao trocar de aparelho.
 * O localStorage continua sendo usado como CACHE (para a tela abrir sem piscar
 * e para preferencias puramente visuais), mas a fonte de verdade e o banco.
 */
import { supabase } from "@/integrations/supabase/client";

const CHAVE_LOCAL = "app-configuracoes";

export function lerCacheLocal<T>(): Partial<T> | null {
  if (typeof window === "undefined") return null;
  try {
    const bruto = window.localStorage.getItem(CHAVE_LOCAL);
    return bruto ? (JSON.parse(bruto) as Partial<T>) : null;
  } catch {
    return null;
  }
}

export function gravarCacheLocal(config: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAVE_LOCAL, JSON.stringify(config));
  } catch {
    // localStorage cheio ou bloqueado: o banco ja tem o valor, nao estoura.
  }
}

export async function carregarConfiguracoes<T extends object>(
  chave: string,
  padrao: T
): Promise<{ config: T; origem: "banco" | "cache" | "padrao" }> {
  const cache = lerCacheLocal<Record<string, unknown>>();
  const doCache = cache?.[chave] as Partial<T> | undefined;

  const { data, error } = await supabase
    .from("system_settings")
    .select("value")
    .eq("key", chave)
    .maybeSingle();

  if (error) {
    return doCache
      ? { config: { ...padrao, ...doCache }, origem: "cache" }
      : { config: padrao, origem: "padrao" };
  }

  const valor = (data as { value?: Partial<T> } | null)?.value;
  if (valor && Object.keys(valor).length > 0) {
    return { config: { ...padrao, ...valor }, origem: "banco" };
  }
  return doCache
    ? { config: { ...padrao, ...doCache }, origem: "cache" }
    : { config: padrao, origem: "padrao" };
}

export async function salvarConfiguracoes<T extends object>(
  chave: string,
  config: T
): Promise<void> {
  const { error } = await supabase
    .from("system_settings")
    .upsert({ key: chave, value: config } as never, { onConflict: "tenant_id,key" });
  if (error) throw error;
  gravarCacheLocal({ [chave]: config });
}
