import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { RoleRoute } from "../RoleRoute";

type AppRole = "operador" | "supervisor" | "admin";

const estadoAuth = {
  user: null as { id: string } | null,
  role: null as AppRole | null,
  loading: false,
  roleLoading: false,
};

const exigeSegundoFatorMock = vi.hoisted(() => vi.fn(async () => false));

vi.mock("@/lib/exigeSegundoFator", () => ({
  exigeSegundoFator: exigeSegundoFatorMock,
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    ...estadoAuth,
    canAccess: (permitidos: AppRole[]) =>
      estadoAuth.role !== null && permitidos.includes(estadoAuth.role),
    refreshProfile: vi.fn(),
  }),
}));

function renderizar() {
  return render(
    <MemoryRouter initialEntries={["/categorias"]}>
      <Routes>
        <Route path="unauthorized" element={<p data-testid="sem-permissao" />} />
        <Route element={<RoleRoute allowedRoles={["admin", "supervisor"]} />}>
          <Route path="categorias" element={<p data-testid="rota-filha" />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe("RoleRoute", () => {
  beforeEach(() => {
    estadoAuth.user = { id: "u-1" };
    estadoAuth.role = null;
    estadoAuth.loading = false;
    estadoAuth.roleLoading = false;
  });

  it("mostra carregamento enquanto o papel ainda nao chegou, sem renderizar a rota filha", () => {
    estadoAuth.roleLoading = true;
    const { container } = renderizar();

    expect(screen.queryByTestId("rota-filha")).toBeNull();
    expect(screen.queryByTestId("sem-permissao")).toBeNull();
    expect(container.querySelector(".animate-spin")).not.toBeNull();
  });

  it("manda para /unauthorized quando o papel nao esta na lista permitida", async () => {
    estadoAuth.role = "operador";
    renderizar();

    expect(await screen.findByTestId("sem-permissao")).toBeInTheDocument();
    expect(screen.queryByTestId("rota-filha")).toBeNull();
  });

  it("renderiza a rota filha quando o papel esta na lista permitida", async () => {
    estadoAuth.role = "supervisor";
    renderizar();

    expect(await screen.findByTestId("rota-filha")).toBeInTheDocument();
    expect(screen.queryByTestId("sem-permissao")).toBeNull();
  });
});
