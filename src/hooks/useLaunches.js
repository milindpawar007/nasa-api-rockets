import { useCallback, useRef, useState } from "react";

export function useLaunches(pageSize = 12) {
  const [launches, setLaunches] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const fetchPage = useCallback(async (pageNum) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("https://api.spacexdata.com/v4/launches/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          query: {},
          options: {
            page: pageNum,
            limit: pageSize,
            sort: { date_utc: "desc" },
            select: [
              "id",
              "name",
              "date_utc",
              "success",
              "links",
              "details",
              "flight_number",
              "rocket",
            ],
            populate: [{ path: "rocket", select: ["id", "name", "type"] }],
          },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const data = await res.json();

      setLaunches((prev) => [...prev, ...(data?.docs ?? [])]);
      setHasMore((data?.page ?? pageNum) < (data?.totalPages ?? pageNum));
      setPage((p) => p + 1);
    } catch (e) {
      if (e.name !== "AbortError") setError(e);
    } finally {
      setIsLoading(false);
    }
  }, [pageSize]);

  // public API
  const fetchNextPage = useCallback(() => fetchPage(page), [fetchPage, page]);

  const reset = useCallback(() => {
    setLaunches([]);
    setPage(1);
    setHasMore(true);
    setError(null);
    fetchPage(1);
  }, [fetchPage]);

  // kick off first page lazily if needed
  if (launches.length === 0 && !isLoading && !error) fetchPage(1);

  return { launches, isLoading, error, hasMore, fetchNextPage, reset };
}
