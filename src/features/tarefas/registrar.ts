/**
 * Liga o módulo `promo-tarefas` ao Estoki (rota de convivência, E077).
 *
 * A cópia vendorizada fala com a tabela `tarefas_kit` — a `public.tarefas` do
 * WMS (picking/putaway/ondas) continua intacta e com o módulo antigo.
 */
import { supabase } from "@/integrations/supabase/client";
import {
  criarFonteTarefas,
  criarPainelTarefas,
  criarFonteDeRegras,
  registrarAdaptadorTarefas,
} from "@/vendor/promo-tarefas";
// Caminho profundo: o índice do kit não exporta estas duas fontes (só as do
// Supabase e o que a tela usa), mas o adaptador as aceita.
import { criarFonteDeRobos } from "@/vendor/promo-tarefas/adapters/supabaseRobosTarefa";
import { criarFonteDeAvisos } from "@/vendor/promo-tarefas/adapters/supabaseModelosAviso";

/** Sistema dono das linhas criadas por esta tela (`tarefas_kit.sistema`). */
export const SISTEMA_TAREFAS = "estoki-v2";

/**
 * O adaptador pede o id de forma sincrônica (não pode ser hook), então a
 * sessão é espelhada aqui: leitura inicial + `onAuthStateChange`. Mesmo
 * vocabulário de `created_by`/`assigned_to` da tabela (`auth.uid()`).
 */
let usuarioId = "";
let registrado = false;

function espelharSessao(): void {
  void supabase.auth.getSession().then(({ data }) => {
    usuarioId = data.session?.user.id ?? "";
  });
  supabase.auth.onAuthStateChange((_evento, sessao) => {
    usuarioId = sessao?.user.id ?? "";
  });
}

export function registrarModuloTarefas(): void {
  if (registrado) return;
  registrado = true;
  espelharSessao();

  const fonte = criarFonteTarefas(supabase, { sistema: SISTEMA_TAREFAS });
  // A-06: o painel (checklist, comentários, anexos, cronômetro) lê a mesma
  // tabela da fonte; sem ele o Sheet fica sem as abas de detalhe.
  registrarAdaptadorTarefas({
    fonte: { ...fonte, painel: criarPainelTarefas(supabase) },
    useUsuarioId: () => usuarioId,
    regras: criarFonteDeRegras(supabase),
    robos: criarFonteDeRobos(supabase),
    avisos: criarFonteDeAvisos(supabase),
    log: { error: (...args: unknown[]) => console.error("[tarefas]", ...args) },
  });
}
