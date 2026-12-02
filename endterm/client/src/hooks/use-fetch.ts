import { useEffect, useState } from "react";
import { request, type ApiError } from "@/services/api";

export function useFetch<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function run() {
      setLoading(true);
      setError(null);
      try {
        const result = await request<T>(path);
        if (ignore) return;
        setData(result);
      } catch (e) {
        if (ignore) return;
        setError(e as ApiError);
      }
      setLoading(false);
    }

    run();
    return () => {
      ignore = true;
    };
  }, [path, reloadCount]);

  function reload() {
    setReloadCount((count) => count + 1);
  }

  return { data, loading, error, reload };
}
