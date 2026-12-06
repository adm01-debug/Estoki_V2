import { useState, useEffect, useCallback, useRef } from "react";

interface UseTriagemTimerReturn {
  /** Tempo decorrido em segundos */
  elapsedSeconds: number;
  /** Tempo formatado como string (HH:MM:SS) */
  formattedTime: string;
  /** Se o timer está rodando */
  isRunning: boolean;
  /** Inicia o timer */
  start: () => void;
  /** Pausa o timer */
  pause: () => void;
  /** Para e reseta o timer */
  reset: () => void;
  /** Para o timer e retorna o tempo final */
  stop: () => number;
  /** Data/hora de início */
  startTime: Date | null;
}

const TICK_MS = 1000;

/**
 * Cronômetro da triagem.
 *
 * F419: o tempo vem do relógio (`agora - inicio`), não da contagem de ticks.
 * O navegador estrangula `setInterval` em aba em segundo plano, então somar 1
 * por disparo fazia o cronômetro atrasar. O intervalo serve só para redesenhar.
 */
export function useTriagemTimer(): UseTriagemTimerReturn {
  const [elapsedSeconds, setElapsedSecondsState] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  /** Tempo já fechado em pausas anteriores (ms). */
  const acumuladoMsRef = useRef(0);
  /** Início do trecho que está correndo agora (ms). null quando pausado. */
  const inicioTrechoMsRef = useRef<number | null>(null);

  const calcularDecorrido = useCallback((): number => {
    const inicio = inicioTrechoMsRef.current;
    const total = acumuladoMsRef.current + (inicio === null ? 0 : Date.now() - inicio);
    return Math.max(0, Math.floor(total / 1000));
  }, []);

  const sincronizar = useCallback(() => {
    const decorrido = calcularDecorrido();
    setElapsedSecondsState(decorrido);
    return decorrido;
  }, [calcularDecorrido]);

  // Formata o tempo em HH:MM:SS
  const formatTime = useCallback((totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }, []);

  // Inicia o timer
  const start = useCallback(() => {
    if (inicioTrechoMsRef.current !== null) return;
    const agora = Date.now();
    inicioTrechoMsRef.current = agora;
    setIsRunning(true);
    setStartTime((anterior) => anterior ?? new Date(agora));
    sincronizar();
  }, [sincronizar]);

  // Pausa o timer
  const pause = useCallback(() => {
    // fecha o trecho corrente antes de parar, senão o tempo pausado seria contado
    const inicio = inicioTrechoMsRef.current;
    if (inicio !== null) {
      acumuladoMsRef.current += Date.now() - inicio;
      inicioTrechoMsRef.current = null;
    }
    setIsRunning(false);
    sincronizar();
  }, [sincronizar]);

  // Reseta o timer
  const reset = useCallback(() => {
    setIsRunning(false);
    acumuladoMsRef.current = 0;
    inicioTrechoMsRef.current = null;
    setElapsedSecondsState(0);
    setStartTime(null);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Para o timer e retorna o tempo final em segundos
  const stop = useCallback((): number => {
    const inicio = inicioTrechoMsRef.current;
    if (inicio !== null) {
      acumuladoMsRef.current += Date.now() - inicio;
      inicioTrechoMsRef.current = null;
    }
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return sincronizar();
  }, [sincronizar]);

  // Effect para o intervalo do timer
  useEffect(() => {
    if (!isRunning) return undefined;
    if (inicioTrechoMsRef.current === null) {
      inicioTrechoMsRef.current = Date.now();
    }
    const tick = () => sincronizar();
    // primeiro redesenho imediato: cobre a volta de suspensão/aba em segundo plano
    tick();
    intervalRef.current = setInterval(tick, TICK_MS);
    const aoVoltar = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", aoVoltar);
    window.addEventListener("focus", aoVoltar);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      document.removeEventListener("visibilitychange", aoVoltar);
      window.removeEventListener("focus", aoVoltar);
    };
  }, [isRunning, sincronizar]);

  return {
    elapsedSeconds,
    formattedTime: formatTime(elapsedSeconds),
    isRunning,
    start,
    pause,
    reset,
    stop,
    startTime,
  };
}
