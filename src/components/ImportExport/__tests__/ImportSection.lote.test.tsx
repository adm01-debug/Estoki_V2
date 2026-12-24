import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ImportSection } from "../ImportSection";
import { supabase } from "@/integrations/supabase/client";

const rows = [
  { numero_lote: "L-1", produto_sku: "SKU-A", quantidade_inicial: "5" },
  { numero_lote: "L-2", produto_sku: "SKU-B", quantidade_inicial: "3" },
  { numero_lote: "L-3", produto_sku: "SKU-INEXISTENTE", quantidade_inicial: "1" },
];

vi.mock("papaparse", () => ({
  default: {
    parse: (_file: unknown, opts: { complete: (r: unknown) => void }) =>
      opts.complete({ data: rows }),
    unparse: () => "",
  },
}));

const inserts: { table: string; linhas: unknown[] }[] = [];
const inArgs: { table: string; column: string; values: string[] }[] = [];

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn((table: string) => {
      const builder: Record<string, any> = {};
      const self = () => builder;
      builder.select = vi.fn(self);
      builder.eq = vi.fn(self);
      // F068: o mapa sku -> id agora usa leitura paginada (.order().range()).
      builder.order = vi.fn(self);
      builder.range = vi.fn(self);
      builder.in = vi.fn((column: string, values: string[]) => {
        inArgs.push({ table, column, values });
        return builder;
      });
      builder.insert = vi.fn((linhas: unknown) => {
        inserts.push({ table, linhas: Array.isArray(linhas) ? linhas : [linhas] });
        return Promise.resolve({ error: null });
      });
      builder.then = (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) =>
        Promise.resolve({
          data:
            table === "produtos"
              ? [
                  { id: "prod-a", sku: "SKU-A" },
                  { id: "prod-b", sku: "SKU-B" },
                ]
              : [],
          error: null,
        }).then(ok, bad);
      return builder;
    }),
  },
}));

describe("ImportSection — importacao em lote (F239)", () => {
  beforeEach(() => {
    inserts.length = 0;
    inArgs.length = 0;
    vi.clearAllMocks();
  });

  it("manda um unico INSERT com todas as linhas validas e resolve os SKUs numa consulta so", async () => {
    const user = userEvent.setup();
    const { container } = render(<ImportSection />);

    await user.click(screen.getByText("Lotes"));
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(["numero_lote,produto_sku"], "lotes.csv", { type: "text/csv" });
    await user.upload(input, file);

    await waitFor(() => expect(inserts.length).toBe(1));

    // Uma consulta para todos os SKUs, nao uma por linha.
    expect(inArgs).toHaveLength(1);
    expect(inArgs[0]).toMatchObject({ table: "produtos", column: "sku" });
    expect([...inArgs[0].values].sort()).toEqual(["SKU-A", "SKU-B", "SKU-INEXISTENTE"]);

    // Um INSERT com as 2 linhas cujo SKU existe; a terceira vira erro de linha.
    expect(inserts[0].table).toBe("lotes");
    expect(inserts[0].linhas).toHaveLength(2);
    expect(inserts[0].linhas[0]).toMatchObject({
      numero_lote: "L-1",
      produto_id: "prod-a",
      quantidade_inicial: 5,
      quantidade_atual: 5,
    });
    await screen.findByText(/1 importado|importados/i);
  });
});
