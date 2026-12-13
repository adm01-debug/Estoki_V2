import { useEffect } from "react";
import { CATALOGO } from "./catalogo";
import { pluginRegistry } from "../registry";

/**
 * Registra e ativa os plugins do catalogo uma vez por carga de pagina.
 * `register` recusa duplicado e `activate` e idempotente, entao o StrictMode
 * do React (que monta duas vezes em dev) nao gera erro.
 */
export function PluginHost() {
  useEffect(() => {
    let cancelado = false;
    const iniciar = async () => {
      for (const { plugin } of CATALOGO) {
        const resultado = pluginRegistry.register(plugin);
        if (!resultado.ok && resultado.error !== "já registrado") {
          console.warn(`[plugin] ${plugin.id} recusado: ${resultado.error}`);
        }
      }
      for (const { plugin } of CATALOGO) {
        if (cancelado) return;
        await pluginRegistry.activate(plugin.id);
      }
    };
    void iniciar();
    return () => {
      cancelado = true;
    };
  }, []);

  return null;
}
