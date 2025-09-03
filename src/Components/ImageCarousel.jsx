import { useEffect, useRef, useState } from "react";

const FALLBACK =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="100%" height="100%" fill="%23eee"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="18" fill="%23888">No image</text></svg>';

export function ImageCarousel({ images = [], altPrefix = "image" }) {
    const [idx, setIdx] = useState(0);
    const total = images.length;
    const viewRef = useRef(null);

    const prev = () => setIdx((i) => (i - 1 + total) % total);
    const next = () => setIdx((i) => (i + 1) % total);

    // Arrow keys when focused on the carousel
    useEffect(() => {
        const el = viewRef.current;
        if (!el) return;
        const onKey = (e) => {
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
        };
        el.addEventListener("keydown", onKey);
        return () => el.removeEventListener("keydown", onKey);
    }, [total]);

    if (!total) return null;

    return (
        <div className="carousel" aria-label="Image carousel">
            <div
                className="carousel-viewport"
                ref={viewRef}
                tabIndex={0}
                aria-roledescription="carousel"
                aria-live="polite"
            >
                <img
                    key={idx}
                    src={images[idx] || FALLBACK}
                    alt={`${altPrefix} ${idx + 1} of ${total}`}
                    loading="lazy"
                    onError={(e) => {
                        if (e.target.src !== FALLBACK) e.target.src = FALLBACK;
                    }}
                />
            </div>

            <button className="carousel-btn left" onClick={prev} aria-label="Previous image">
                ‹
            </button>
            <button className="carousel-btn right" onClick={next} aria-label="Next image">
                ›
            </button>

            <div className="carousel-dots" role="tablist" aria-label="Choose image">
                {images.map((_, i) => (
                    <button
                        key={i}
                        role="tab"
                        aria-selected={i === idx}
                        className={`dot ${i === idx ? "active" : ""}`}
                        onClick={() => setIdx(i)}
                        aria-label={`Go to image ${i + 1}`}
                    />
                ))}
            </div>
        </div>
    );
}
