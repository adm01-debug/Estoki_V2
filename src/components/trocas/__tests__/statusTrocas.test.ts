// `recebido` (status real do enum status_registro_td) era dobrado em "enviado" na UI e
// mapUIStatusToDB nunca produzia `recebido`: o registro recebido no armazem ficava
// indistinguivel do que ainda estava em transito, e nao havia como avancar para ele.
import { describe, expect, it } from "vitest";
import { mapStatusToUI, mapUIStatusToDB } from "../RegistroCard";
import { statusWorkflow } from "../WorkflowProgress";
import { statusConfig } from "../StatusBadge";

describe("status de trocas/devolucoes", () => {
  it("distingue recebido de em_transito", () => {
    expect(mapStatusToUI("recebido")).toBe("recebido");
    expect(mapStatusToUI("em_transito")).toBe("enviado");
  });

  it("leva recebido de volta para o enum do banco", () => {
    expect(mapUIStatusToDB("recebido")).toBe("recebido");
    expect(mapUIStatusToDB("enviado")).toBe("em_transito");
  });

  it("coloca recebido entre enviado e concluido no fluxo", () => {
    expect(statusWorkflow[statusWorkflow.indexOf("enviado") + 1]).toBe("recebido");
    expect(statusWorkflow[statusWorkflow.indexOf("recebido") + 1]).toBe("concluido");
  });

  it("tem rotulo e icone para todo passo do fluxo (o JSX indexa statusConfig)", () => {
    for (const passo of statusWorkflow) {
      expect(statusConfig[passo]?.label).toBeTruthy();
      expect(statusConfig[passo]?.icon).toBeTruthy();
    }
  });
});
