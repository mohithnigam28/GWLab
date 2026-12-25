import { useState } from "react";
import Plot from "react-plotly.js";
import { generateCompactBinaryWaveform } from "../services/api";

const plotLayout = {
  autosize: true,
  paper_bgcolor: "rgba(0,0,0,0)",
  plot_bgcolor: "rgba(0,0,0,0)",
  font: { color: "#dce5f2", size: 12 },
  margin: { l: 85, r: 30, t: 30, b: 65 },
  xaxis: {
    gridcolor: "#27364b",
    zerolinecolor: "#52647b",
    automargin: true,
    autorange: true,
  },
  yaxis: {
    gridcolor: "#27364b",
    zerolinecolor: "#52647b",
    automargin: true,
    autorange: true,
    exponentformat: "power",
    showexponent: "all",
  },
  legend: {
    orientation: "h",
    y: 1.12,
  },
  hovermode: "x unified",
};

function getExtent(values) {
  const valid = values.filter(Number.isFinite);

  if (!valid.length) return null;

  const min = Math.min(...valid);
  const max = Math.max(...valid);

  if (min === max) {
    const padding = Math.abs(min) * 0.01 || 1;
    return [min - padding, max + padding];
  }

  const padding = (max - min) * 0.015;
  return [min - padding, max + padding];
}

