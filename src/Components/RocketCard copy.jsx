import { useCallback, useEffect, useRef, useState } from "react"
import './style.css'

const PAGE_SIZE = 12
function RocketCard() {

    const [lanuchtDataArray, setLanuchtDataArray] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState(null)
    // const [rocketDataArray, setRocketDataArray] = useState([])
    const [yearsArray, setYearsArray] = useState([])
    const [rocketnameArray, setRocketnameArray] = useState([])
    const [renderArray, setRenderArray] = useState([]);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const sentinelRef = useRef(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true)
                const res = await fetch("https://api.spacexdata.com/v4/launches/query", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        query: {},                                   // add filters if needed
                        options: {
                            // or true with page/limit
                            select: ["name", "date_utc", "success", "rocket", "links"],
                            populate: [{ path: "rocket", select: ["id", "name", "type"] }]

                        }
                    })
                });
                const data = await res.json();
                console.log(data)
                setLanuchtDataArray(data?.docs)
                setRenderArray(data?.docs)
                setYearsArray((p) => [
                    ...new Set([...p, ...data?.docs.map(launch => new Date(launch.date_utc).getFullYear())])
                ]);
                setRocketnameArray((p) => [
                    ...new Set([...p, ...data?.docs.map(launch => (launch.rocket?.name))])
                ]);
                setIsLoading(false)
            }
            catch (err) {
                setError(err);
            }
            finally {
                setIsLoading(false)
            }
        }

        fetchData()

    }, [])


    const handelSelectRocket = (inputRocketName) => {
        let updatedData = lanuchtDataArray.filter(launch => launch.rocket.name === inputRocketName)
        setRenderArray(updatedData)
    }
    const handelSelectYear = (inputYear) => {
        let updatedData = lanuchtDataArray.filter(launch => new Date(launch.date_utc).getFullYear().toString() === inputYear)
        setRenderArray(updatedData)
    }

    const handelSearch = (searchTerm) => {
        if (searchTerm !== '') {
            let updatedData = lanuchtDataArray.filter(launch =>
                launch.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setRenderArray(updatedData);
        } else {
            setRenderArray(lanuchtDataArray); // reset if empty
        }
    };
    const HandelReset = () => { setRenderArray(lanuchtDataArray) }

    if (isLoading) return <div className="loader"></div>

    const getErr = (e) => {
        if (!e) return { status: "", message: "" };
        if (typeof e === "string") return { status: "", message: e };
        if (e instanceof Error) return { status: e.status ?? "", message: e.message };
        const status = e?.status ?? "";
        const message = e?.message ?? e?.statusText ?? JSON.stringify(e) ?? "Unknown error";
        return { status, message };
    };

    if (error) {
        const { status, message } = getErr(error);
        return (
            <div className="error-container">
                <div className="error-box">
                    <h1>Error {status || 500}</h1>
                    <p>{message || "Something went wrong."}</p>
                    <button onClick={() => window.location.reload()}>Retry</button>
                </div>
            </div>
        );
    }


    return (

        <>

            <h1> 🚀Launch Explorer</h1>
            <div className="topcontainer">
                <input type="text" placeholder="🔍 Search Misson..." onChange={(e) => { handelSearch(e.target.value) }}></input>
                <select onChange={(e) => handelSelectRocket(e.target.value)}>
                    {rocketnameArray.map((rocketName) => (
                        <option key={rocketName} value={rocketName}>
                            {rocketName}
                        </option>
                    ))}
                </select>
                <select onChange={(e) => handelSelectYear(e.target.value)}>
                    {yearsArray.map((year) => (
                        <option key={year} value={year}>
                            {year}
                        </option>
                    ))}
                </select>
                <button onClick={HandelReset}>Reset</button>
            </div>
            <div className="bottom-container">

                {renderArray &&
                    renderArray.map((item) => <div className="tile" key={item.id}>
                        <div>
                            <img src={item?.links?.patch?.small} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                        </div>
                        <div className="tetxstyle">
                            <div className="headingStyle" > {item.name}</div>

                            <p className="parastyle">
                                <span>
                                    {new Date(item.date_utc).toLocaleString("en-US", {
                                        weekday: "short",  // Sat
                                        day: "2-digit",    // 05
                                        month: "short",    // Mar
                                        year: "numeric",   // 2022
                                        hour: "2-digit",   // 15
                                        minute: "2-digit", // 30
                                        hour12: false      // 24-hour format
                                    }).replace(",", "")}
                                </span>
                                <span > {item.rocket?.name}</span>
                                {item.success ? <span>Success✅</span> : <span>Failure❌</span>}
                            </p>
                        </div>
                    </div>)


                }
                <div id="sentinel" ref={sentinelRef} />

            </div>
        </>
    )
}

export default RocketCard
