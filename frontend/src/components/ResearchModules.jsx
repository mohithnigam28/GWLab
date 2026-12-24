import { useMemo, useState } from "react";
import Plot from "react-plotly.js";

const panel = {
  background: "var(--panel)",
  border: "1px solid var(--border)",
  borderRadius: "14px",
  padding: "22px",
  marginBottom: "20px",
  color: "var(--text)",
};

const inputStyle = {
  background: "var(--input)",
  color: "var(--text)",
  border: "1px solid var(--border)",
  borderRadius: "7px",
  padding: "11px",
  width: "100%",
};

const buttonStyle = {
  background: "linear-gradient(120deg,#7565e8,#24b8cf)",
  color: "white",
  border: 0,
  borderRadius: "8px",
  padding: "11px 18px",
  cursor: "pointer",
  marginTop: "12px",
};

function Chart({ data, title, xTitle = "Time (s)", yTitle = "Relative strain" }) {
  return (
    <Plot
      data={data}
      layout={{
        title: { text: title, font: { size: 17 } },
        autosize: true,
        height: 350,
        paper_bgcolor: "transparent",
        plot_bgcolor: "transparent",
        font: { color: "#b9c6df" },
        xaxis: { title: xTitle, gridcolor: "#29344c", zerolinecolor: "#39445d" },
        yaxis: { title: yTitle, gridcolor: "#29344c", zerolinecolor: "#39445d" },
        margin: { l: 70, r: 20, t: 55, b: 60 },
        legend: { orientation: "h" },
      }}
      config={{ responsive: true, displaylogo: false }}
      style={{ width: "100%" }}
    />
  );
}

const sources = {
  "Binary Black Holes": {
    tag: "COMPACT BINARY COALESCENCE",
    description: "Two compact black holes orbit one another, lose orbital energy through gravitational radiation, and eventually merge into a single remnant black hole.",
    stages: ["Inspiral", "Merger", "Ringdown"],
    details: "The inspiral produces a characteristic increasing-frequency chirp. The merger is strongly nonlinear, followed by damped oscillations of the remnant black hole.",
    waveform: "chirp",
    facts: ["Strong-field gravity", "Increasing-frequency chirp", "Final black-hole remnant"],
  },
  "Binary Neutron Stars": {
    tag: "COMPACT BINARY COALESCENCE",
    description: "Two neutron stars orbit each other, gradually inspiral and eventually collide. The merger can produce a massive neutron star or black hole, together with electromagnetic emission.",
    stages: ["Inspiral", "Contact and merger", "Post-merger"],
    details: "The late inspiral and merger can carry information about neutron-star matter through tidal effects and post-merger dynamics.",
    waveform: "chirp",
    facts: ["Tidal deformation", "Possible kilonova", "Dense nuclear matter"],
  },
  "Neutron Star–Black Hole": {
    tag: "COMPACT BINARY COALESCENCE",
    description: "A neutron star and black hole orbit each other. Depending on the masses and spins, the neutron star may be tidally disrupted or swallowed largely intact.",
    stages: ["Inspiral", "Disruption or plunge", "Remnant"],
    details: "The gravitational waveform depends on the binary parameters and whether tidal disruption occurs outside the black-hole horizon.",
    waveform: "chirp",
    facts: ["Mass-asymmetric binary", "Possible tidal disruption", "Black-hole remnant"],
  },
  "Core-Collapse Supernova": {
    tag: "TRANSIENT ASTROPHYSICAL SOURCE",
    description: "The core of a massive star collapses. Asymmetric fluid motions, convection, rotation and instabilities can generate gravitational waves during the collapse and explosion.",
    stages: ["Core collapse", "Proto-neutron-star dynamics", "Explosion and settling"],
    details: "The signal is generally a complex, short-lived transient. Its detailed morphology depends on the progenitor, rotation, equation of state and multidimensional hydrodynamics.",
    waveform: "burst",
    facts: ["Asymmetric collapse", "Neutrino and fluid dynamics", "Complex transient signal"],
  },
  "Rotating Neutron Star": {
    tag: "CONTINUOUS GRAVITATIONAL WAVES",
    description: "A rotating neutron star with a non-axisymmetric mass distribution can emit gravitational waves for many rotation cycles.",
    stages: ["Rapid rotation", "Persistent quadrupole emission", "Spin-down"],
    details: "A non-zero time-varying mass quadrupole produces a nearly periodic signal. The frequency is commonly related to twice the stellar rotation frequency for a simple triaxial model.",
    waveform: "continuous",
    facts: ["Long-duration signal", "Nearly periodic", "Possible neutron-star asymmetry"],
  },
  "Unmodelled Burst": {
    tag: "BURST GRAVITATIONAL WAVES",
    description: "Burst searches target short-duration transient signals whose detailed waveform may not be accurately predicted in advance.",
    stages: ["Transient source activity", "Rapid GW emission", "Signal fades"],
    details: "Potential sources include core-collapse supernovae, compact-object mergers and other energetic transient phenomena. A burst is a signal morphology, not a unique source class.",
    waveform: "burst",
    facts: ["Short duration", "Broad range of morphologies", "May be poorly modelled"],
  },
};

