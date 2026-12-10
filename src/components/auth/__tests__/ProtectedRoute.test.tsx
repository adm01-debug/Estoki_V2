import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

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
        <Route path="/auth" element={<div>LOGIN_STUB</div>} />
        <Route
          path="/interna"
          element={
            <ProtectedRoute allowedRoles={allowedRoles}>
              <div>CONTEUDO_PROTEGIDO</div>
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
    expect(screen.getByText("CONTEUDO_PROTEGIDO")).toBeTruthy();
  });

  it("nega com 'Acesso Negado' quando o papel nao esta na lista", () => {
    Object.assign(authMock, { user: { id: "u1" }, role: "operador", loading: false });
    renderGuard(["admin", "supervisor"]);
    expect(screen.getByText("Acesso Negado")).toBeTruthy();
    expect(screen.queryByText("CONTEUDO_PROTEGIDO")).toBeNull();
  });

  it("manda para o login com o destino quando nao ha usuario", () => {
    Object.assign(authMock, { user: null, role: null, loading: false });
    renderGuard(["admin"]);
    expect(screen.getByText("LOGIN_STUB")).toBeTruthy();
  });

  describe("U-156: preserva o destino (redirectTo) ao exigir login", () => {
    afterEach(() => {
      window.history.pushState({}, "", "/");
    });

    it("sem rota previa, redireciona para /auth com redirectTo da raiz", () => {
      Object.assign(authMock, { user: null, role: null, loading: false });
      window.history.pushState({}, "", "/");
      render(
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/auth" element={<div>LOGIN_STUB</div>} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <div>CONTEUDO_PROTEGIDO</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      );
      expect(screen.getByText("LOGIN_STUB")).toBeTruthy();
    });

    it("vindo de uma rota especifica, o redirectTo carrega o pathname e a query certos", () => {
      Object.assign(authMock, { user: null, role: null, loading: false });
      window.history.pushState({}, "", "/relatorios?mes=11");

      function AuthStub() {
        const location = useLocation();
        return <div>LOGIN_STUB:{location.search}</div>;
      }

      render(
        <MemoryRouter initialEntries={["/relatorios?mes=11"]}>
          <Routes>
            <Route path="/auth" element={<AuthStub />} />
            <Route
              path="/relatorios"
              element={
                <ProtectedRoute>
                  <div>CONTEUDO_PROTEGIDO</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      );

      const destinoEsperado = encodeURIComponent("/relatorios?mes=11");
      expect(screen.getByText(`LOGIN_STUB:?redirectTo=${destinoEsperado}`)).toBeTruthy();
    });
  });
});
