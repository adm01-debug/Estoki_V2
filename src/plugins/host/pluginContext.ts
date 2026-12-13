import { createContext, useContext } from "react";
import type { PluginContext } from "../sdk";

export const PluginCtx = createContext<PluginContext | null>(null);

export function usePluginContext(): PluginContext {
  const ctx = useContext(PluginCtx);
  if (!ctx) throw new Error("usePluginContext fora do PluginContextProvider");
  return ctx;
}
