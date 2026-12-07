import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CronHttpBadge, cronHttpFalhando, type CronHttp } from "../CronHttpBadge";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (chave: string, vars?: Record<string, unknown>) =>
      vars ? `${chave}|${JSON.stringify(vars)}` : chave,
  }),
}));

const http = (extra: Partial<CronHttp>): CronHttp => ({
  ultimo_status: 200,
  ultimo_em: "2026-12-07T01:30:00Z",
  ultimo_erro: null,
  falhas: 0,
  execucoes: 12,
  ...extra,
});

describe("CronHttpBadge", () => {
  it("trata 4xx/5xx e ausência de resposta como falha, 2xx como ok", () => {
    expect(cronHttpFalhando(http({ ultimo_status: 500 }))).toBe(true);
    expect(cronHttpFalhando(http({ ultimo_status: 401 }))).toBe(true);
    expect(cronHttpFalhando(http({ ultimo_status: 0 }))).toBe(true);
    expect(cronHttpFalhando(http({ ultimo_status: 200 }))).toBe(false);
    expect(cronHttpFalhando(null)).toBe(false);
  });

  it("avisa quando não há retorno HTTP medido", () => {
    render(<CronHttpBadge http={null} />);
    expect(screen.getByText("automacoes.http.semDado")).toBeInTheDocument();
  });

  it("mostra o erro da edge quando a última execução falhou", () => {
    render(
      <CronHttpBadge http={http({ ultimo_status: 401, falhas: 3, ultimo_erro: "Unauthorized" })} />
    );
    expect(screen.getByText('automacoes.http.codigo|{"codigo":401}')).toBeInTheDocument();
    expect(screen.getByText("Unauthorized")).toBeInTheDocument();
  });

  it("marca como recuperado quando houve falha mas a última voltou 200", () => {
    render(<CronHttpBadge http={http({ falhas: 11 })} />);
    expect(screen.getByText(/automacoes\.http\.recuperado/)).toBeInTheDocument();
  });
});
