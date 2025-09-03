import { useCallback, useEffect, useRef, useState } from "react";

export function useRocket(rocketId) {
  const [rocket, setRocket] = useState(null);     // one object
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const fetchRocket = useCallback(async (id, signal) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`https://api.spacexdata.com/v4/rockets/${id}`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const data = await res.json();
      setRocket(data);                              // set object
    } catch (e) {
      if (e.name !== "AbortError") setError(e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!rocketId) { setRocket(null); return; }     // reset if no id

    if (abortRef.current) abortRef.current.abort(); // cancel in-flight
    const controller = new AbortController();
    abortRef.current = controller;

    fetchRocket(rocketId, controller.signal);
    return () => controller.abort();
  }, [rocketId, fetchRocket]);

  const refetch = useCallback(() => {
    if (!rocketId) return;
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    fetchRocket(rocketId, controller.signal);
  }, [rocketId, fetchRocket]);

  return { rocket, isLoading, error, refetch };
}
