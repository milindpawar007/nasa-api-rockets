import { useEffect, useMemo, useRef, useState } from "react";
import { Filters } from "./components/Filters";
import { LaunchCard } from "./components/LaunchCard";
import { Modal } from "./components/Modal";
import { useLaunches } from "./hooks/useLaunches";
import "./style.css";

export default function RocketApp() {
    const PAGE_SIZE = 12;

    const { launches, isLoading, error, hasMore, fetchNextPage, reset } =
        useLaunches(PAGE_SIZE);

    const [filters, setFilters] = useState({ search: "", rocket: "All", year: "All" });
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selectedMission, setSelectedMission] = useState(null);

    // debounce search
    useEffect(() => {
        const id = setTimeout(() => setDebouncedSearch(filters.search.trim()), 300);
        return () => clearTimeout(id);
    }, [filters.search]);

    // infinite scroll
    const sentinelRef = useRef(null);
    useEffect(() => {
        if (!sentinelRef.current) return;
        const io = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && hasMore && !isLoading) fetchNextPage();
        });
        io.observe(sentinelRef.current);
        return () => io.disconnect();
    }, [hasMore, isLoading, fetchNextPage]);

    // close modal on Esc
    useEffect(() => {
        if (!selectedMission) return;
        const onKey = (e) => e.key === "Escape" && setSelectedMission(null);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [selectedMission]);

    const dateFmt = useMemo(
        () =>
            new Intl.DateTimeFormat("en-US", {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
            }),
        []
    );

    // options
    const rocketOptions = useMemo(() => {
        const set = new Set(launches.map((l) => l.rocket?.name).filter(Boolean));
        return ["All", ...Array.from(set).sort()];
    }, [launches]);

    const yearOptions = useMemo(() => {
        const set = new Set(
            launches
                .map((l) => new Date(l.date_utc).getFullYear())
                .filter((n) => Number.isFinite(n))
        );
        return ["All", ...Array.from(set).sort((a, b) => b - a).map(String)];
    }, [launches]);

    // filtering
    const filtered = useMemo(() => {
        const s = debouncedSearch.toLowerCase();
        return launches.filter((l) => {
            const byRocket = filters.rocket === "All" || l.rocket?.name === filters.rocket;
            const byYear =
                filters.year === "All" ||
                String(new Date(l.date_utc).getFullYear()) === String(filters.year);
            const bySearch = !s || l.name.toLowerCase().includes(s);
            return byRocket && byYear && bySearch;
        });
    }, [launches, filters.rocket, filters.year, debouncedSearch]);

    // error
    if (error) {
        return (
            <div className="error-container">
                <div className="error-box">
                    <h1>Error</h1>
                    <p>{error.message || "Something went wrong."}</p>
                    <button onClick={reset}>Retry</button>
                </div>
            </div>
        );
    }

    return (
        <>
            <h1>🚀 Launch Explorer</h1>

            <Filters
                filters={filters}
                setFilters={setFilters}
                rocketOptions={rocketOptions}
                yearOptions={yearOptions}
                disabled={isLoading}
            />

            {/* first load: show skeletons */}
            {isLoading && launches.length === 0 ? (
                <div className="bottom-container">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div className="skeleton" key={i} />
                    ))}
                </div>
            ) : null}

            <div className="bottom-container">
                {filtered.length === 0 && !isLoading ? (
                    <div className="empty">No matches.</div>
                ) : (
                    filtered.map((item) => (
                        <LaunchCard
                            key={item.id}
                            item={item}
                            dateFmt={dateFmt}
                            onOpen={() => setSelectedMission(item)}
                        />
                    ))
                )}

                <div id="sentinel" ref={sentinelRef} />
                {isLoading && launches.length > 0 ? <div className="loader" /> : null}
            </div>

            {selectedMission ? (
                <Modal mission={selectedMission} closeModal={() => setSelectedMission(null)} />
            ) : null}
        </>
    );
}
