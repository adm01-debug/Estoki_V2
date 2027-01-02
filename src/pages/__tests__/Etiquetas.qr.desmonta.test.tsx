import { describe, it, expect, vi, afterEach } from "vitest";
import { render } from "@testing-library/react";
import { focusManager } from "@tanstack/react-query";

// O QR fica pendente e a tela e desmontada antes de ele responder.
// Sem o guarda de cleanup do useEffect, o setQrUrl dispara
// "ReferenceError: window is not defined" como unhandled rejection
// (foi o que derrubou o deploy da main em 01/01/2027).
const pendente: Array<(v: string) => void> = [];
vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn(
      () =>
        new Promise<string>((resolve) => {
          pendente.push(resolve);
        })
    ),
  },
}));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn(), toasts: [], dismiss: vi.fn() }),
}));

const builder: any = {
  select: () => builder,
  eq: () => builder,
  order: () => builder,
  limit: () =>
    Promise.resolve({
      data: [
        {
          id: "l1",
          numero_lote: "L-001",
          produto_id: "p1",
          quantidade_atual: 5,
          fornecedor: "F",
          data_recebimento: "2026-01-01",
          nf_entrada: null,
          produtos: { nome: "Caneca", sku: "CAN-1" },
        },
      ],
      error: null,
    }),
};
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => builder } }));

describe("Etiquetas — QR gerado depois de desmontar", () => {
  afterEach(() => {
    focusManager.setFocused(undefined);
    pendente.length = 0;
  });

  it("nao emite unhandled rejection quando o QRCode responde apos o unmount", async () => {
    const rejeicoes: unknown[] = [];
    const aoRejeitar = (e: unknown) => rejeicoes.push(e);
    process.on("unhandledRejection", aoRejeitar);

    // com foco no react-query o update de estado chega no microtask
    focusManager.setFocused(false);
    const { default: Etiquetas } = await import("@/pages/Etiquetas");
    const { MemoryRouter } = await import("react-router-dom");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");

    const { unmount } = render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={["/etiquetas"]}>
          <Etiquetas />
        </MemoryRouter>
      </QueryClientProvider>
    );
    await new Promise((r) => setTimeout(r, 100));
    expect(pendente.length).toBeGreaterThan(0);

    unmount();
    delete (globalThis as any).window;
    pendente.shift()?.("data:image/png;base64,xxx");
    await new Promise((r) => setTimeout(r, 200));

    process.off("unhandledRejection", aoRejeitar);
    expect(rejeicoes).toEqual([]);
  });
});
