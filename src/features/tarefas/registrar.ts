/**
 * Liga o módulo `promo-tarefas` ao Estoki (rota de convivência, E077).
 *
 * A cópia vendorizada fala com a tabela `tarefas_kit` — a `public.tarefas` do
 * WMS (picking/putaway/ondas) continua intacta e com o módulo antigo.
 */
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  criarFonteTarefas,
  criarPainelTarefas,
  criarFonteDeRegras,
  criarFonteDeRobos,
  criarFonteDeAvisos,
  registrarAdaptadorTarefas,
} from "@/vendor/promo-tarefas";

/** Sistema dono das linhas criadas por esta tela (`tarefas_kit.sistema`). */
export const SISTEMA_TAREFAS = "estoki-v2";

let registrado = false;

export function registrarModuloTarefas(): void {
  if (registrado) return;
  registrado = true;

  const fonte = criarFonteTarefas(supabase, { sistema: SISTEMA_TAREFAS });
  // A-06: o painel da tarefa (checklist, comentários, anexos, cronômetro) lê
  // pela mesma tabela da fonte; sem ele o Sheet fica sem as abas de detalhe.
  registrarAdaptadorTarefas({
    fonte: { ...fonte, painel: criarPainelTarefas(supabase) },
    useUsuarioId: () => useAuth().profile?.id ?? "",
    regras: criarFonteDeRegras(supabase),
    robos: criarFonteDeRobos(supabase),
    avisos: criarFonteDeAvisos(supabase),
    log: { error: (...args: unknown[]) => console.error("[tarefas]", ...args) },
  });
}
