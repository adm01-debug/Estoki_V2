import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { dataLocalISO } from "@/lib/dataLocal";

interface StreakUsuario {
  id: string;
  user_id: string;
  streak_atual: number;
  streak_recorde: number;
  ultimo_checkin: string | null;
  xp_bonus_coletado: number;
}

interface StreakHistorico {
  data: string;
  xp_ganho: number;
}

interface StreakBonus {
  dias: number;
  xpBonus: number;
  titulo: string;
}

// Espelha exatamente o CASE de public.registrar_checkin_diario (o XP de verdade e creditado
// por essa RPC). A versao anterior prometia 50/100/200/500/1500 XP e um multiplicador
// inexistente: a tela anunciava ate 15x o que o banco pagava (F342).

export const STREAK_BONUSES: StreakBonus[] = [
  { dias: 3, xpBonus: 10, titulo: "Iniciante Dedicado" },
  { dias: 5, xpBonus: 10, titulo: "Trabalhador Consistente" },
  { dias: 7, xpBonus: 25, titulo: "Semana Perfeita" },
  { dias: 14, xpBonus: 50, titulo: "Quinzena de Ouro" },
  { dias: 30, xpBonus: 100, titulo: "Mestre da Consistência" },
];

export function useStreaks() {
  const { user } = useAuth();
  const [streak, setStreak] = useState<StreakUsuario | null>(null);
  const [historico, setHistorico] = useState<StreakHistorico[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStreak = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("streaks_usuarios")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      setStreak(data ?? null);

      const { data: historicoData } = await supabase
        .from("streaks_historico")
        .select("data, xp_ganho")
        .eq("user_id", user.id)
        .order("data", { ascending: false })
        .limit(30);

      setHistorico(historicoData || []);
    } catch (error) {
      if (import.meta.env.DEV) console.error("Erro ao carregar streak:", error);
      // Sem isso uma falha de RLS/rede aparecia como streak zerado, como se o operador
      // tivesse perdido a sequencia (F341).
      setError(error instanceof Error ? error.message : "Falha ao carregar streak");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchStreak();
  }, [fetchStreak]);

  const registrarCheckin = useCallback(async () => {
    if (!user?.id) return null;

    try {
      const { data, error } = await supabase.rpc("registrar_checkin_diario", {
        p_user_id: user.id,
      });

      if (error) throw error;

      await fetchStreak();

      return data;
    } catch (error) {
      if (import.meta.env.DEV) console.error("Erro ao registrar check-in:", error);
      return null;
    }
  }, [user?.id, fetchStreak]);

  const getBonusAtual = useCallback(() => {
    if (!streak) return null;
    return [...STREAK_BONUSES].reverse().find((b) => b.dias <= streak.streak_atual);
  }, [streak]);

  const getProximoBonus = useCallback(() => {
    if (!streak) return STREAK_BONUSES[0];
    return STREAK_BONUSES.find((b) => b.dias > streak.streak_atual);
  }, [streak]);

  const getProgressoParaProximo = useCallback(() => {
    if (!streak) return 0;
    const bonusAtual = getBonusAtual();
    const proximoBonus = getProximoBonus();

    if (!proximoBonus) return 100;

    const inicio = bonusAtual?.dias || 0;
    const fim = proximoBonus.dias;
    const atual = streak.streak_atual;

    return ((atual - inicio) / (fim - inicio)) * 100;
  }, [streak, getBonusAtual, getProximoBonus]);

  // Check if user checked in today
  const checkedInToday = streak?.ultimo_checkin === dataLocalISO();

  return {
    streak,
    historico,
    loading,
    error,
    registrarCheckin,
    refetch: fetchStreak,
    streakAtual: streak?.streak_atual || 0,
    streakRecorde: streak?.streak_recorde || 0,
    bonusAtual: getBonusAtual(),
    proximoBonus: getProximoBonus(),
    progressoParaProximo: getProgressoParaProximo(),
    checkedInToday,
    STREAK_BONUSES,
  };
}

export default useStreaks;
