import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

export type IpPermitido = Omit<Tables<"ip_whitelist">, "ip_address"> & { ip_address: string };

/** Teto da consulta: a tela avisa quando bate nele. */
export const LIMITE_IPS = 500;

const IPV4 = /^(\d{1,3})(\.\d{1,3}){3}(\/(\d|[12]\d|3[0-2]))?$/;
const IPV6 = /^[0-9a-fA-F:]+(\/(\d{1,2}|1[01]\d|12[0-8]))?$/;

/** Validacao leve no cliente; o tipo `inet` do banco e a validacao final. */
export function ipValido(texto: string): boolean {
  const ip = texto.trim();
  if (IPV4.test(ip)) {
    return ip
      .split("/")[0]
      .split(".")
      .every((n) => Number(n) <= 255);
  }
  return ip.includes(":") && IPV6.test(ip);
}

export const ipWhitelistService = {
  async listar(): Promise<IpPermitido[]> {
    const { data, error } = await supabase
      .from("ip_whitelist")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(LIMITE_IPS);
    if (error) throw error;
    return (data ?? []).map((r) => ({ ...r, ip_address: String(r.ip_address) }));
  },

  async criar(entrada: { ip: string; descricao?: string; expiraEm?: string }): Promise<void> {
    const { data: auth } = await supabase.auth.getUser();
    const { error } = await supabase.from("ip_whitelist").insert({
      ip_address: entrada.ip.trim(),
      description: entrada.descricao?.trim() || null,
      expires_at: entrada.expiraEm ? new Date(`${entrada.expiraEm}T23:59:59`).toISOString() : null,
      created_by: auth.user?.id ?? null,
    });
    if (error) throw error;
  },

  async alternar(id: string, ativo: boolean): Promise<void> {
    const resultado = await supabase
      .from("ip_whitelist")
      .update({ is_active: ativo })
      .eq("id", id)
      .select("id");
    exigirLinhaAfetada(resultado, "alterar o IP da lista");
  },

  async excluir(id: string): Promise<void> {
    const resultado = await supabase.from("ip_whitelist").delete().eq("id", id).select("id");
    exigirLinhaAfetada(resultado, "excluir o IP da lista");
  },
};
