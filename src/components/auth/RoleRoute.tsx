import { Outlet } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import type { AppRole } from "@/services/authService";

interface RoleRouteProps {
  allowedRoles: AppRole[];
}

/**
 * Guard de papel para rota-pai: usar como `element` de um `<Route>` sem `path`
 * para exigir papel de um grupo inteiro de rotas filhas, em vez de repetir
 * `<ProtectedRoute>` dentro do `element` de cada rota.
 *
 * Nao duplica a decisao de acesso: delega a `ProtectedRoute`, que ja trata
 * sessao ausente (redirect para /auth), carregamento (`loading` e `roleLoading`,
 * com spinner) e papel insuficiente (redirect para /unauthorized).
 */
export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <Outlet />
    </ProtectedRoute>
  );
}
