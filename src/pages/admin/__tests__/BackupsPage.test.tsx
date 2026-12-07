import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import BackupsPage from "@/pages/admin/BackupsPage";

const { listMock, createMock, downloadMock, assignMock } = vi.hoisted(() => ({
  listMock: vi.fn(),
  createMock: vi.fn(),
  downloadMock: vi.fn(),
  assignMock: vi.fn(),
}));

vi.mock("@/services/backupService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/backupService")>()),
  backupService: {
    listBackups: () => listMock(),
    createBackup: () => createMock(),
    downloadBackup: (nome: string) => downloadMock(nome),
  },
}));

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const arquivo = {
  nome: "backup_2026-12-05.json",
  tamanhoBytes: 165607,
  criadoEm: "2026-12-05T04:05:12Z",
};

function renderPagina() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <BackupsPage />
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

describe("BackupsPage", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("pt-BR");
    listMock.mockReset();
    createMock.mockReset();
    downloadMock.mockReset();
    assignMock.mockReset();
    vi.stubGlobal("location", { ...window.location, assign: assignMock });
  });

  it("lista os arquivos com nome e tamanho", async () => {
    listMock.mockResolvedValue([arquivo]);
    renderPagina();

    expect(await screen.findByText("backup_2026-12-05.json")).toBeInTheDocument();
    expect(screen.getByText("161.7 KB")).toBeInTheDocument();
  });

  it("mostra o estado vazio quando não há backup", async () => {
    listMock.mockResolvedValue([]);
    renderPagina();

    expect(await screen.findByText("Nenhum backup gerado")).toBeInTheDocument();
  });

  it("mostra erro com nova tentativa quando a lista falha", async () => {
    listMock.mockRejectedValueOnce(new Error("sem permissão")).mockResolvedValue([arquivo]);
    renderPagina();

    expect(await screen.findByText(/sem permissão/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Tentar novamente/i }));
    expect(await screen.findByText("backup_2026-12-05.json")).toBeInTheDocument();
  });

  it("gera backup, mostra as contagens e recarrega a lista", async () => {
    listMock.mockResolvedValue([]);
    createMock.mockResolvedValue({
      success: true,
      fileName: "backup_2026-12-07.json",
      tables: ["lotes"],
      counts: { lotes: 3 },
      falhas: [],
      timestamp: "2026-12-07T10:00:00Z",
    });
    renderPagina();
    await screen.findByText("Nenhum backup gerado");

    await userEvent.click(screen.getByRole("button", { name: /Gerar backup agora/i }));

    expect(await screen.findByText("lotes: 3")).toBeInTheDocument();
    await waitFor(() => expect(listMock).toHaveBeenCalledTimes(2));
  });

  it("backup parcial aparece como alerta de aviso, não como sucesso", async () => {
    listMock.mockResolvedValue([]);
    createMock.mockRejectedValue(
      new Error("Backup parcial: o arquivo foi gravado, mas faltam tabelas (lotes: boom)")
    );
    renderPagina();
    await screen.findByText("Nenhum backup gerado");

    await userEvent.click(screen.getByRole("button", { name: /Gerar backup agora/i }));

    expect(await screen.findByText(/faltam tabelas \(lotes: boom\)/)).toBeInTheDocument();
    expect(screen.getByText(/não conta como backup completo/i)).toBeInTheDocument();
    expect(screen.queryByText("Backup gerado com sucesso")).not.toBeInTheDocument();
  });

  it("baixa pelo link assinado", async () => {
    listMock.mockResolvedValue([arquivo]);
    downloadMock.mockResolvedValue("https://x.supabase.co/sign?token=1");
    renderPagina();

    await userEvent.click(await screen.findByRole("button", { name: /Baixar backup_2026-12-05/i }));

    await waitFor(() => expect(downloadMock).toHaveBeenCalledWith("backup_2026-12-05.json"));
    await waitFor(() =>
      expect(assignMock).toHaveBeenCalledWith("https://x.supabase.co/sign?token=1")
    );
  });
});
