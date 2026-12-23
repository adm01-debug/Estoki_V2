import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

// F692: a policy de INSERT do bucket triagem-fotos exige que a primeira pasta do
// caminho seja o id do usuario. O teste monta o dialogo, captura a assinatura e
// verifica o caminho que chega ao storage.

const upload = vi.fn(async () => ({ data: { path: "ok" }, error: null }));
const createSignedUrl = vi.fn(async () => ({
  data: { signedUrl: "https://exemplo/assinado.png" },
  error: null,
}));
const updateEq = vi.fn(async () => ({ data: [{ id: "rec-1" }], error: null }));
const update = vi.fn(() => ({ eq: () => ({ select: updateEq }) }));
const toastSuccess = vi.fn();
const toastError = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: "user-123" } }, error: null }) },
    storage: { from: () => ({ upload, createSignedUrl }) },
    from: () => ({ update }),
  },
}));

vi.mock("sonner", () => ({ toast: { success: toastSuccess, error: toastError } }));

vi.mock("../AssinaturaDigital", () => ({
  AssinaturaDigital: ({ onSave }: { onSave: (b64: string) => void }) => (
    <button type="button" onClick={() => onSave("data:image/png;base64,AAAA")}>
      desenhar
    </button>
  ),
}));

import { AssinaturaConferenciaDialog } from "../AssinaturaConferenciaDialog";

describe("AssinaturaConferenciaDialog — caminho do upload (F692)", () => {
  it("grava a assinatura dentro da pasta do usuario logado", async () => {
    render(<AssinaturaConferenciaDialog recebimentoId="rec-1" />);

    screen.getByRole("button", { name: /assinar confer/i }).click();
    const desenhar = await screen.findByRole("button", { name: "desenhar" });
    desenhar.click();

    await waitFor(() => expect(upload).toHaveBeenCalledTimes(1));
    const caminho = upload.mock.calls[0][0] as string;
    expect(caminho.startsWith("user-123/assinaturas/rec-1-")).toBe(true);
    expect(caminho.endsWith(".png")).toBe(true);
    expect(toastError).not.toHaveBeenCalled();
  });
});
