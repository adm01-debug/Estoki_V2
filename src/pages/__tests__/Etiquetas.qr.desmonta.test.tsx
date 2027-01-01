import { describe, it, expect, vi } from "vitest";
import { render, act, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// QRCode.toDataURL fica pendente: a tela e desmontada antes de ele responder.
// Sem o guarda de cleanup, o setQrUrl emite "ReferenceError: window is not defined"
// como unhandled rejection (o deploy da main caiu em 01/01/2027 por isso).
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

const lotesMock = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => {
      const q = Promise.resolve({ data: [], error: null });
      const resultado = () => (tabela === "lotes" ? lotesMock() : q);
      const encadeado: any = {
        select: () => encadeado,
        eq: () => encadeado,
        order: () => encadeado,
        limit: () => Promise.resolve(resultado()),
      };
      return encadeado;
    },
  },
}));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: any) => <div>{children}</div>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/common/AsyncStates", () => ({ ErrorState: () => null }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import Etiquetas from "../Etiquetas";

describe("Etiquetas — QR gerado depois de desmontar", () => {
  it("nao chama setQrUrl quando o QRCode responde apos o unmount", async () => {
    lotesMock.mockResolvedValue({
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
    });
    const { unmount } = render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <MemoryRouter initialEntries={["/etiquetas?sku=p1"]}>
          <Etiquetas />
        </MemoryRouter>
      </QueryClientProvider>
    );
    await waitFor(() => expect(lotesMock).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 200));
    console.log("TXT", document.body.textContent?.replace(/\s+/g, " ").slice(0, 300));
    await waitFor(() => expect(pendente.length).toBeGreaterThan(0), { timeout: 1500 }).catch(() => {});
    unmount();
    const resolver = pendente.shift()!;
    let erro: unknown = null;
    try {
      await act(async () => {
        resolver("data:image/png;base64,xxx");
        await Promise.resolve();
      });
    } catch (e) {
      erro = e;
    }
    expect(erro).toBeNull();
  });
});
