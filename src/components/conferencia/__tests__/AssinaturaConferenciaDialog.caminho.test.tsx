import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

// F692: a policy de INSERT do bucket triagem-fotos exige que a primeira pasta do
// caminho seja o id do usuario. O teste monta o dialogo, captura a assinatura e
// verifica o caminho que chega ao storage.

// vi.mock e elevado para o topo do arquivo, entao os spies precisam de vi.hoisted.
const m = vi.hoisted(() => ({
  upload: vi.fn(async () => ({ data: { path: "ok" }, error: null })),
  createSignedUrl: vi.fn(async () => ({
    data: { signedUrl: "https://exemplo/assinado.png" },
    error: null,
  })),
  updateEq: vi.fn(async () => ({ data: [{ id: "rec-1" }], error: null })),
  update: vi.fn(() => ({ eq: () => ({ select: m.updateEq }) })),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: "user-123" } }, error: null }) },
    storage: { from: () => ({ upload: m.upload, createSignedUrl: m.createSignedUrl }) },
    from: () => ({ update: m.update }),
  },
}));

vi.mock("sonner", () => ({ toast: { success: m.toastSuccess, error: m.toastError } }));

vi.mock("../AssinaturaDigital", () => ({
  AssinaturaDigital: ({ onSave }: { onSave: (b64: string) => void }) => (
    <button type="button" onClick={() => onSave("data:image/png;base64,AAAA")}>
      desenhar
    </button>
  ),
}));

import { AssinaturaConferenciaDialog } from "../AssinaturaConferenciaDialog";

describe("AssinaturaConferenciaDialog — caminho do upload (F692)", () => {
  beforeEach(() => {
    m.upload.mockClear();
    m.toastError.mockClear();
  });

  it("grava a assinatura dentro da pasta do usuario logado", async () => {
    render(<AssinaturaConferenciaDialog recebimentoId="rec-1" />);

    screen.getByRole("button", { name: /assinar confer/i }).click();
    const desenhar = await screen.findByRole("button", { name: "desenhar" });
    desenhar.click();

    await waitFor(() => expect(m.upload).toHaveBeenCalledTimes(1));
    const caminho = m.upload.mock.calls[0][0] as string;
    expect(caminho.startsWith("user-123/assinaturas/rec-1-")).toBe(true);
    expect(caminho.endsWith(".png")).toBe(true);
    expect(m.toastError).not.toHaveBeenCalled();
  });
});
