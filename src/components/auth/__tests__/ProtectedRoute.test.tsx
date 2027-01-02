import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

const authMock = {
  user: { id: "u1" } as { id: string } | null,
  role: "operador" as "operador" | "supervisor" | "admin" | null,
  loading: false,
  roleLoading: false,
};

const exigeSegundoFatorMock = vi.hoisted(() => vi.fn(async () => false));

vi.mock("@/lib/exigeSegundoFator", () => ({
  exigeSegundoFator: exigeSegundoFatorMock,
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    ...authMock,
    canAccess: (allowed: string[]) => (authMock.role ? allowed.includes(authMock.role) : false),
    refreshProfile: vi.fn(),
  }),
}));

import { ProtectedRoute } from "../ProtectedRoute";

function SemPermissaoStub() {
  const location = useLocation();
  const estado = (location.state ?? {}) as { requiredRole?: string; from?: string };
  return (
    <div>
      SEM_PERMISSAO_STUB:{estado.requiredRole}:{estado.from}
    </div>
  );
}

function renderGuard(allowedRoles?: ("operador" | "supervisor" | "admin")[]) {
  return render(
    <MemoryRouter initialEntries={["/interna"]}>
      <Routes>
        <Route path="/auth" element={<div>LOGIN_STUB</div>} />
        <Route path="/2fa" element={<div>TELA_2FA_STUB</div>} />
        <Route path="/unauthorized" element={<SemPermissaoStub />} />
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
  afterEach(() => {
    exigeSegundoFatorMock.mockReset();
    exigeSegundoFatorMock.mockImplementation(async () => false);
  });

  it("libera o conteudo quando o papel esta na lista permitida", async () => {
    Object.assign(authMock, { user: { id: "u1" }, role: "operador", loading: false });
    renderGuard(["operador"]);
    expect(await screen.findByText("CONTEUDO_PROTEGIDO")).toBeTruthy();
  });

  it("manda para /unauthorized com o papel exigido quando o papel nao esta na lista", async () => {
    Object.assign(authMock, { user: { id: "u1" }, role: "operador", loading: false });
    window.history.pushState({}, "", "/interna");
    renderGuard(["admin", "supervisor"]);
    expect(await screen.findByText("SEM_PERMISSAO_STUB:admin, supervisor:/interna")).toBeTruthy();
    expect(screen.queryByText("CONTEUDO_PROTEGIDO")).toBeNull();
    window.history.pushState({}, "", "/");
  });

  it("papel indefinido fica na tela de recurso, sem ir para /unauthorized", async () => {
    Object.assign(authMock, { user: { id: "u1" }, role: null, loading: false });
    renderGuard(["admin"]);
    expect(await screen.findByText("auth.perfilIndefinido.tentarDeNovo")).toBeTruthy();
    expect(screen.queryByText(/SEM_PERMISSAO_STUB/)).toBeNull();
    expect(screen.queryByText("CONTEUDO_PROTEGIDO")).toBeNull();
  });

  it("manda para o login com o destino quando nao ha usuario", () => {
    Object.assign(authMock, { user: null, role: null, loading: false });
    renderGuard(["admin"]);
    expect(screen.getByText("LOGIN_STUB")).toBeTruthy();
  });

  it("manda para /2fa quando o usuario tem segundo fator pendente", async () => {
    Object.assign(authMock, { user: { id: "u1" }, role: "admin", loading: false });
    exigeSegundoFatorMock.mockImplementation(async () => true);
    renderGuard(["admin"]);
    expect(await screen.findByText("TELA_2FA_STUB")).toBeTruthy();
    expect(screen.queryByText("CONTEUDO_PROTEGIDO")).toBeNull();
  });

  it("libera a tela interna quando a sessao ja esta em aal2", async () => {
    Object.assign(authMock, { user: { id: "u1" }, role: "admin", loading: false });
    renderGuard(["admin"]);
    expect(await screen.findByText("CONTEUDO_PROTEGIDO")).toBeTruthy();
    expect(screen.queryByText("TELA_2FA_STUB")).toBeNull();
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

    it("o redirectTo guarda tambem a ancora", () => {
      Object.assign(authMock, { user: null, role: null, loading: false });
      window.history.pushState({}, "", "/relatorios?mes=11#resumo");

      function AuthStub() {
        const location = useLocation();
        return <div>LOGIN_STUB:{location.search}</div>;
      }

      render(
        <MemoryRouter initialEntries={["/relatorios?mes=11#resumo"]}>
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

      const destinoEsperado = encodeURIComponent("/relatorios?mes=11#resumo");
      expect(screen.getByText(`LOGIN_STUB:?redirectTo=${destinoEsperado}`)).toBeTruthy();
    });
  });
});
