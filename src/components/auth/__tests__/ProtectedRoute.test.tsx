import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const authMock = {
  user: { id: "u1" } as { id: string } | null,
  role: "operador" as "operador" | "supervisor" | "admin" | null,
  loading: false,
  roleLoading: false,
};

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    ...authMock,
    canAccess: (allowed: string[]) => (authMock.role ? allowed.includes(authMock.role) : false),
    refreshProfile: vi.fn(),
  }),
}));

import { ProtectedRoute } from "../ProtectedRoute";

function renderGuard(allowedRoles?: ("operador" | "supervisor" | "admin")[]) {
  return render(
    <MemoryRouter initialEntries={["/interna"]}>
      <Routes>
        <Route path="/auth" element={<div>Tela de login</div>} />
        <Route
          path="/interna"
          element={
            <ProtectedRoute allowedRoles={allowedRoles}>
              <div>Conteudo protegido</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("ProtectedRoute", () => {
  it("libera o conteudo quando o papel esta na lista permitida", () => {
    Object.assign(authMock, { user: { id: "u1" }, role: "operador", loading: false });
    renderGuard(["operador"]);
    expect(screen.getByText("Conteudo protegido")).toBeTruthy();
  });

  it("nega com 'Acesso Negado' quando o papel nao esta na lista", () => {
    Object.assign(authMock, { user: { id: "u1" }, role: "operador", loading: false });
    renderGuard(["admin", "supervisor"]);
    expect(screen.getByText("Acesso Negado")).toBeTruthy();
    expect(screen.queryByText("Conteudo protegido")).toBeNull();
  });

  it("manda para o login com o destino quando nao ha usuario", () => {
    Object.assign(authMock, { user: null, role: null, loading: false });
    renderGuard(["admin"]);
    expect(screen.getByText("Tela de login")).toBeTruthy();
  });
});
