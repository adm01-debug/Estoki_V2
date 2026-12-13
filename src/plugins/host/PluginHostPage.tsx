import { createElement, isValidElement, type ComponentType, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { pluginRegistry } from "../registry";
import type { EstokiPlugin } from "../sdk";

import { normalizarRota } from "./rotas";

/**
 * Shell das rotas de plugin: `/plugins/:pluginId/<rota declarada>`.
 *
 * Uma unica `<Route>` no App resolve todos os plugins. Montar `<Route>`
 * dinamico dentro de `<Routes>` nao funciona no React Router v6 (ele so aceita
 * `<Route>`/`<Fragment>` como filho direto), e gerar as rotas no render do App
 * tambem nao reagiria a ativacao/desativacao de plugin.
 */
export function PluginHostPage() {
  const { pluginId = "", "*": splat = "" } = useParams();

  const plugin: EstokiPlugin | undefined = pluginRegistry.active().find((p) => p.id === pluginId);

  if (!plugin) {
    return (
      <AvisoDePlugin
        titulo="Plugin nao encontrado"
        detalhe={`"${pluginId}" nao esta instalado ou nao foi ativado.`}
      />
    );
  }

  const rota = (plugin.routes ?? []).find((r) => normalizarRota(r.path) === normalizarRota(splat));
  if (!rota) {
    return (
      <AvisoDePlugin
        titulo="Rota nao declarada"
        detalhe={`O plugin "${plugin.name}" nao declara a rota "/${splat}".`}
      />
    );
  }

  void canAccess; // a checagem de papel fica no ProtectedRoute, que tambem cobre 2FA
  return (
    <ProtectedRoute allowedRoles={rota.requiresRole ? [rota.requiresRole] : undefined}>
      {renderElemento(rota.element)}
    </ProtectedRoute>
  );
}

function renderElemento(elemento: ReactNode | ComponentType): ReactNode {
  return isValidElement(elemento) ? elemento : createElement(elemento as ComponentType);
}

function AvisoDePlugin({ titulo, detalhe }: { titulo: string; detalhe: string }) {
  return (
    <div className="mx-auto max-w-xl space-y-2 p-6 text-center">
      <h1 className="text-xl font-semibold">{titulo}</h1>
      <p className="text-sm text-muted-foreground">{detalhe}</p>
    </div>
  );
}