export default function BBHSimulator({ onAnalyze }) {
  const [sourceType, setSourceType] = useState("BBH");

  const [mass1, setMass1] = useState(30);
  const [mass2, setMass2] = useState(30);
  const [distance, setDistance] = useState(100);
  const [inclination, setInclination] = useState(0);
  const [spin1, setSpin1] = useState(0);
  const [spin2, setSpin2] = useState(0);
  const [fLower, setFLower] = useState(30);
  const [sampleRate, setSampleRate] = useState(1024);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const defaults = {
    BBH: [30, 30],
    BNS: [1.4, 1.4],
    NSBH: [10, 1.4],
  };

  function changeSource(type) {
    setSourceType(type);
    setMass1(defaults[type][0]);
    setMass2(defaults[type][1]);
    setResult(null);
    setError("");
  }

  async function generateWaveform() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await generateCompactBinaryWaveform({
        source_type: sourceType,
        mass1: Number(mass1),
        mass2: Number(mass2),
        f_lower: Number(fLower),
        sample_rate: Number(sampleRate),
        approximant: "TaylorT4",
        distance_mpc: Number(distance),
        inclination: Number(inclination) * Math.PI / 180,
        spin1z: Number(spin1),
        spin2z: Number(spin2),
        coa_phase: 0,
      });

      const waveform = data.waveform ?? data;

      if (
        !Array.isArray(waveform.time) ||
        !Array.isArray(waveform.h_plus) ||
        !Array.isArray(waveform.h_cross) ||
        waveform.time.length === 0 ||
        waveform.time.length !== waveform.h_plus.length ||
        waveform.time.length !== waveform.h_cross.length
      ) {
        throw new Error(
          "The backend response does not contain valid waveform arrays."
        );
      }

      setResult(waveform);

    } catch (err) {
      setError(err.message || "Unable to generate waveform.");
    } finally {
      setLoading(false);
    }
  }

  function sendToAnalysis() {
    if (!result || !onAnalyze) return;

    onAnalyze({
      strain: result.h_plus,
      sample_rate: result.sample_rate,
      source_type: result.source_type,
      mass1: result.mass1,
      mass2: result.mass2,
      distance_mpc: result.distance_mpc,
    });
  }

  const card = (label, value) => (
    <div className="stat-card" key={label}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );

  const timeRange = result ? getExtent(result.time) : null;
  const frequencyRange = result ? getExtent(result.frequencies) : null;

  return (
    <div className="simulator-container">

      <div className="page-heading">
        <h1>Compact Binary Simulator</h1>
        <p>
          Numerical gravitational-wave generation using
          the PyCBC waveform engine.
        </p>
      </div>

      <div className="simulator-panel">
        <h2>Source Configuration</h2>

        <div className="control-grid">

          <div className="control-group">
            <label>Binary System</label>
            <select
              value={sourceType}
              onChange={(e) => changeSource(e.target.value)}
            >
              <option value="BBH">Binary Black Hole</option>
              <option value="BNS">Binary Neutron Star</option>
              <option value="NSBH">Neutron Star–Black Hole</option>
            </select>
          </div>

          <div className="control-group">
            <label>Mass 1 (Solar Masses)</label>
            <input
              type="number"
              min="0.1"
              max="200"
              step="0.1"
              value={mass1}
              onChange={(e) => setMass1(e.target.value)}
            />
          </div>

          <div className="control-group">
            <label>Mass 2 (Solar Masses)</label>
            <input
              type="number"
              min="0.1"
              max="200"
              step="0.1"
              value={mass2}
              onChange={(e) => setMass2(e.target.value)}
            />
          </div>

          <div className="control-group">
            <label>Luminosity Distance (Mpc)</label>
            <input
              type="number"
              min="0.1"
              max="10000"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
            />
          </div>

          <div className="control-group">
            <label>Inclination (Degrees)</label>
            <input
              type="number"
              min="0"
              max="180"
              value={inclination}
              onChange={(e) => setInclination(e.target.value)}
            />
          </div>

          <div className="control-group">
            <label>Lower Frequency (Hz)</label>
            <input
              type="number"
              min="1"
              max="4000"
              value={fLower}
              onChange={(e) => setFLower(e.target.value)}
            />
          </div>

          <div className="control-group">
            <label>Sampling Rate (Hz)</label>
            <select
              value={sampleRate}
              onChange={(e) => setSampleRate(Number(e.target.value))}
            >
              <option value={512}>512</option>
              <option value={1024}>1024</option>
              <option value={2048}>2048</option>
              <option value={4096}>4096</option>
            </select>
          </div>

          <div className="control-group">
            <label>Primary Aligned Spin</label>
            <input
              type="number"
              min="-1"
              max="1"
              step="0.05"
              value={spin1}
              onChange={(e) => setSpin1(e.target.value)}
            />
          </div>

          <div className="control-group">
            <label>Secondary Aligned Spin</label>
            <input
              type="number"
              min="-1"
              max="1"
              step="0.05"
              value={spin2}
              onChange={(e) => setSpin2(e.target.value)}
            />
          </div>

        </div>

        <button
          className="primary-button"
          onClick={generateWaveform}
          disabled={loading}
        >
          {loading ? "Generating..." : "Generate Gravitational Wave"}
        </button>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
      </div>

      {result && (
        <>
          <div className="simulator-panel">
            <h2>Scientific Parameters</h2>

            <div className="stats-grid">
              {card("Source", result.source_type)}
              {card("Chirp Mass", `${result.chirp_mass.toFixed(4)} M☉`)}
              {card("Total Mass", `${result.total_mass.toFixed(3)} M☉`)}
              {card("Mass Ratio", result.mass_ratio.toFixed(4))}
              {card("Duration", `${result.duration.toFixed(4)} s`)}
              {card("Frequency Resolution", `${result.frequency_resolution.toFixed(5)} Hz`)}
              {card("Number of Samples", result.number_of_samples)}
              {card("Approximant", result.approximant)}
            </div>
          </div>

          <div className="simulator-panel">
            <h2>Gravitational Wave Polarizations</h2>

            <p style={{ fontSize: "13px", opacity: 0.75 }}>
              Displaying the complete generated time series.
              Time-axis limits are calculated from the waveform data.
            </p>

            <Plot
              data={[
                {
                  x: result.time,
                  y: result.h_plus,
                  type: "scatter",
                  mode: "lines",
                  name: "h+",
                  line: { width: 2 },
                },
                {
                  x: result.time,
                  y: result.h_cross,
                  type: "scatter",
                  mode: "lines",
                  name: "h×",
                  line: { width: 2 },
                },
              ]}
              layout={{
                ...plotLayout,
                uirevision: `time-${result.duration}`,
                xaxis: {
                  ...plotLayout.xaxis,
                  title: "Time (s)",
                  range: timeRange || undefined,
                  autorange: !timeRange,
                },
                yaxis: {
                  ...plotLayout.yaxis,
                  title: "Strain",
                  autorange: true,
                },
              }}
              useResizeHandler
              style={{ width: "100%", height: "430px" }}
              config={{
                responsive: true,
                displaylogo: false,
              }}
            />
          </div>

          <div className="simulator-panel">
            <h2>Frequency-Domain Amplitude</h2>

            <Plot
              data={[
                {
                  x: result.frequencies,
                  y: result.amplitude_plus,
                  type: "scatter",
                  mode: "lines",
                  name: "|h+(f)|",
                  line: { width: 2 },
                },
                {
                  x: result.frequencies,
                  y: result.amplitude_cross,
                  type: "scatter",
                  mode: "lines",
                  name: "|h×(f)|",
                  line: { width: 2 },
                },
              ]}
              layout={{
                ...plotLayout,
                uirevision: `frequency-${result.number_of_samples}`,
                xaxis: {
                  ...plotLayout.xaxis,
                  title: "Frequency (Hz)",
                  type: "linear",
                  range: frequencyRange || undefined,
                  autorange: !frequencyRange,
                },
                yaxis: {
                  ...plotLayout.yaxis,
                  title: "Fourier Amplitude (strain·s)",
                  autorange: true,
                },
              }}
              useResizeHandler
              style={{ width: "100%", height: "430px" }}
              config={{
                responsive: true,
                displaylogo: false,
              }}
            />
          </div>

          <div className="simulator-panel">
            <h2>Scientific Analysis</h2>

            <p>
              Transfer the generated plus-polarization waveform
              to the Scientific Analysis module.
            </p>

            <button
              className="primary-button"
              onClick={sendToAnalysis}
              disabled={!onAnalyze}
            >
              Analyse This Waveform
            </button>
          </div>
        </>
      )}

    </div>
  );
}
