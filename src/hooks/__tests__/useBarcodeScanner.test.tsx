import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useBarcodeScanner } from "@/hooks/useBarcodeScanner";

function digitar(codigo: string) {
  for (const tecla of codigo.split("")) {
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: tecla, bubbles: true }));
    });
  }
  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
}

describe("useBarcodeScanner — leitor USB", () => {
  it("entrega o codigo lido quando termina com Enter", () => {
    const onScan = vi.fn();
    renderHook(() => useBarcodeScanner(onScan));

    digitar("7891234567890");

    expect(onScan).toHaveBeenCalledWith("7891234567890");
  });

  it("ignora digitacao dentro de campo de texto para nao capturar busca por nome", () => {
    const onScan = vi.fn();
    renderHook(() => useBarcodeScanner(onScan));

    const input = document.createElement("input");
    document.body.appendChild(input);
    for (const tecla of ["7", "8", "9", "1", "2"]) {
      act(() => {
        input.dispatchEvent(new KeyboardEvent("keydown", { key: tecla, bubbles: true }));
      });
    }
    act(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });

    expect(onScan).not.toHaveBeenCalled();
    input.remove();
  });

  it("nao dispara com leitura curta nem quando desabilitado", () => {
    const onScan = vi.fn();
    const { unmount } = renderHook(() => useBarcodeScanner(onScan));
    digitar("12");
    expect(onScan).not.toHaveBeenCalled();
    unmount();

    renderHook(() => useBarcodeScanner(onScan, false));
    digitar("7891234567890");
    expect(onScan).not.toHaveBeenCalled();
  });
});
