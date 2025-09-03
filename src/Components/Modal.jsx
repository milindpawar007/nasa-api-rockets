// Modal.jsx
import { useEffect, useRef } from "react";
import { useRocket } from "../hooks/useRockets"; // ensure hook file exports useRocket
import { ImageCarousel } from "./ImageCarousel";

export function Modal({ closeModal, mission }) {


    const firstRef = useRef(null);
    const closeBtnRef = useRef(null);
    const prevActive = useRef(document.activeElement);

    // lock body scroll while modal open
    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = prev; };
    }, []);

    // focus restore
    useEffect(() => {
        firstRef.current?.focus();
        return () => prevActive.current && prevActive.current.focus();
    }, []);

    // basic focus trap between first hidden button and close button
    const onTrap = (e) => {
        if (e.key !== "Tab") return;
        const start = firstRef.current;
        const end = closeBtnRef.current;
        if (e.shiftKey && document.activeElement === start) {
            e.preventDefault(); end.focus();
        } else if (!e.shiftKey && document.activeElement === end) {
            e.preventDefault(); start.focus();
        }
    };

    const rocketId = mission?.rocket?.id || mission?.rocket; // handles object or id
    const { rocket, isLoading, error } = useRocket(rocketId);
    if (!mission) return null;
    return (
        <div className="modal-backdrop" onClick={closeModal}>
            <div
                className="modal-left"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modalTitle"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={onTrap}
            >

                <div className="modal-header">
                    <h2 className="modal-title" id="modalTitle">{mission.name}</h2>
                    <button ref={closeBtnRef} className="modal-close" onClick={closeModal} aria-label="Close">×</button>
                </div>

                <div className="modal-divider" />

                <div className="modal-content">
                    <button ref={firstRef} className="sr-only">focus-start</button>

                    <div className="meta">
                        <div><span className="label">Flight #:</span>{mission.flight_number ?? "N/A"} — {new Date(mission.date_utc).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</div>
                        <div><span className="label">Rocket:</span>{rocket?.name || "Unknown"}</div>
                    </div>

                    <p className="desc">{rocket?.description || "No detailed description available..."}</p>

                    <div className="modal-links">
                        <strong>Links:</strong>{" "}
                        {rocket?.wikipedia && <a href={rocket.wikipedia} target="_blank" rel="noreferrer">[Wikipedia 🌐]</a>}
                    </div>

                    {rocket?.flickr_images?.length > 0 && (
                        <ImageCarousel images={rocket.flickr_images} altPrefix={`${rocket.name} photo`} />
                    )}
                </div>
            </div>
        </div>
    );
}
