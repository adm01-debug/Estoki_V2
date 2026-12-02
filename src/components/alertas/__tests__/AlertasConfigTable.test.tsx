import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AlertasConfigTable, type ConfigAlerta } from "@/components/alertas/AlertasConfigTable";

const config: ConfigAlerta[] = [
  {
    id: "c1",
    tipo: "divergencia_inventario",
    descricao: "Alerta quando divergência excede threshold",
    threshold_valor: 5,
    threshold_dias: null,
    severidade: "critico",
    ativo: true,
    notificar_email: false,
    notificar_push: false,
  },
  {
    id: "c2",
    tipo: "posicao_ociosa",
    descricao: "Alerta para posições sem movimentação",
    threshold_valor: null,
    threshold_dias: 30,
    severidade: "info",
    ativo: false,
    notificar_email: false,
    notificar_push: false,
  },
];

describe("AlertasConfigTable", () => {
  it("mostra o limiar na unidade certa e o estado ativo de cada regra", () => {
    render(<AlertasConfigTable configAlertas={config} podeEditar onSalvar={vi.fn()} />);

    expect(screen.getByLabelText("Limiar de divergencia_inventario")).toHaveValue(5);
    expect(screen.getAllByText("un.").length).toBe(1);
    expect(screen.getByLabelText("Limiar de posicao_ociosa")).toHaveValue(30);
    expect(screen.getByText("dias")).toBeInTheDocument();
    expect(screen.getByLabelText("Ativar posicao_ociosa")).not.toBeChecked();
  });

  it("liga e desliga a regra direto no switch", async () => {
    const onSalvar = vi.fn().mockResolvedValue(true);
    render(<AlertasConfigTable configAlertas={config} podeEditar onSalvar={onSalvar} />);

    await userEvent.click(screen.getByLabelText("Ativar divergencia_inventario"));

    expect(onSalvar).toHaveBeenCalledWith("divergencia_inventario", { ativo: false });
  });

  it("so habilita o salvar depois de mudar limiar ou severidade", async () => {
    const onSalvar = vi.fn().mockResolvedValue(true);
    render(<AlertasConfigTable configAlertas={config} podeEditar onSalvar={onSalvar} />);

    const salvar = screen.getAllByRole("button", { name: "Salvar" })[0];
    expect(salvar).toBeDisabled();

    await userEvent.clear(screen.getByLabelText("Limiar de divergencia_inventario"));
    await userEvent.type(screen.getByLabelText("Limiar de divergencia_inventario"), "7");
    expect(salvar).toBeEnabled();

    await userEvent.click(salvar);
    expect(onSalvar).toHaveBeenCalledWith("divergencia_inventario", { threshold_valor: 7 });
  });

  it("deixa definir o primeiro limiar de quem nasce com os dois campos nulos", async () => {
    const onSalvar = vi.fn().mockResolvedValue(true);
    const semLimiar: ConfigAlerta[] = [
      {
        id: "c3",
        tipo: "estoque_minimo",
        descricao: null,
        threshold_valor: null,
        threshold_dias: null,
        severidade: "critico",
        ativo: true,
        notificar_email: false,
        notificar_push: false,
      },
    ];
    render(<AlertasConfigTable configAlertas={semLimiar} podeEditar onSalvar={onSalvar} />);

    const input = screen.getByLabelText("Limiar de estoque_minimo");
    expect(input).toBeEnabled();
    expect(input).toHaveValue(null);

    await userEvent.type(input, "12");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSalvar).toHaveBeenCalledWith("estoque_minimo", { threshold_valor: 12 });
  });

  it("grava em dias o primeiro limiar de tipo medido em dias", async () => {
    const onSalvar = vi.fn().mockResolvedValue(true);
    const semLimiar: ConfigAlerta[] = [
      {
        id: "c4",
        tipo: "vencimento_proximo",
        descricao: null,
        threshold_valor: null,
        threshold_dias: null,
        severidade: "critico",
        ativo: true,
        notificar_email: false,
        notificar_push: false,
      },
    ];
    render(<AlertasConfigTable configAlertas={semLimiar} podeEditar onSalvar={onSalvar} />);

    expect(screen.getByText("dias")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Limiar de vencimento_proximo"), "15");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSalvar).toHaveBeenCalledWith("vencimento_proximo", { threshold_dias: 15 });
  });

  it("sem permissao a tela vira leitura: sem salvar e sem switch clicavel", () => {
    render(<AlertasConfigTable configAlertas={config} />);

    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Ativar divergencia_inventario")).toBeDisabled();
    expect(screen.getByText("critico")).toBeInTheDocument();
  });
});

describe("AlertasConfigTable — canais de notificação", () => {
  it("liga o e-mail e o push direto no switch da linha", async () => {
    const onSalvar = vi.fn().mockResolvedValue(true);
    render(<AlertasConfigTable configAlertas={config} podeEditar onSalvar={onSalvar} />);

    await userEvent.click(screen.getByLabelText("Notificar por e-mail divergencia_inventario"));
    expect(onSalvar).toHaveBeenCalledWith("divergencia_inventario", { notificar_email: true });

    await userEvent.click(screen.getByLabelText("Notificar por push divergencia_inventario"));
    expect(onSalvar).toHaveBeenCalledWith("divergencia_inventario", { notificar_push: true });
  });

  it("sem permissão os switches de notificação ficam travados", () => {
    render(<AlertasConfigTable configAlertas={config} />);

    expect(screen.getByLabelText("Notificar por e-mail divergencia_inventario")).toBeDisabled();
    expect(screen.getByLabelText("Notificar por push divergencia_inventario")).toBeDisabled();
  });

  it("recusa limiar invalido antes de chamar o banco", async () => {
    const onSalvar = vi.fn().mockResolvedValue(true);
    render(<AlertasConfigTable configAlertas={config} podeEditar onSalvar={onSalvar} />);

    const input = screen.getByLabelText("Limiar de divergencia_inventario");
    await userEvent.clear(input);
    await userEvent.type(input, "2.5");
    await userEvent.click(screen.getAllByRole("button", { name: "Salvar" })[0]);

    expect(onSalvar).not.toHaveBeenCalled();
  });

  it("salvamento recusado pelo banco nao finge sucesso: a linha volta ao valor original", async () => {
    const onSalvar = vi.fn().mockResolvedValue(false);
    render(<AlertasConfigTable configAlertas={config} podeEditar onSalvar={onSalvar} />);

    const input = screen.getByLabelText("Limiar de divergencia_inventario");
    await userEvent.clear(input);
    await userEvent.type(input, "9");
    await userEvent.click(screen.getAllByRole("button", { name: "Salvar" })[0]);

    expect(onSalvar).toHaveBeenCalledWith("divergencia_inventario", { threshold_valor: 9 });
    expect(screen.getByLabelText("Limiar de divergencia_inventario")).toHaveValue(9);
  });
});
