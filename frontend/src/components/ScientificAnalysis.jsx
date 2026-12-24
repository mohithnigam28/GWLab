import { useCallback, useEffect, useState } from "react";
import Plot from "react-plotly.js";
import { calculateSpectrum } from "../services/api";

const plotLayout = {
  paper_bgcolor: "#101b2c",
  plot_bgcolor: "#101b2c",
  font: {
    color: "#dce6f5",
    family: "Inter, sans-serif",
  },
  autosize: true,
  margin: { l: 75, r: 25, t: 35, b: 65 },
  xaxis: {
    title: "Frequency (Hz)",
    gridcolor: "#26364c",
    zerolinecolor: "#26364c",
  },
  yaxis: {
    gridcolor: "#26364c",
    zerolinecolor: "#26364c",
  },
};

export default function ScientificAnalysis({ initialSignal }) {
  const importedValues = initialSignal?.strain;

  const validImportedSignal =
    Array.isArray(importedValues) && importedValues.length >= 2;

  const [strain, setStrain] = useState(
    () => validImportedSignal ? importedValues.join(", ") : ""
  );

  const [sampleRate, setSampleRate] = useState(
    () => initialSignal?.sample_rate ?? 1024
  );

  const [segmentDuration, setSegmentDuration] = useState(0.125);
  const [overlap, setOverlap] = useState(0.5);

  const [sourceInfo, setSourceInfo] = useState(
    () => validImportedSignal ? initialSignal : null
  );

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyseValues = useCallback(
    async (values, rate, duration, overlapValue) => {
      setLoading(true);
      setError("");
      setResults(null);

      try {
        const result = await calculateSpectrum({
          strain: values,
          sample_rate: Number(rate),
          segment_duration: Number(duration),
          overlap: Number(overlapValue),
          window: "hann",
        });

        if (
          !result.frequencies ||
          !result.psd ||
          !result.asd ||
          !result.metadata
        ) {
          throw new Error(
            "The backend returned an unexpected spectrum response."
          );
        }

        setResults(result);

      } catch (err) {
        setError(err.message || "Unable to analyse the signal.");

      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Automatically analyse an imported waveform.
  useEffect(() => {
    if (!initialSignal) return;

    const timer = setTimeout(() => {
      const values = initialSignal.strain;

      if (!Array.isArray(values) || values.length < 2) {
        setError(
          "The imported waveform does not contain enough samples."
        );
        return;
      }

      setStrain(values.join(", "));
      setSampleRate(initialSignal.sample_rate);
      setSourceInfo(initialSignal);

      analyseValues(
        values,
        initialSignal.sample_rate,
        segmentDuration,
        overlap
      );
    }, 0);

    return () => clearTimeout(timer);

  }, [
    initialSignal,
    segmentDuration,
    overlap,
    analyseValues,
  ]);

  async function runAnalysis() {
    const strainValues = strain
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number);

    if (
      strainValues.length < 2 ||
      !strainValues.every(Number.isFinite)
    ) {
      setError("Enter at least two valid finite strain samples.");
      return;
    }

    if (
      !Number.isFinite(Number(sampleRate)) ||
      Number(sampleRate) <= 0
    ) {
      setError("Sampling frequency must be positive.");
      return;
    }

    if (
      !Number.isFinite(Number(segmentDuration)) ||
      Number(segmentDuration) <= 0
    ) {
      setError("Segment duration must be positive.");
      return;
    }

    if (
      !Number.isFinite(Number(overlap)) ||
      Number(overlap) < 0 ||
      Number(overlap) >= 1
    ) {
      setError("Overlap must be between 0 and less than 1.");
      return;
    }

    await analyseValues(
      strainValues,
      sampleRate,
      segmentDuration,
      overlap
    );
  }

  const metadata = results?.metadata;

  return (
    <div className="analysis-page">

      <div className="analysis-heading">
        <div>
          <p className="eyebrow">SCIENTIFIC DATA ANALYSIS</p>
          <h1>Scientific Analysis</h1>

          <p>
            Investigate the spectral properties of gravitational-wave
            signals using power spectral density and amplitude
            spectral density estimation.
          </p>
        </div>

        <div className="analysis-heading-badge">
          SIGNAL ANALYSIS
        </div>
      </div>

      <section className="analysis-panel">

        <div className="analysis-section-heading">
          <div>
            <p className="eyebrow">INPUT CONFIGURATION</p>
            <h2>Signal Configuration</h2>
          </div>

          <span className="analysis-step">01 / CONFIGURE</span>
        </div>

        {sourceInfo && (
          <div className="imported-signal">
            <div className="imported-signal-header">
              <span className="import-indicator"></span>
              <strong>Waveform imported successfully</strong>
            </div>

            <div className="imported-signal-grid">
              <div>
                <span>Source</span>
                <strong>
                  {sourceInfo.source_type || "Compact Binary"}
                </strong>
              </div>

              <div>
                <span>Mass 1</span>
                <strong>{sourceInfo.mass1} M☉</strong>
              </div>

              <div>
                <span>Mass 2</span>
                <strong>{sourceInfo.mass2} M☉</strong>
              </div>

              <div>
                <span>Distance</span>
                <strong>{sourceInfo.distance_mpc} Mpc</strong>
              </div>

              <div>
                <span>Sampling rate</span>
                <strong>{sourceInfo.sample_rate} Hz</strong>
              </div>

              <div>
                <span>Samples</span>
                <strong>
                  {sourceInfo.strain.length.toLocaleString()}
                </strong>
              </div>
            </div>
          </div>
        )}

        <div className="analysis-form-grid">

          <div className="analysis-field analysis-field-full">
            <label>Strain Samples</label>

            <textarea
              value={strain}
              onChange={(e) => setStrain(e.target.value)}
              placeholder="Enter comma-separated strain samples..."
            />

            <small>
              The analysis uses the supplied time-domain strain samples.
            </small>
          </div>

          <div className="analysis-field">
            <label>Sampling Frequency (Hz)</label>

            <input
              type="number"
              min="1"
              value={sampleRate}
              onChange={(e) => setSampleRate(e.target.value)}
            />
          </div>

          <div className="analysis-field">
            <label>Segment Duration (seconds)</label>

            <input
              type="number"
              min="0.001"
              step="0.001"
              value={segmentDuration}
              onChange={(e) => setSegmentDuration(e.target.value)}
            />
          </div>

          <div className="analysis-field">
            <label>Segment Overlap (0–&lt;1)</label>

            <input
              type="number"
              min="0"
              max="0.99"
              step="0.05"
              value={overlap}
              onChange={(e) => setOverlap(e.target.value)}
            />
          </div>

        </div>

        <div className="analysis-actions">
          <button
            className="analysis-run-button"
            onClick={runAnalysis}
            disabled={loading}
          >
            {loading ? "Calculating..." : "↗  Calculate PSD + ASD"}
          </button>

          {results && !loading && (
            <span className="analysis-success">
              ✓ Analysis completed
            </span>
          )}
        </div>

        {error && (
          <div className="analysis-error">
            {error}
          </div>
        )}

      </section>

      {results && metadata && (
        <section className="analysis-results">

          <div className="analysis-section-heading">
            <div>
              <p className="eyebrow">COMPUTATIONAL OUTPUT</p>
              <h2>Analysis Results</h2>
            </div>

            <span className="analysis-step">02 / RESULTS</span>
          </div>

          <div className="analysis-metadata">

            <div>
              <strong>Sampling Frequency</strong>
              <span>{metadata.sample_rate} Hz</span>
            </div>

            <div>
              <strong>Segment Duration</strong>
              <span>{metadata.segment_duration} s</span>
            </div>

            <div>
              <strong>Frequency Resolution</strong>
              <span>{metadata.frequency_resolution} Hz</span>
            </div>

            <div>
              <strong>Window Function</strong>
              <span>{metadata.window}</span>
            </div>

          </div>

          <section className="analysis-chart">
            <div className="chart-heading">
              <div>
                <p className="eyebrow">FREQUENCY DOMAIN</p>
                <h3>Power Spectral Density</h3>
              </div>

              <span>PSD</span>
            </div>

            <Plot
              data={[
                {
                  x: results.frequencies,
                  y: results.psd,
                  type: "scatter",
                  mode: "lines",
                  name: "PSD",
                  line: { color: "#48c9dc", width: 2 },
                },
              ]}
              layout={{
                ...plotLayout,
                yaxis: {
                  ...plotLayout.yaxis,
                  title: "PSD (strain²/Hz)",
                  type: "log",
                },
              }}
              useResizeHandler
              style={{ width: "100%", height: "400px" }}
              config={{ responsive: true, displaylogo: false }}
            />
          </section>

          <section className="analysis-chart">
            <div className="chart-heading">
              <div>
                <p className="eyebrow">FREQUENCY DOMAIN</p>
                <h3>Amplitude Spectral Density</h3>
              </div>

              <span>ASD</span>
            </div>

            <Plot
              data={[
                {
                  x: results.frequencies,
                  y: results.asd,
                  type: "scatter",
                  mode: "lines",
                  name: "ASD",
                  line: { color: "#a58bff", width: 2 },
                },
              ]}
              layout={{
                ...plotLayout,
                yaxis: {
                  ...plotLayout.yaxis,
                  title: "ASD (strain/√Hz)",
                  type: "log",
                },
              }}
              useResizeHandler
              style={{ width: "100%", height: "400px" }}
              config={{ responsive: true, displaylogo: false }}
            />
          </section>

          <div className="analysis-note">
            <strong>Scientific information</strong>
            <p>
              PSD units: {metadata.psd_units}
              <br />
              ASD units: {metadata.asd_units}
              <br />
              ASD is calculated as the square root of PSD.
              <br />
              The PSD estimate uses Welch's method with the selected
              window function, segment duration and overlap.
            </p>
          </div>

        </section>
      )}

    </div>
  );
}