function SourceArtwork({ source }) {
  const binary = ["Binary Black Holes", "Binary Neutron Stars", "Neutron Star–Black Hole"].includes(source);

  return (
    <div className="source-artwork">
      <div className="artwork-label">SCHEMATIC SOURCE VISUALISATION</div>
      <svg viewBox="0 0 650 290" role="img" aria-label={`Schematic illustration of ${source}`}>
        <defs>
          <radialGradient id="starGlow">
            <stop offset="0%" stopColor="#fff2bc" />
            <stop offset="45%" stopColor="#f7a65a" />
            <stop offset="100%" stopColor="#e65a79" stopOpacity="0.1" />
          </radialGradient>
          <radialGradient id="blackHole">
            <stop offset="0%" stopColor="#050711" />
            <stop offset="65%" stopColor="#10172b" />
            <stop offset="85%" stopColor="#a28cff" />
            <stop offset="100%" stopColor="#a28cff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="neutron">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#70e8ff" />
            <stop offset="100%" stopColor="#4785ff" stopOpacity="0.1" />
          </radialGradient>
        </defs>

        {binary && <>
          <ellipse cx="325" cy="145" rx="185" ry="70" fill="none" stroke="#7e72e9" strokeDasharray="5 8" opacity=".5" />
          <ellipse cx="325" cy="145" rx="130" ry="48" fill="none" stroke="#35c6d9" strokeDasharray="3 7" opacity=".4" />
          <path d="M140 145 Q325 5 510 145 Q325 285 140 145" fill="none" stroke="#7b6fe0" opacity=".35" />
          <circle className="binary-object object-one" cx="250" cy="145" r={source === "Binary Black Holes" ? 55 : 35} fill={source === "Binary Black Holes" ? "url(#blackHole)" : "url(#neutron)"} />
          <circle className="binary-object object-two" cx="400" cy="145" r={source === "Neutron Star–Black Hole" ? 55 : source === "Binary Black Holes" ? 43 : 35} fill={source === "Neutron Star–Black Hole" ? "url(#blackHole)" : source === "Binary Black Holes" ? "url(#blackHole)" : "url(#neutron)"} />
          <text x="325" y="265" textAnchor="middle" fill="#a9b9d5" fontSize="12">ORBITAL INSPIRAL → MERGER</text>
        </>}

        {source === "Core-Collapse Supernova" && <>
          <circle cx="325" cy="140" r="65" fill="url(#starGlow)" opacity=".9" />
          <circle cx="325" cy="140" r="27" fill="#f8d6a0" />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = i * Math.PI / 6;
            const x1 = 325 + Math.cos(angle) * 65;
            const y1 = 140 + Math.sin(angle) * 65;
            const x2 = 325 + Math.cos(angle) * 135;
            const y2 = 140 + Math.sin(angle) * 110;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f59a69" strokeWidth="3" opacity=".65" />;
          })}
          <circle cx="325" cy="140" r="100" fill="none" stroke="#f6a56d" strokeDasharray="4 9" opacity=".6" />
          <text x="325" y="270" textAnchor="middle" fill="#a9b9d5" fontSize="12">ASYMMETRIC CORE COLLAPSE</text>
        </>}

        {source === "Rotating Neutron Star" && <>
          <ellipse cx="325" cy="140" rx="120" ry="42" fill="none" stroke="#6c8cf1" strokeDasharray="4 7" />
          <ellipse cx="325" cy="140" rx="80" ry="30" fill="none" stroke="#6c8cf1" opacity=".4" />
          <circle cx="325" cy="140" r="47" fill="url(#neutron)" />
          <ellipse cx="325" cy="140" rx="48" ry="40" fill="none" stroke="#c4f6ff" strokeWidth="3" transform="rotate(25 325 140)" />
          <path d="M325 80 L325 15 M325 200 L325 265" stroke="#71dfff" strokeWidth="2" strokeDasharray="5 5" />
          <text x="325" y="280" textAnchor="middle" fill="#a9b9d5" fontSize="12">ROTATING NON-AXISYMMETRIC STAR</text>
        </>}

        {source === "Unmodelled Burst" && <>
          <circle cx="325" cy="140" r="38" fill="url(#starGlow)" />
          {Array.from({ length: 16 }, (_, i) => {
            const angle = i * Math.PI / 8;
            return <line key={i} x1={325 + Math.cos(angle)*48} y1={140 + Math.sin(angle)*48} x2={325 + Math.cos(angle)*125} y2={140 + Math.sin(angle)*105} stroke="#a48aff" strokeWidth="2" opacity=".65" />;
          })}
          <circle cx="325" cy="140" r="105" fill="none" stroke="#9b83ff" strokeDasharray="4 7" />
          <text x="325" y="270" textAnchor="middle" fill="#a9b9d5" fontSize="12">SHORT-DURATION TRANSIENT EVENT</text>
        </>}
      </svg>
    </div>
  );
}

