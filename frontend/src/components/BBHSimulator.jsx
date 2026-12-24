import { useState } from "react";
import Plot from "react-plotly.js";

const API_URL = "http://localhost:8000";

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

function BinaryAnimation({ mass1, mass2 }) {
  const m1 = Math.max(0.1, Number(mass1) || 0.1);
  const m2 = Math.max(0.1, Number(mass2) || 0.1);
  const totalMass = m1 + m2;

  const size1 = Math.min(76, Math.max(25, 25 + Math.sqrt(m1) * 4));
  const size2 = Math.min(76, Math.max(25, 25 + Math.sqrt(m2) * 4));

  const animationDuration = Math.max(
    2.8,
    Math.min(7, 7 - totalMass / 100)
  );

  return (
    <div className="binary-animation-panel">
      <style>{`
        .binary-animation-panel {
          width: 100%;
          min-height: 350px;
          border-radius: 15px;
          overflow: hidden;
          position: relative;
          background:
            radial-gradient(ellipse at center, #20234c 0%, #11152e 48%, #090d1c 100%);
          border: 1px solid rgba(139, 130, 255, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 18px;
        }

        .binary-animation-panel .space-label {
          position: absolute;
          top: 16px;
          left: 18px;
          color: #b9c4e5;
          font-size: 12px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .binary-animation-panel .space-caption {
          position: absolute;
          bottom: 15px;
          text-align: center;
          width: 100%;
          color: #aeb9d5;
          font-size: 12px;
        }

        .binary-animation-panel .binary-scene {
          position: relative;
          width: 300px;
          height: 260px;
          max-width: 90%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .binary-animation-panel .wave-ring {
          position: absolute;
          width: 100px;
          height: 100px;
          border: 1px solid rgba(108, 206, 255, 0.65);
          border-radius: 50%;
          animation: gw-wave 3s ease-out infinite;
        }

        .binary-animation-panel .wave-ring:nth-child(2) {
          animation-delay: 1s;
        }

        .binary-animation-panel .wave-ring:nth-child(3) {
          animation-delay: 2s;
        }

        @keyframes gw-wave {
          0% { transform: scale(0.7); opacity: 0.8; }
          100% { transform: scale(2.8); opacity: 0; }
        }

        .binary-animation-panel .orbit-arm {
          position: absolute;
          width: 0;
          height: 0;
          animation: binary-orbit ${animationDuration}s linear infinite;
        }

        .binary-animation-panel .orbit-arm.second {
          animation-delay: -${animationDuration / 2}s;
        }

        @keyframes binary-orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .binary-animation-panel .inspiral-radius {
          transform: translateX(92px);
          animation: binary-inspiral 8s ease-in-out infinite alternate;
        }

        .binary-animation-panel .orbit-arm.second .inspiral-radius {
          animation-delay: -8s;
        }

        @keyframes binary-inspiral {
          0% { transform: translateX(105px); }
          100% { transform: translateX(38px); }
        }

        .binary-animation-panel .celestial-body {
          border-radius: 50%;
          position: relative;
          box-shadow: 0 0 22px currentColor, 0 0 50px currentColor;
        }

        .binary-animation-panel .body-one {
          background: radial-gradient(circle at 30% 25%, #ffffff, #9d83ff 30%, #4b35a8 75%);
          color: #9279ff;
        }

        .binary-animation-panel .body-two {
          background: radial-gradient(circle at 30% 25%, #ffffff, #62e7ef 30%, #167ca6 75%);
          color: #52d9ed;
        }

        .binary-animation-panel .central-glow {
          position: absolute;
          width: 35px;
          height: 35px;
          border-radius: 50%;
          background: #a99aff;
          opacity: 0.35;
          filter: blur(17px);
          animation: merger-glow 2s ease-in-out infinite alternate;
        }

        @keyframes merger-glow {
          from { transform: scale(0.7); opacity: 0.2; }
          to { transform: scale(2); opacity: 0.8; }
        }

        @media (prefers-reduced-motion: reduce) {
          .binary-animation-panel *,
          .binary-animation-panel *::before {
            animation-play-state: paused !important;
          }
        }

        @media (max-width: 480px) {
          .binary-animation-panel { min-height: 300px; }
          .binary-animation-panel .binary-scene {
            transform: scale(0.8);
          }
        }
      `}</style>

      <span className="space-label">Binary system • Schematic animation</span>

      <div className="binary-scene">
        <div className="wave-ring" />
        <div className="wave-ring" />
        <div className="wave-ring" />

        <div className="central-glow" />

        <div className="orbit-arm">
          <div className="inspiral-radius">
            <div
              className="celestial-body body-one"
              style={{ width: size1, height: size1 }}
            />
          </div>
        </div>

        <div className="orbit-arm second">
          <div className="inspiral-radius">
            <div
              className="celestial-body body-two"
              style={{ width: size2, height: size2 }}
            />
          </div>
        </div>
      </div>

      <span className="space-caption">
        Orbiting bodies → inward inspiral → merger → gravitational radiation
      </span>
    </div>
  );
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
      const response = await fetch(
        `${API_URL}/api/waveform/compact-binary`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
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
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }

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

      <div className="simulator-panel">
        <h2>Binary System Visualisation</h2>

        <p>
          Visual representation of two compact objects orbiting
          and spiralling inward as they emit gravitational radiation.
        </p>

        <BinaryAnimation mass1={mass1} mass2={mass2} />

        <p style={{ fontSize: "12px", opacity: 0.7, marginTop: "12px" }}>
          Note: This is a schematic animation illustrating the inspiral
          process. It is not a numerical orbital simulation.
        </p>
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
