import { beforeAll, describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Hub from "../Hub";
import i18n from "@/i18n";

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));

beforeAll(() => i18n.changeLanguage("pt-BR"));

describe("Hub sem cadastro de unidades", () => {
  it("diz que nao ha dado, sem unidade nem horario de sincronizacao inventados", () => {
    const { container } = render(<Hub />);
    expect(screen.getByText("Nenhuma unidade cadastrada.")).toBeTruthy();
    expect(container.textContent).not.toMatch(/Filial|Matriz|atrás|online|offline/);
  });
});
