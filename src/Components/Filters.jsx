export function Filters({ filters, setFilters, rocketOptions, yearOptions, disabled }) {
    return (
        <div className="topcontainer">
            <input
                type="text"
                placeholder="🔍 Search mission…"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            />

            <select
                value={filters.rocket}
                onChange={(e) => setFilters((f) => ({ ...f, rocket: e.target.value }))}
            >
                {rocketOptions.map((name) => (
                    <option key={name} value={name}>
                        {name}
                    </option>
                ))}
            </select>

            <select
                value={filters.year}
                onChange={(e) => setFilters((f) => ({ ...f, year: e.target.value }))}
            >
                {yearOptions.map((y) => (
                    <option key={y} value={y}>
                        {y}
                    </option>
                ))}
            </select>

            <button
                onClick={() => setFilters({ search: "", rocket: "All", year: "All" })}
                disabled={disabled}
            >
                Reset
            </button>
        </div>
    );
}
