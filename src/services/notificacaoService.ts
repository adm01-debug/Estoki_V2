import { supabase } from "@/integrations/supabase/client";

export const notificacaoService = {
  async listar(userId: string, unreadOnly = false) {
    let query = supabase
      .from("notificacoes")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(500);
    if (unreadOnly) query = query.eq("lida", false);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async marcarComoLida(id: string) {
    const resultado = await supabase
      .from("notificacoes")
      .update({ lida: true })
      .eq("id", id)
      .select("id");
    if (resultado.error) return false;
    // 0 linhas = notificação de outro usuário ou já removida; a tela não pode dizer "lida".
    return (resultado.data ?? []).length > 0;
  },

  async marcarTodasComoLidas(userId: string) {
    const { error } = await supabase
      .from("notificacoes")
      .update({ lida: true })
      .eq("user_id", userId)
      .eq("lida", false)
      .select("id");
    // Sem não lidas o resultado é vazio e isso é normal: aqui só o erro importa.
    if (error) throw error;
  },

  async criar(notification: {
    user_id?: string;
    tipo: string;
    titulo: string;
    mensagem?: string;
    /** Metadados livres — não persistidos: a tabela não possui coluna `data`. */
    data?: unknown;
  }) {
    const { mensagem, data: _metadata, ...rest } = notification;
    const payload = { ...rest, mensagem: mensagem ?? "" };
    const { data, error } = await supabase.from("notificacoes").insert([payload]).select().single();
    if (error) throw error;
    return data;
  },

  async getQuantidadeNaoLidas(userId: string) {
    const { count, error } = await supabase
      .from("notificacoes")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("lida", false);
    if (error) throw error;
    return count || 0;
  },
};
