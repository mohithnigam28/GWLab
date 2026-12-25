import { useEffect, useMemo, useState } from "react";
import Plot from "react-plotly.js";
import {
  getGWOSCCatalogs,
  getGWOSCEvents,
  getGWOSCStrainFiles,
  fetchGWOSCStrain,
} from "../services/api";

const panel = {
  background: "var(--panel)",
  border: "1px solid var(--border)",
  borderRadius: "14px",
  padding: "22px",
  marginBottom: "20px",
  color: "var(--text)",
};

const field = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "11px",
  marginTop: "7px",
  borderRadius: "7px",
  border: "1px solid var(--border)",
  background: "var(--input)",
  color: "var(--text)",
};

const button = {
  background: "linear-gradient(120deg,#7565e8,#24b8cf)",
  color: "white",
  border: 0,
  borderRadius: "8px",
  padding: "12px 20px",
  cursor: "pointer",
  marginTop: "15px",
  fontWeight: 600,
};

export default function GWOSCExplorer() {
  const [catalogs, setCatalogs] = useState([]);
  const [catalog, setCatalog] = useState("GWTC-6.0");
  const [events, setEvents] = useState([]);
  const [event, setEvent] = useState("GW251117_213833");
  const [detector, setDetector] = useState("H1");
  const [sampleRate, setSampleRate] = useState(4096);
  const [gpsStart, setGpsStart] = useState("");
  const [duration, setDuration] = useState(1);
  const [strainFiles, setStrainFiles] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [numPages, setNumPages] = useState(1);

  // Load available GWOSC catalogues
  useEffect(() => {
    getGWOSCCatalogs()
      .then(data => {
        setCatalogs(data.results || []);
        if (data.results?.length && !data.results.some(c => c.name === "GWTC-6.0")) {
          setCatalog(data.results[0].name);
        }
      })
      .catch(err => setError(err.message));
  }, []);

  // Load events when catalogue or page changes
  useEffect(() => {
    if (!catalog) return;

    let active = true;
    setLoadingEvents(true);
    setError("");
    setEvents([]);
    setEvent("");
    setStrainFiles([]);
    setGpsStart("");
    setResult(null);

    getGWOSCEvents(catalog, page)
      .then(data => {
        if (!active) return;
        const newEvents = data.results || [];
        setEvents(newEvents);
        setNumPages(data.num_pages || 1);
        setEvent(newEvents[0]?.name || "");

        if (!newEvents.length) {
          setError(`No events found in catalogue ${catalog}.`);
        }
      })
      .catch(err => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadingEvents(false);
      });

    return () => { active = false; };
  }, [catalog, page]);

  // Load all available detector files for the selected event and rate.
  useEffect(() => {
    if (!event) return;

    let active = true;

    setStrainFiles([]);
    setGpsStart("");
    setResult(null);
    setError("");

    getGWOSCStrainFiles(event, null, sampleRate)
      .then(data => {
        if (!active) return;

        const files = (data.results || []).filter(item =>
          ["H1", "L1", "V1", "K1"].includes(item.detector) &&
          Number(item.sample_rate_kHz) * 1024 === sampleRate
        );

        const order = ["H1", "L1", "V1", "K1"];

        const available = [...new Set(
          files.map(item => item.detector)
        )].sort(
          (a, b) => order.indexOf(a) - order.indexOf(b)
        );

        setStrainFiles(files);

        if (!available.length) {
          setDetector("");
          setGpsStart("");
          setError(
            `No detector strain files are available for ${event} at ${sampleRate} Hz.`
          );
          return;
        }

        const selectedDetector = available.includes(detector)
          ? detector
          : available[0];

        setDetector(selectedDetector);

        const firstFile = files.find(
          item => item.detector === selectedDetector
        );

        setGpsStart(
          firstFile ? String(firstFile.gps_start) : ""
        );
      })
      .catch(err => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [event, sampleRate]);

  async function retrieveStrain() {
    setError("");
    setResult(null);

    const gps = Number(gpsStart);
    const seconds = Number(duration);

    if (!Number.isFinite(gps) || gps <= 0) {
      setError("Enter a valid GPS start time.");
      return;
    }

    if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 8) {
      setError("Duration must be greater than 0 and at most 8 seconds.");
      return;
    }

    if (seconds * sampleRate > 100000) {
      setError("Requested sample count exceeds the backend limit.");
      return;
    }

    setLoading(true);

    try {
      const data = await fetchGWOSCStrain({
        event,
        detector,
        gps_start: gps,
        duration: seconds,
        sample_rate: sampleRate,
      });

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const plotData = useMemo(() => {
    if (!result?.strain) return [];

    const rate = result.metadata.sample_rate;
    const start = result.metadata.gps_start;

    return [{
      x: result.strain.map((_, i) => i / rate),
      y: result.strain,
      type: "scatter",
      mode: "lines",
      name: `${result.detector} strain`,
      line: { width: 1, color: "#31b9d4" },
    }];
  }, [result]);

  function exportCSV() {
    if (!result) return;

    const { strain, metadata } = result;
    const rows = [
      "time_seconds,gps_time,strain",
      ...strain.map((value, i) => {
        const time = i / metadata.sample_rate;
        return `${time},${metadata.gps_start + time},${value}`;
      }),
    ];

    const blob = new Blob([rows.join("\n")], {
      type: "text/csv;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${result.event}_${result.detector}_strain.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="module-heading">
        <p className="eyebrow">REAL OBSERVATIONAL DATA</p>
        <h1>GWOSC Data Explorer</h1>
        <p>
          Retrieve and analyse real gravitational-wave detector strain
          data from the Gravitational Wave Open Science Center.
        </p>
      </div>

      <section style={panel}>
        <h2>Event and detector selection</h2>

        <label>GWOSC Catalogue</label>
        <select
          style={field}
          value={catalog}
          onChange={e => {
            setCatalog(e.target.value);
            setPage(1);
          }}
        >
          {catalogs.map(item => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>

        <label style={{ display: "block", marginTop: 15 }}>Event</label>
        <select
          style={field}
          value={event}
          onChange={e => setEvent(e.target.value)}
          disabled={loadingEvents}
        >
          {events.map(item => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>

        <div style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginTop: 12,
        }}>
          <button
            style={{ ...button, marginTop: 0 }}
            disabled={page <= 1 || loadingEvents}
            onClick={() => setPage(p => p - 1)}
          >
            Previous
          </button>
          <span>Page {page} of {numPages}</span>
          <button
            style={{ ...button, marginTop: 0 }}
            disabled={page >= numPages || loadingEvents}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </button>
        </div>

        <label style={{ display: "block", marginTop: 18 }}>Detector</label>
        <select
          style={field}
          value={detector}
          disabled={!strainFiles.length}
          onChange={e => {
            const nextDetector = e.target.value;
            setDetector(nextDetector);

            const firstFile = strainFiles.find(
              item => item.detector === nextDetector
            );

            setGpsStart(
              firstFile ? String(firstFile.gps_start) : ""
            );

            setResult(null);
          }}
        >
          {[...new Set(strainFiles.map(item => item.detector))].map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <label style={{ display: "block", marginTop: 15 }}>
          Sampling frequency
        </label>
        <select
          style={field}
          value={sampleRate}
          onChange={e => setSampleRate(Number(e.target.value))}
        >
          <option value={4096}>4096 Hz</option>
          <option value={16384}>16384 Hz</option>
        </select>

        <p style={{ marginTop: 15, opacity: 0.75 }}>
          Available matching strain files: {strainFiles.length}
        </p>
      </section>

      <section style={panel}>
        <h2>Strain retrieval parameters</h2>

        <label>GPS start time (seconds)</label>
        <input
          style={field}
          type="number"
          step="0.000001"
          value={gpsStart}
          onChange={e => setGpsStart(e.target.value)}
        />

        <label style={{ display: "block", marginTop: 15 }}>
          Duration (seconds)
        </label>
        <input
          style={field}
          type="number"
          min="0.001"
          max="8"
          step="0.1"
          value={duration}
          onChange={e => setDuration(e.target.value)}
        />

        <p style={{ opacity: 0.7, fontSize: 13 }}>
          Maximum duration: 8 seconds. Maximum sample count: 100,000.
          Actual limits are also enforced by the backend. Successfully
          downloaded GWOSC files are cached for faster subsequent retrievals.
        </p>

        <button
          style={button}
          onClick={retrieveStrain}
          disabled={loading || loadingEvents || !event}
        >
          {loading ? "DOWNLOADING / READING STRAIN..." : "FETCH REAL DETECTOR STRAIN"}
        </button>
      </section>

      {error && (
        <section style={{
          ...panel,
          borderColor: "#d65b5b",
          color: "#e87979",
        }}>
          <strong>Request error</strong>
          <p>{error}</p>
        </section>
      )}

      {result && (
        <>
          <section style={panel}>
            <h2>Detector strain time series</h2>

            <Plot
              data={plotData}
              layout={{
                autosize: true,
                height: 470,
                paper_bgcolor: "rgba(0,0,0,0)",
                plot_bgcolor: "rgba(0,0,0,0)",
                font: { color: "var(--text)" },
                margin: { l: 80, r: 25, t: 35, b: 65 },
                xaxis: {
                  title: "Time since GPS start (s)",
                  gridcolor: "rgba(128,128,128,0.2)",
                },
                yaxis: {
                  title: "Strain (dimensionless)",
                  exponentformat: "e",
                  gridcolor: "rgba(128,128,128,0.2)",
                },
                showlegend: false,
              }}
              config={{
                responsive: true,
                displaylogo: false,
                toImageButtonOptions: {
                  format: "png",
                  filename: `${result.event}_${result.detector}_strain`,
                },
              }}
              style={{ width: "100%" }}
              useResizeHandler
            />

            <button style={button} onClick={exportCSV}>
              EXPORT STRAIN AS CSV
            </button>
          </section>

          <section style={panel}>
            <h2>Data metadata</h2>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
              gap: 18,
            }}>
              {[
                ["Event", result.event],
                ["Detector", result.detector],
                ["GPS start", result.metadata.gps_start],
                ["GPS end", result.metadata.gps_end],
                ["Duration", `${result.metadata.duration_seconds} s`],
                ["Sampling frequency", `${result.metadata.sample_rate} Hz`],
                ["Sample count", result.metadata.sample_count],
                ["Units", result.metadata.units],
                ["License", result.metadata.license],
              ].map(([label, value]) => (
                <div key={label}>
                  <small style={{ opacity: 0.65 }}>{label}</small>
                  <div style={{ fontWeight: 600, overflowWrap: "anywhere" }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>

            <hr style={{ opacity: 0.2, margin: "22px 0" }} />

            <p>{result.metadata.attribution}</p>

            <a
              href={result.metadata.source_url}
              target="_blank"
              rel="noreferrer"
              style={{ color: "#31b9d4", overflowWrap: "anywhere" }}
            >
              Open original GWOSC HDF5 data file
            </a>

            <p style={{ fontSize: 13, opacity: 0.65 }}>
              Data are provided by GWOSC. Users should consult the source
              documentation and data-quality information before conducting
              scientific analyses.
            </p>
          </section>
        </>
      )}

      <section style={panel}>
        <h2>Data source</h2>
        <p>
          Gravitational Wave Open Science Center (GWOSC), providing
          publicly accessible gravitational-wave data from the
          LIGO–Virgo–KAGRA collaboration.
        </p>
        <a
          href="https://gwosc.org/"
          target="_blank"
          rel="noreferrer"
          style={{ color: "#31b9d4" }}
        >
          GWOSC official website
        </a>
      </section>
    </>
  );
}
