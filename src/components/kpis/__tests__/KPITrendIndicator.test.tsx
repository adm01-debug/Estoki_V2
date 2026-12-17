import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { KPITrendIndicator } from "../KPITrendIndicator";

describe("KPITrendIndicator", () => {
  it("pinta alta como ganho no KPI normal", () => {
    const { container } = render(<KPITrendIndicator trend="up" value={4.2} />);
    expect(container.firstElementChild?.className).toContain("text-success");
    expect(container.textContent).toContain("+4.2%");
  });

  it("pinta alta como alerta quando menor e melhor", () => {
    const { container } = render(<KPITrendIndicator trend="up" value={4.2} invertido />);
    expect(container.firstElementChild?.className).toContain("text-destructive");
  });

  it("pinta queda como ganho quando menor e melhor", () => {
    const { container } = render(<KPITrendIndicator trend="down" value={3} invertido />);
    expect(container.firstElementChild?.className).toContain("text-success");
  });

  it("mostra estado parado sem cor de alerta", () => {
    const { container } = render(<KPITrendIndicator trend="stable" value={0} />);
    expect(container.firstElementChild?.className).toContain("text-muted-foreground");
  });
});
