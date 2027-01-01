import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import "@/i18n";
import { TriagemHeaderCard } from "../TriagemHeaderCard";

function renderCard(props: Partial<Parameters<typeof TriagemHeaderCard>[0]> = {}) {
  const onZerar = vi.fn();
  render(
    <MemoryRouter>
      <TriagemHeaderCard
        quantidadeTotal={100}
        formattedTime="02:00"
        isRunning
        onPausar={() => undefined}
        onIniciar={() => undefined}
        onZerar={onZerar}
        {...props}
      />
    </MemoryRouter>
  );
  return { onZerar };
}

describe("TriagemHeaderCard ? zerar cronometro", () => {
  it("mostra o botao de zerar e chama o handler", async () => {
    const { onZerar } = renderCard();
    const botao = screen.getByRole("button", { name: /reset stopwatch/i });
    await userEvent.click(botao);
    expect(onZerar).toHaveBeenCalledTimes(1);
  });

  it("nao mostra o botao quando a tela nao oferece a acao", () => {
    renderCard({ onZerar: undefined });
    expect(screen.queryByRole("button", { name: /reset stopwatch/i })).not.toBeInTheDocument();
  });
});
