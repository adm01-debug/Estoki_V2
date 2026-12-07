/**
 * Le a preferencia do operador para notificacao do navegador.
 *
 * O switch "Notificacoes Push" da tela /configuracoes grava
 * `alertas.notificacaoPush` em `system_settings` (chave `operador`), mas nada lia o
 * valor de volta: desligar o interruptor nao parava nada (V16). Aqui o valor vira
 * estado, com o cache local pintando na hora e o banco sobrepondo quando responde,
 * o mesmo padrao de `carregarConfiguracoes`.
 *
 * Padrao `true`: quem ja concedeu a permissao do navegador continua recebendo, e so
 * deixa de receber quando desliga de proposito.
 */
import { useEffect, useState } from "react";
import { lerCacheLocal } from "@/lib/configuracoesOperador";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";

const CHAVE_BANCO = "operador";

interface ComAlertas {
  alertas?: { notificacaoPush?: boolean };
}

function doCache(): boolean | null {
  const local = lerCacheLocal<Record<string, ComAlertas>>();
  const valor = local?.[CHAVE_BANCO]?.alertas?.notificacaoPush;
  return typeof valor === "boolean" ? valor : null;
}

export function useNotificacaoPushAtiva(): boolean {
  const [ativa, setAtiva] = useState<boolean>(() => doCache() ?? true);

  useEffect(() => {
    let cancelado = false;

    const recarregar = () => {
      const cache = doCache();
      if (cache !== null && !cancelado) setAtiva(cache);
    };

    void (async () => {
      const { data, error } = await supabase
        .from("system_settings")
        .select("value")
        .eq("key", CHAVE_BANCO)
        .maybeSingle();

      if (cancelado) return;
      if (error) {
        if (import.meta.env.DEV)
          logger.debug("Preferencia de push: sem banco, usa cache", { erro: error.message });
        return;
      }
      const valor = (data as { value?: ComAlertas } | null)?.value?.alertas?.notificacaoPush;
      if (typeof valor === "boolean") setAtiva(valor);
    })();

    // A tela de configuracoes grava o cache local ao salvar; o evento avisa este hook.
    window.addEventListener("configuracoes:alteradas", recarregar);
    return () => {
      cancelado = true;
      window.removeEventListener("configuracoes:alteradas", recarregar);
    };
  }, []);

  return ativa;
}