function waveformFor(type) {
  const t = Array.from({ length: 1200 }, (_, i) => i / 1200);
  let y;

  if (type === "chirp") {
    y = t.map(v => {
      const envelope = Math.min(1, Math.pow(Math.max(0, v) / 0.96, 1.3));
      const phase = 2 * Math.PI * (8 * v + 28 * v * v);
      return envelope * Math.sin(phase);
    });
  } else if (type === "continuous") {
    y = t.map(v => 0.65 * Math.sin(2 * Math.PI * 35 * v) + 0.12 * Math.sin(2 * Math.PI * 70 * v));
  } else {
    y = t.map(v => {
      const envelope = Math.exp(-Math.pow((v - 0.5) / 0.075, 2));
      return envelope * (Math.sin(2 * Math.PI * 65 * v) + 0.3 * Math.sin(2 * Math.PI * 105 * v));
    });
  }

  return { t, y };
}

function SourceVisualiser() {
  const [source, setSource] = useState("Binary Black Holes");
  const info = sources[source];
  const wave = useMemo(() => waveformFor(info.waveform), [info.waveform]);

  return (
    <>
      <div className="module-heading">
        <p className="eyebrow">ASTROPHYSICAL SOURCE LIBRARY</p>
        <h1>GW Source Visualiser</h1>
        <p>Explore the astrophysical mechanisms responsible for producing gravitational waves.</p>
      </div>

      <div style={panel}>
        <label className="field-label">SELECT ASTROPHYSICAL SOURCE</label>
        <select style={inputStyle} value={source} onChange={e => setSource(e.target.value)}>
          {Object.keys(sources).map(name => <option key={name}>{name}</option>)}
        </select>
      </div>

      <SourceArtwork source={source} />

      <div className="source-info-grid">
        <div style={panel}>
          <p className="eyebrow">{info.tag}</p>
          <h2>{source}</h2>
          <p className="module-description">{info.description}</p>
          <h3>Physical process</h3>
          <div className="stage-list">
            {info.stages.map((stage, i) => (
              <div className="stage-item" key={stage}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <strong>{stage}</strong>
                {i !== info.stages.length - 1 && <i>→</i>}
              </div>
            ))}
          </div>
        </div>
        <div style={panel}>
          <h3>Key characteristics</h3>
          {info.facts.map(fact => (
            <div className="fact-row" key={fact}><span>✦</span>{fact}</div>
          ))}
          <h3>Scientific context</h3>
          <p className="module-description">{info.details}</p>
        </div>
      </div>

      <div style={panel}>
        <p className="eyebrow">SIGNAL MORPHOLOGY</p>
        <h2>Characteristic waveform</h2>
        <Chart
          title={`${source}: illustrative waveform`}
          data={[{
            x: wave.t,
            y: wave.y,
            type: "scatter",
            mode: "lines",
            name: "Illustrative strain",
            line: { color: "#a48aff", width: 2 },
          }]}
        />
        <p className="scientific-note">
          This waveform is a schematic illustration of signal morphology,
          not a numerical prediction or a waveform generated from a
          source-specific physical simulation. Use the Source Simulator
          for PyCBC-generated compact binary waveforms.
        </p>
      </div>
    </>
  );
}

