const FALLBACK_SVG =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="100%" height="100%" fill="%23f4f4f4"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" font-size="18" fill="%23888">No Image</text></svg>';

export function LaunchCard({ item, dateFmt, onOpen }) {
    const onImgError = (e) => {
        if (e?.target?.src !== FALLBACK_SVG) e.target.src = FALLBACK_SVG;
    };

    return (
        <div
            className="tile"
            role="button"
            tabIndex={0}
            aria-label={`Open details for ${item.name}`}
            onClick={onOpen}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onOpen()}
        >
            <div className="imgBoxStyle">
                <img
                    className="img"
                    src={item?.links?.patch?.small || FALLBACK_SVG}
                    alt=""             /* decorative */
                    aria-hidden="true"
                    loading="lazy"
                    onError={onImgError}
                />
            </div>

            <div className="textstyle">
                <div className="headingStyle">{item.name}</div>
                <p className="parastyle">
                    <span>{dateFmt.format(new Date(item.date_utc)).replace(",", "")}</span>
                    <span>{item.rocket?.name || "Unknown rocket"}</span>
                    <span>{item.success ? "Success ✅" : "Failure ❌"}</span>
                </p>
            </div>
        </div>
    );
}
