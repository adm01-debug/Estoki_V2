import { useState, useCallback, useEffect, useRef } from "react";

export function useSafeState<T>(initial: T) {
  const [state, setState] = useState(initial);
  const montado = useRef(true);
  useEffect(
    () => () => {
      montado.current = false;
    },
    []
  );
  const setSafeState = useCallback((value: T | ((prev: T) => T)) => {
    if (montado.current) setState(value);
  }, []);
  return [state, setSafeState] as const;
}
export default useSafeState;
