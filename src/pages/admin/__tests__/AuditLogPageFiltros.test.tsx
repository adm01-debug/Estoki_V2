import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";
import AuditLogPage from "../AuditLogPage";
import { filtroBuscaAuditoria } from "@/lib/auditoriaFiltros";

const { getAll, useTableExport } = vi.hoisted(() => ({
  getAll: vi.fn(),
  useTableExport: vi.fn(),
}));

vi.mock("@/services/auditService", () => ({ auditService: { getAll, log: vi.fn() } }));
vi.mock("@/hooks/useExport", () => ({ useTableExport }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u-0" } }) }));
vi.mock("@/components/admin/AuditoriaEnterpriseViewer", () => ({
  AuditoriaEnterpriseViewer: () => null,
}));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

const abrir = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter>
        <AuditLogPage />
      </MemoryRouter>
    </QueryClientProvider>
  );

describe("AuditLogPage — filtros", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // O Select do Radix usa ponteiro e rolagem, que o jsdom não tem.
    Element.prototype.hasPointerCapture = () => false;
    Element.prototype.scrollIntoView = () => {};
    getAll.mockResolvedValue({ data: [], count: 0 });
    useTableExport.mockReturnValue({ exportData: vi.fn(), isExporting: false });
  });

  it("tipo de ação filtra a lista no servidor e o arquivo exportado", async () => {
    abrir();
    await userEvent.click(
      screen.getByRole("combobox", { name: /auditoriaFiltros.acao|Tipo de ação/ })
    );
    await userEvent.click(
      await screen.findByRole("option", { name: /auditoriaFiltros.acoes.delete|Exclusão/ })
    );

    await waitFor(() =>
      expect(getAll).toHaveBeenLastCalledWith(
        expect.objectContaining({ action: "delete", page: 1 })
      )
    );
    expect(useTableExport).toHaveBeenLastCalledWith(
      expect.objectContaining({ filters: { action: "delete", entity_type: undefined } })
    );
  });

  it("busca por entidade vai ao servidor e ao arquivo exportado", async () => {
    abrir();
    await userEvent.type(screen.getByRole("textbox"), "produtos");
    await waitFor(() =>
      expect(getAll).toHaveBeenLastCalledWith(expect.objectContaining({ busca: "produtos" }))
    );
    expect(useTableExport).toHaveBeenLastCalledWith(
      expect.objectContaining({ or: filtroBuscaAuditoria("produtos") })
    );
  });
});
