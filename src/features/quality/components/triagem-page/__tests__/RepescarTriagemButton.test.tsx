import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: vi.fn() } }));

import { RepescarTriagemButton } from "../RepescarTriagemButton";

const abrir = (
  repescagem: number,
  quantidade_reprovada = 4,
  data_fim: string | null = "2026-12-27"
) =>
  render(
    <RepescarTriagemButton
      item={{ id: "t1", repescagem, quantidade_reprovada, data_fim }}
      onAberta={vi.fn()}
    />
  );

describe("RepescarTriagemButton", () => {
  it("antes do limite oferece a repescagem", () => {
    abrir(3);
    expect(screen.getByRole("button", { name: /triagemConclusao.repescar/ })).toBeInTheDocument();
    expect(screen.queryByText("triagemConclusao.limiteRepescagens")).toBeNull();
  });

  it("reprovada na última repescagem: diz que o caso é de Compras", () => {
    abrir(4);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("triagemConclusao.limiteRepescagens")).toBeInTheDocument();
  });

  it("última repescagem aprovada ou ainda aberta não mostra nada", () => {
    const { container, unmount } = abrir(4, 0);
    expect(container).toBeEmptyDOMElement();
    unmount();
    expect(abrir(4, 4, null).container).toBeEmptyDOMElement();
  });
});
