import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useTriagemTimer } from "../useTriagemTimer";

describe("useTriagemTimer (F419)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T10:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("conta o tempo real do relogio, nao o numero de ticks", () => {
    const { result } = renderHook(() => useTriagemTimer());

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(result.current.elapsedSeconds).toBe(3);
    expect(result.current.formattedTime).toBe("00:03");
  });

  it("nao atrasa quando a aba fica em segundo plano e o setInterval e estrangulado", () => {
    const { result } = renderHook(() => useTriagemTimer());

    act(() => result.current.start());
    // aba em segundo plano: o relogio anda 60s mas o intervalo dispara 1 vez só
    act(() => {
      vi.setSystemTime(new Date("2026-01-01T10:01:00.000Z"));
      vi.advanceTimersByTime(1000);
    });

    // 61s reais decorridos com apenas ~2 disparos: o hook antigo marcaria 2
    expect(result.current.elapsedSeconds).toBe(61);
    expect(result.current.formattedTime).toBe("01:01");
  });

  it("desconta o tempo pausado", () => {
    const { result } = renderHook(() => useTriagemTimer());

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    act(() => result.current.pause());

    // 10 minutos parado
    act(() => {
      vi.setSystemTime(new Date("2026-01-01T10:10:05.000Z"));
      vi.advanceTimersByTime(0);
    });
    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(result.current.elapsedSeconds).toBe(7);
    expect(result.current.isRunning).toBe(true);
  });

  it("reset zera o cronometro e stop devolve o tempo final", () => {
    const { result } = renderHook(() => useTriagemTimer());

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    let final = 0;
    act(() => {
      final = result.current.stop();
    });
    expect(final).toBe(4);
    expect(result.current.isRunning).toBe(false);

    act(() => result.current.reset());
    expect(result.current.elapsedSeconds).toBe(0);
    expect(result.current.startTime).toBeNull();
  });

  it("start repetido nao reinicia a contagem", () => {
    const { result } = renderHook(() => useTriagemTimer());

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(result.current.elapsedSeconds).toBe(5);
  });
});
