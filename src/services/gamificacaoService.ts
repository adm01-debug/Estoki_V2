import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { logger } from "@/utils/logger";
import { dataLocalISO } from "@/lib/dataLocal";

export const gamificacaoService = {
  async addXP(userId: string, amount: number, reason: string): Promise<boolean> {
    try {
      const { data: userData, error: userError } = await supabase
        .from("gamificacao_usuarios")
        .select("xp_total, nivel")
        .eq("user_id", userId)
        .single();

      if (userError && userError.code !== "PGRST116") {
        logger.error("Erro ao buscar usuário para XP", userError, { userId });
        return false;
      }

      const currentXP = userData?.xp_total || 0;
      const newXP = currentXP + amount;
      const newLevel = Math.floor(newXP / 1000) + 1;

      const { error: upsertError } = await supabase.from("gamificacao_usuarios").upsert(
        {
          user_id: userId,
          xp_total: newXP,
          nivel: newLevel,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

      if (upsertError) {
        logger.error("Erro ao atualizar XP do usuário", upsertError, { userId, amount });
        return false;
      }

      // F399: a coluna e `descricao` (NOT NULL); `motivo` nao existe. Sem o cast
      // `as any` o typecheck pega qualquer divergencia futura com o schema.
      const { error: historicoError } = await supabase.from("xp_historico").insert({
        user_id: userId,
        quantidade: amount,
        descricao: reason,
        tipo: "xp",
      });

      if (historicoError) {
        // O saldo ja foi persistido: devolver false faria o chamador reaplicar o
        // XP e duplicar o ganho. Registra o furo da trilha e segue.
        logger.error("Erro ao gravar historico de XP", historicoError, { userId, amount });
      }

      return true;
    } catch (error) {
      logger.error("Erro inesperado ao adicionar XP", error, { userId, amount });
      return false;
    }
  },

  async checkConquistas(userId: string): Promise<string[]> {
    try {
      // Conquista fora do teto simplesmente nao existia para o usuario.
      const { linhas: definicoes } = await buscarPaginado((de, ate) =>
        supabase
          .from("conquistas_definicoes")
          .select("*")
          .eq("ativo", true)
          .order("id")
          .range(de, ate)
      );

      const { linhas: obtidas } = await buscarPaginado((de, ate) =>
        supabase
          .from("conquistas_usuarios")
          .select("conquista_id")
          .eq("user_id", userId)
          .order("id")
          .range(de, ate)
      );

      const conquistasObtidas = new Set(obtidas.map((c) => c.conquista_id));
      const novasConquistas: string[] = [];

      const { data: userData } = await supabase
        .from("gamificacao_usuarios")
        .select("*")
        .eq("user_id", userId)
        .single();

      const desbloqueadas: { id: string; nome: string }[] = [];

      for (const def of definicoes || []) {
        if (conquistasObtidas.has(def.id)) continue;

        let conquistou = false;
        const criterio = def.criterio as string;
        if (criterio === "xp" && (userData?.xp_total ?? 0) >= (def.meta ?? 0)) {
          conquistou = true;
        } else if (criterio === "nivel" && (userData?.nivel ?? 0) >= (def.meta ?? 0)) {
          conquistou = true;
        }

        if (conquistou) desbloqueadas.push({ id: def.id, nome: def.nome });
      }

      if (desbloqueadas.length > 0) {
        // F431: um insert em lote, nao um round-trip por conquista.
        const { error } = await supabase
          .from("conquistas_usuarios")
          .insert(desbloqueadas.map(({ id }) => ({ user_id: userId, conquista_id: id })));
        if (error) throw error;
        novasConquistas.push(...desbloqueadas.map(({ nome }) => nome));
      }

      return novasConquistas;
    } catch (error) {
      logger.error("Erro ao verificar conquistas", error, { userId });
      return [];
    }
  },

  async getDesafiosDiarios(userId: string) {
    const today = dataLocalISO();

    const desafiosDoDia = async () => {
      // Desafio do dia fora do teto sumia: a tela dizia "nenhum desafio hoje" com desafio aberto.
      const { linhas } = await buscarPaginado<Record<string, unknown>>(
        (de, ate) =>
          supabase
            .from("desafios_diarios")
            .select("*")
            .eq("data_ativo", today)
            .order("id")
            .range(de, ate) as never
      );
      return linhas;
    };

    let data: Awaited<ReturnType<typeof desafiosDoDia>>;
    try {
      data = await desafiosDoDia();
    } catch (error) {
      logger.error("Erro ao buscar desafios diários", error, { userId });
      // F403: devolver `[]` aqui fazia a tela exibir "nenhum desafio hoje" quando na verdade a
      // consulta falhou. Erro de banco sobe; quem chama trata com `isError` do TanStack Query.
      throw error;
    }

    // Ids conhecidos: `.in()` ja restringe o conjunto, o teto cortaria o progresso em silencio.
    const { data: progresso, error: erroProgresso } = await supabase
      .from("desafios_usuarios")
      .select("*")
      .eq("user_id", userId)
      .in("desafio_id", data?.map((d) => d.id) || []);

    if (erroProgresso) {
      logger.error("Erro ao buscar progresso dos desafios", erroProgresso, { userId });
      throw erroProgresso;
    }

    return (data || []).map((desafio) => ({
      ...desafio,
      progresso: progresso?.find((p) => p.desafio_id === desafio.id),
    }));
  },

  async updateDesafioProgress(
    userId: string,
    desafioId: string,
    progress: number
  ): Promise<boolean> {
    try {
      const { error } = await supabase.from("desafios_usuarios").upsert(
        {
          user_id: userId,
          desafio_id: desafioId,
          progresso: progress,
          concluido: progress >= 100,
          updated_at: new Date().toISOString(),
        } as any,
        { onConflict: "user_id,desafio_id" } as any
      );

      return !error;
    } catch {
      return false;
    }
  },

  async getRanking(limit = 10) {
    const { data, error } = await supabase
      .from("gamificacao_usuarios")
      .select("user_id, xp_total, nivel")
      .order("xp_total", { ascending: false })
      .limit(limit);

    if (error) {
      logger.error("Erro ao buscar ranking de gamificação", error);
      // F403: `[]` fazia o ranking aparecer vazio em vez de erro de carregamento.
      throw error;
    }

    return data || [];
  },
};
