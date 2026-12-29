import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Runs an async loader on mount and whenever deps change. Late responses from an
 * earlier run are dropped, and earlier data stays visible while a reload is in flight.
 */
export default function useLoad(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const run = ++latest.current;
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await loader();
      if (run === latest.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (run === latest.current) setState((current) => ({ ...current, loading: false, error }));
    }
  }, deps);

  useEffect(() => {
    reload();
    return () => { latest.current += 1; };
  }, [reload]);

  const setData = useCallback((update) => {
    setState((current) => ({ ...current, data: typeof update === "function" ? update(current.data) : update }));
  }, []);

  return { ...state, reload, setData };
}
