import { describe, it, expect, vi, afterEach } from "vitest";
import { haptics } from "../haptics";

function prepararAmbiente(reduzirMovimento: boolean) {
  const vibrate = vi.fn();
  Object.defineProperty(window.navigator, "vibrate", {
    value: vibrate,
    configurable: true,
    writable: true,
  });
  window.matchMedia = vi.fn().mockImplementation((consulta: string) => ({
    matches: consulta.includes("prefers-reduced-motion") ? reduzirMovimento : false,
    media: consulta,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  return vibrate;
}

afterEach(() => {
  vi.restoreAllMocks();
});

/** U-048: movimento reduzido tem de calar a vibração, não só a animação. */
describe("haptics", () => {
  it("vibra quando o usuário não pediu movimento reduzido", () => {
    const vibrate = prepararAmbiente(false);
    haptics.light();
    haptics.medium();
    haptics.success();
    haptics.error();
    expect(vibrate).toHaveBeenCalledTimes(4);
    expect(vibrate).toHaveBeenNthCalledWith(1, 5);
    expect(vibrate).toHaveBeenNthCalledWith(4, [50, 100, 50]);
  });

  it("não vibra com prefers-reduced-motion: reduce", () => {
    const vibrate = prepararAmbiente(true);
    haptics.light();
    haptics.medium();
    haptics.success();
    haptics.error();
    expect(vibrate).not.toHaveBeenCalled();
  });
});
