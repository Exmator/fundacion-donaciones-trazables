import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';

export interface AsyncState<T> {
  status: 'loading' | 'success' | 'error';
  data: T | undefined;
  error: Error | undefined;
}

export interface AsyncResult<T> extends AsyncState<T> {
  reload: () => void;
}

/**
 * Ejecuta una tarea asíncrona cuando cambian las dependencias.
 * Conserva los últimos datos mientras recarga o si una recarga falla.
 */
export function useAsync<T>(
  task: () => Promise<T>,
  deps: DependencyList,
  options: { pollMs?: number } = {},
): AsyncResult<T> {
  const [state, setState] = useState<AsyncState<T>>({
    status: 'loading',
    data: undefined,
    error: undefined,
  });
  const [tick, setTick] = useState(0);
  const taskRef = useRef(task);
  taskRef.current = task;

  useEffect(() => {
    let cancelled = false;
    const run = () =>
      taskRef.current().then(
        (data) => {
          if (!cancelled) setState({ status: 'success', data, error: undefined });
        },
        (error: unknown) => {
          if (cancelled) return;
          const err = error instanceof Error ? error : new Error(String(error));
          setState((prev) => ({ status: 'error', data: prev.data, error: err }));
        },
      );
    setState((prev) => ({ ...prev, status: 'loading' }));
    void run();
    const timer = options.pollMs ? setInterval(() => void run(), options.pollMs) : undefined;
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, options.pollMs]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