function SignalClassification() {
  const [kind, setKind] = useState("Compact Binary Coalescence");

  const categories = {
    "Compact Binary Coalescence": {
      subtitle: "Inspiral, merger and ringdown",
      description: "Produced by orbiting compact objects such as black holes and neutron stars. The signal evolves in frequency and amplitude as the orbit shrinks.",
      duration: "Fraction of a second to minutes in the detector band, depending on source masses and frequency range.",
      morphology: "Characteristic chirp",
      sources: "BBH, BNS and NSBH systems",
      points: ["Inspiral", "Merger", "Ringdown"],
      shape: "chirp",
    },
    "Continuous Gravitational Waves": {
      subtitle: "Long-duration, nearly periodic signals",
      description: "Expected from persistent, non-axisymmetric rotating neutron stars. A time-varying mass quadrupole emits gravitational radiation over many rotation cycles.",
      duration: "Potentially months to years of observation.",
      morphology: "Nearly periodic narrow-band signal",
      sources: "Rotating neutron stars, including possible pulsar asymmetries",
      points: ["Rotation", "Persistent emission", "Possible spin-down"],
      shape: "continuous",
    },
    "Burst Gravitational Waves": {
      subtitle: "Short-duration transient signals",
      description: "Brief signals from energetic and often complex astrophysical events. Their detailed waveform may be uncertain or unavailable in advance.",
      duration: "Typically short-lived relative to continuous signals.",
      morphology: "Transient, often broadband",
      sources: "Core-collapse supernovae and other transient phenomena",
      points: ["Transient event", "Rapid emission", "Signal fades"],
      shape: "burst",
    },
    "Stochastic Gravitational-Wave Background": {
      subtitle: "A statistical superposition of many unresolved signals",
      description: "A background formed by many independent unresolved astrophysical sources or processes in the early Universe. It is studied statistically, often through cross-correlation between detectors.",
      duration: "Persistent statistical background.",
      morphology: "Noise-like signal with statistical correlations",
      sources: "Unresolved compact binaries and cosmological processes",
      points: ["Many sources", "Statistical background", "Cross-correlation"],
      shape: "continuous",
    },
  };

  const item = categories[kind];
  const wave = waveformFor(item.shape);

  return (
    <>
      <div className="module-heading">
        <p className="eyebrow">GRAVITATIONAL-WAVE PHENOMENOLOGY</p>
        <h1>Signal Classification</h1>
        <p>Understand the principal classes of gravitational-wave signals and their astrophysical origins.</p>
      </div>

      <div className="classification-tabs">
        {Object.keys(categories).map(name => (
          <button
            key={name}
            className={kind === name ? "classification-tab active" : "classification-tab"}
            onClick={() => setKind(name)}
          >
            {name === "Compact Binary Coalescence" ? "CBC" :
             name === "Continuous Gravitational Waves" ? "CONTINUOUS" :
             name === "Burst Gravitational Waves" ? "BURST" : "STOCHASTIC"}
          </button>
        ))}
      </div>

      <div style={panel}>
        <p className="eyebrow">SIGNAL FAMILY</p>
        <h2>{kind}</h2>
        <h3 className="classification-subtitle">{item.subtitle}</h3>
        <p className="module-description">{item.description}</p>
        <div className="classification-grid">
          <div><span>Signal morphology</span><strong>{item.morphology}</strong></div>
          <div><span>Typical duration</span><strong>{item.duration}</strong></div>
          <div><span>Potential sources</span><strong>{item.sources}</strong></div>
        </div>
      </div>

      <div style={panel}>
        <h2>Illustrative signal morphology</h2>
        <Chart
          title={kind}
          data={[{
            x: wave.t,
            y: wave.y,
            type: "scatter",
            mode: "lines",
            name: "Schematic signal",
            line: { color: "#31c7d9", width: 2 },
          }]}
        />
        <p className="scientific-note">
          Schematic signal only. The stochastic background is not represented
          by this single deterministic waveform; its analysis requires
          statistical methods and detector cross-correlation.
        </p>
      </div>

      <div style={panel}>
        <h2>Typical physical evolution</h2>
        <div className="stage-list classification-stages">
          {item.points.map((point, i) => (
            <div className="stage-item" key={point}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <strong>{point}</strong>
              {i !== item.points.length - 1 && <i>→</i>}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Superposition() {
  const [frequency1, setFrequency1] = useState(30);
  const [frequency2, setFrequency2] = useState(40);
  const [amplitude1, setAmplitude1] = useState(1);
  const [amplitude2, setAmplitude2] = useState(0.7);
  const [phase, setPhase] = useState(0);

  const result = useMemo(() => {
    const time = Array.from({ length: 1200 }, (_, i) => i / 1200);
    const a = time.map(t => amplitude1 * Math.sin(2 * Math.PI * frequency1 * t));
    const b = time.map(t => amplitude2 * Math.sin(2 * Math.PI * frequency2 * t + phase));
    return { time, a, b, total: a.map((v, i) => v + b[i]) };
  }, [frequency1, frequency2, amplitude1, amplitude2, phase]);

  return <>
    <div className="module-heading"><p className="eyebrow">SIGNAL PROCESSING</p><h1>Signal Superposition</h1><p>Explore coherent addition of deterministic time-domain signals.</p></div>
    <div style={panel}>
      {[
        ["Frequency 1 (Hz)", frequency1, setFrequency1],
        ["Frequency 2 (Hz)", frequency2, setFrequency2],
        ["Amplitude 1", amplitude1, setAmplitude1],
        ["Amplitude 2", amplitude2, setAmplitude2],
        ["Phase difference (rad)", phase, setPhase],
      ].map(([label, value, setter]) => (
        <label className="range-field" key={label}>{label}
          <input style={inputStyle} type="number" value={value} onChange={e => setter(Number(e.target.value))} />
        </label>
      ))}
    </div>
    <div style={panel}>
      <Chart title="Coherent Signal Superposition" data={[
        { x: result.time, y: result.a, name: "Signal 1", type: "scatter" },
        { x: result.time, y: result.b, name: "Signal 2", type: "scatter" },
        { x: result.time, y: result.total, name: "Combined", type: "scatter", line: { color: "#a48aff", width: 2 } },
      ]} />
    </div>
    <div style={panel}><strong>Scientific note</strong><p>For deterministic signals, the total strain is h(t) = h₁(t) + h₂(t). This is not a statistical estimator of a stochastic gravitational-wave background.</p></div>
  </>;
}

function CosmologicalSGWB() {
  const [alpha, setAlpha] = useState(0.1);
  const [beta, setBeta] = useState(100);
  const [temperature, setTemperature] = useState(100);
  const [velocity, setVelocity] = useState(0.6);
  const [mechanism, setMechanism] = useState("sound");

  const spectrum = useMemo(() => {
    const peak = Math.max(0.001, temperature / 100 * beta / 100);
    const f = Array.from({ length: 300 }, (_, i) => 10 ** (-3 + i * 5 / 299));
    const y = f.map(freq => {
      const x = freq / peak;
      if (mechanism === "sound") return 1e-9 * alpha ** 2 * velocity * x ** 3 / (1 + x ** 4);
      if (mechanism === "collision") return 1e-9 * alpha ** 2 * x ** 2.4 / (1 + x ** 3.4);
      return 1e-10 * alpha ** 1.5 * x ** 3 / ((1 + x) ** 3.5);
    });
    return { f, y };
  }, [alpha, beta, temperature, velocity, mechanism]);

  return <>
    <div className="module-heading"><p className="eyebrow">EARLY UNIVERSE</p><h1>Cosmological SGWB Explorer</h1><p>Explore illustrative spectral shapes associated with first-order phase transitions.</p></div>
    <div style={panel}>
      <label className="field-label">PRODUCTION MECHANISM</label>
      <select style={inputStyle} value={mechanism} onChange={e => setMechanism(e.target.value)}>
        <option value="sound">Sound waves</option><option value="collision">Bubble collisions</option><option value="turbulence">MHD turbulence</option>
      </select>
      {[
        ["Transition strength α", alpha, setAlpha, 0.001, 1],
        ["β/H*", beta, setBeta, 1, 1000],
        ["Temperature (GeV)", temperature, setTemperature, 1, 10000],
        ["Wall velocity", velocity, setVelocity, 0.01, 1],
      ].map(([label, value, setter, min, max]) => (
        <label className="range-field" key={label}>{label}: {value}
          <input style={inputStyle} type="range" min={min} max={max} step="0.01" value={value} onChange={e => setter(Number(e.target.value))} />
        </label>
      ))}
    </div>
    <div style={panel}><Chart title="Illustrative Cosmological Spectrum" xTitle="Frequency (Hz)" yTitle="Relative ΩGW" data={[{ x: spectrum.f, y: spectrum.y, type: "scatter", mode: "lines", name: mechanism }]} /></div>
    <div style={panel}><strong>Model limitations</strong><p>This is an illustrative phenomenological spectral-shape explorer, not a calibrated prediction of ΩGW. It does not implement complete published transfer functions, efficiency factors, redshift evolution or detector sensitivity.</p></div>
  </>;
}

function AstrophysicalSGWB() {
  const [rate, setRate] = useState(30);
  const [mass, setMass] = useState(30);
  const [redshift, setRedshift] = useState(1);

  const spectrum = useMemo(() => {
    const f = Array.from({ length: 300 }, (_, i) => 10 ** (-2 + i * 4 / 299));
    const peak = 100 / (1 + redshift);
    const y = f.map(v => rate * mass * mass * (v / peak) ** (2 / 3) * Math.exp(-v / peak) * 1e-12);
    return { f, y };
  }, [rate, mass, redshift]);

  return <>
    <div className="module-heading"><p className="eyebrow">ASTROPHYSICAL POPULATIONS</p><h1>Astrophysical SGWB Explorer</h1><p>Explore how simplified population parameters affect an illustrative background spectrum.</p></div>
    <div style={panel}>
      {[
        ["Population rate (relative)", rate, setRate, 1, 100],
        ["Characteristic mass (solar masses)", mass, setMass, 5, 100],
        ["Characteristic redshift", redshift, setRedshift, 0, 10],
      ].map(([label, value, setter, min, max]) => (
        <label className="range-field" key={label}>{label}: {value}
          <input type="range" min={min} max={max} value={value} onChange={e => setter(Number(e.target.value))} style={inputStyle} />
        </label>
      ))}
    </div>
    <div style={panel}><Chart title="Illustrative Population Spectrum" xTitle="Frequency (Hz)" yTitle="Relative ΩGW" data={[{ x: spectrum.f, y: spectrum.y, type: "scatter", name: "Population" }]} /></div>
    <div style={panel}><strong>Scientific limitation</strong><p>This toy population-inspired spectral shape is not a cosmological population integral. It omits source-frame merger-rate evolution, luminosity-distance integration, mass distributions and a calibrated energy spectrum.</p></div>
  </>;
}

function DetectorLab() {
  const [ra, setRa] = useState(45);
  const [dec, setDec] = useState(30);
  const [psi, setPsi] = useState(0);

  const result = useMemo(() => {
    const a = ra * Math.PI / 180, d = dec * Math.PI / 180, p = psi * Math.PI / 180;
    const fp = 0.5 * (1 + Math.sin(d) ** 2) * Math.cos(2 * a) * Math.cos(2 * p) - Math.sin(d) * Math.sin(2 * a) * Math.sin(2 * p);
    const fc = 0.5 * (1 + Math.sin(d) ** 2) * Math.cos(2 * a) * Math.sin(2 * p) + Math.sin(d) * Math.sin(2 * a) * Math.cos(2 * p);
    return { fp, fc, total: Math.sqrt(fp ** 2 + fc ** 2) };
  }, [ra, dec, psi]);

  return <>
    <div className="module-heading"><p className="eyebrow">DETECTOR PHYSICS</p><h1>Detector Laboratory</h1><p>Explore a simplified ideal interferometer antenna response.</p></div>
    <div style={panel}>
      {[["Right ascension (degrees)", ra, setRa], ["Declination (degrees)", dec, setDec], ["Polarisation angle (degrees)", psi, setPsi]].map(([label, value, setter]) => (
        <label className="range-field" key={label}>{label}<input type="number" style={inputStyle} value={value} onChange={e => setter(Number(e.target.value))} /></label>
      ))}
    </div>
    <div style={panel}><h2>Response factors</h2><h3>F+ = {result.fp.toFixed(5)}</h3><h3>F× = {result.fc.toFixed(5)}</h3><h3>Combined response = {result.total.toFixed(5)}</h3></div>
    <div style={panel}><strong>Important</strong><p>This uses a simplified angular response expression. It is not a complete time-dependent LIGO response; detector geometry, Earth rotation and sidereal time are not included.</p></div>
  </>;
}

function DataManagement() {
  const [text, setText] = useState("");
  const [sampleRate, setSampleRate] = useState(1024);

  function downloadCSV() {
    const values = text.split(/[\s,]+/).filter(Boolean).map(Number);
    if (sampleRate <= 0 || values.length < 2 || !values.every(Number.isFinite)) {
      alert("Enter at least two valid numerical samples and a positive sampling frequency.");
      return;
    }
    const csv = "time_s,strain\n" + values.map((v, i) => `${i / sampleRate},${v}`).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "gwlab_strain_data.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return <>
    <div className="module-heading"><p className="eyebrow">DATA UTILITIES</p><h1>Data Management</h1><p>Import numerical strain samples and export them as CSV.</p></div>
    <div style={panel}>
      <label className="field-label">SAMPLING FREQUENCY (Hz)</label>
      <input style={inputStyle} type="number" min="0.001" value={sampleRate} onChange={e => setSampleRate(Number(e.target.value))} />
      <label className="field-label">STRAIN SAMPLES</label>
      <textarea style={{ ...inputStyle, minHeight: 180 }} value={text} onChange={e => setText(e.target.value)} placeholder="Paste comma-separated strain samples" />
      <button style={buttonStyle} onClick={downloadCSV}>Export CSV</button>
    </div>
  </>;
}

function Documentation() {
  const sections = [
    ["Gravitational-wave strain", "h(t) describes the dimensionless fractional change in separation induced by a passing gravitational wave."],
    ["Polarisation", "A plane gravitational wave has two tensor polarisations in general relativity: plus and cross."],
    ["Power spectral density", "The one-sided PSD describes signal power per unit frequency, commonly expressed in strain²/Hz."],
    ["Amplitude spectral density", "ASD = sqrt(PSD), with units strain/√Hz."],
    ["Characteristic strain", "For a one-sided strain PSD, a commonly used convention is hc(f) = sqrt(f Sh(f)). Conventions must be stated when comparing results."],
    ["Continuous GWs", "Long-duration nearly periodic signals can arise from rotating neutron stars with a non-axisymmetric mass distribution."],
    ["Burst GWs", "Short-duration transient signals may arise from core-collapse supernovae and other energetic events."],
    ["Stochastic backgrounds", "A stochastic background is studied statistically through correlations and spectral energy density, not merely by adding arbitrary plotted curves."],
    ["Reproducibility", "Record software versions, waveform approximants, units, input parameters, sampling rate, window, segment duration and overlap."],
  ];

  return <>
    <div className="module-heading"><p className="eyebrow">REFERENCE</p><h1>GWLab Documentation</h1><p>Scientific concepts, methods and assumptions.</p></div>
    {sections.map(([title, description]) => <div style={panel} key={title}><h2>{title}</h2><p className="module-description">{description}</p></div>)}
    <div style={panel}><h2>Software references</h2><p>PyCBC: https://pycbc.org/</p><p>GWOSC: https://gwosc.org/</p><p>LALSuite: https://lscsoft.docs.ligo.org/lalsuite/</p><p>Astropy: https://www.astropy.org/</p></div>
  </>;
}

export default function ResearchModules({ page }) {
  if (page === "GW Source Visualiser") return <SourceVisualiser />;
  if (page === "Signal Classification") return <SignalClassification />;
  if (page === "Superposition") return <Superposition />;
  if (page === "Astrophysical SGWB") return <AstrophysicalSGWB />;
  if (page === "Cosmological SGWB") return <CosmologicalSGWB />;
  if (page === "Detector Laboratory") return <DetectorLab />;
  if (page === "Data Management") return <DataManagement />;
  if (page === "Documentation") return <Documentation />;
  return <SourceVisualiser />;
}
