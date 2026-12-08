import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PageViewTracker } from "../PageViewTracker";

const gtag = vi.fn();

function TelaComNavegacao() {
  const navegar = useNavigate();
  return <button onClick={() => navegar("/produtos?page=2")}>ir</button>;
}

describe("PageViewTracker", () => {
  beforeEach(() => {
    gtag.mockReset();
    (window as unknown as { gtag?: unknown }).gtag = gtag;
  });

  it("envia page_view na entrada e a cada troca de rota", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <PageViewTracker />
        <Routes>
          <Route path="/" element={<TelaComNavegacao />} />
          <Route path="/produtos" element={<div>produtos</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(gtag).toHaveBeenCalledWith("event", "page_view", { page_path: "/" });

    await userEvent.click(screen.getByRole("button", { name: "ir" }));

    expect(gtag).toHaveBeenCalledWith("event", "page_view", { page_path: "/produtos?page=2" });
  });

  it("nao quebra quando o GA4 nao esta configurado", () => {
    delete (window as unknown as { gtag?: unknown }).gtag;
    render(
      <MemoryRouter initialEntries={["/"]}>
        <PageViewTracker />
        <Routes>
          <Route path="/" element={<div>inicio</div>} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("inicio")).toBeInTheDocument();
  });
});
