import { useEffect, useState } from "react";
import "./App.css";
import { getBackendStatus } from "./services/api";
import BBHSimulator from "./components/BBHSimulator";
import ScientificAnalysis from "./components/ScientificAnalysis";
import ResearchModules from "./components/ResearchModules";

const navigation = [
  {
    section: "WORKSPACE",
    items: [
      ["Overview", "⌂"],
      ["Source Simulator", "◉"],
      ["GW Source Visualiser", "✧"],
      ["Signal Classification", "∿"],
      ["Superposition", "∩"],
    ],
  },
  {
    section: "RESEARCH",
    items: [
      ["Astrophysical SGWB", "✳"],
      ["Cosmological SGWB", "◈"],
      ["Scientific Analysis", "⌁"],
      ["Detector Laboratory", "⌖"],
    ],
  },
  {
    section: "TOOLS",
    items: [
      ["GWOSC Explorer", "◉"],
      ["Data Management", "⇩"],
      ["Documentation", "▤"],
    ],
  },
];

export default function App() {
  const [page, setPage] = useState("Overview");
  const [backend, setBackend] = useState(false);
  const [signal, setSignal] = useState(null);

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const result = await getBackendStatus();
      if (mounted) setBackend(Boolean(result?.status === "operational"));
    };
    check();
    const timer = setInterval(check, 10000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  function analyse(data) {
    setSignal({ ...data, importId: Date.now() });
    setPage("Scientific Analysis");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">GW</div>
          <div>
            <h2>GWLab</h2>
            <span>GRAVITATIONAL WAVE LAB</span>
          </div>
        </div>

        <nav className="nav-container">
          {navigation.map(group => (
            <div className="nav-group" key={group.section}>
              <p className="nav-heading">{group.section}</p>
              {group.items.map(([name, icon]) => (
                <button
                  key={name}
                  className={`nav-item ${page === name ? "active" : ""}`}
                  onClick={() => setPage(name)}
                >
                  <span className="nav-icon">{icon}</span>
                  {name}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className={`status-dot ${backend ? "" : "status-offline"}`} />
            <div>
              <strong>{backend ? "System Ready" : "Backend Offline"}</strong>
              <small>Local environment</small>
            </div>
          </div>
          <p>GWLab · Scientific Workspace</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>GWLab</span><span>/</span><strong>{page}</strong>
          </div>
          <div className="topbar-right">
            <span className="environment-badge">
              ● {backend ? "BACKEND CONNECTED" : "BACKEND OFFLINE"}
            </span>
            <div className="avatar">GW</div>
          </div>
        </header>

        <div className="page-content">
          {page === "Overview" ? (
            <Overview setPage={setPage} backend={backend} />
          ) : page === "Source Simulator" ? (
            <BBHSimulator onAnalyze={analyse} />
          ) : page === "Scientific Analysis" ? (
            <ScientificAnalysis initialSignal={signal} />
          ) : (
            <ResearchModules page={page} />
          )}
        </div>
      </main>
    </div>
  );
}

function Overview({ setPage, backend }) {
  const modules = [
    ["Source Simulator", "Generate compact binary coalescence waveforms."],
    ["GW Source Visualiser", "Visualise how different astrophysical sources produce GWs."],
    ["Signal Classification", "Explore continuous, burst and compact binary signals."],
    ["Superposition", "Combine deterministic time-domain signals."],
    ["Astrophysical SGWB", "Explore illustrative population spectra."],
    ["Cosmological SGWB", "Explore early-universe spectral shapes."],
    ["Scientific Analysis", "Calculate power and amplitude spectral densities."],
    ["Detector Laboratory", "Explore interferometer antenna responses."],
    ["GWOSC Explorer", "Browse GWOSC events and retrieve public detector strain data."],
    ["Data Management", "Import numerical strain samples and export them as CSV."],
    ["Documentation", "Review scientific concepts and assumptions."],
  ];

  return (
    <>
      <section className="hero-banner">
        <div>
          <p className="eyebrow">GRAVITATIONAL WAVE RESEARCH PLATFORM</p>
          <h1>Explore the Universe<br /><span>Through Gravitational Waves.</span></h1>
          <p className="welcome-description">
            A scientific workspace to simulate, visualise and analyse
            gravitational-wave signals from astrophysical and cosmological sources.
          </p>
          <button className="hero-button" onClick={() => setPage("GW Source Visualiser")}>
            EXPLORE GW SOURCES <span>→</span>
          </button>
        </div>
        <div className="hero-orbit" aria-hidden="true">
          <div className="orbit orbit-one"><i /></div>
          <div className="orbit orbit-two"><i /></div>
          <div className="orbit-core">GW</div>
        </div>
      </section>

      <section className="stats-grid">
        <Stat label="Backend" value={backend ? "Online" : "Offline"} />
        <Stat label="Waveform Engine" value="PyCBC" />
        <Stat label="Analysis" value="PSD / ASD" />
        <Stat label="Platform" value="GWLab" />
      </section>

      <section className="section-block">
        <div className="section-title">
          <div><p className="eyebrow">SCIENTIFIC WORKSPACE</p><h2>Explore Modules</h2></div>
        </div>
        <div className="module-grid">
          {modules.map(([name, description], i) => (
            <button
              className="module-card module-card-button"
              key={name}
              onClick={() => setPage(name)}
            >
              <div className="module-card-top">
                <span className="module-icon">
                  {["◉","✧","∿","∩","✳","◈","⌁","⌖","⇩","▤"][i]}
                </span>
                <span className="module-number">{String(i + 1).padStart(2,"0")}</span>
              </div>
              <h3>{name}</h3>
              <p>{description}</p>
              <span className="module-status">OPEN MODULE →</span>
            </button>
          ))}
        </div>
      </section>

      <div className="research-footer">
        GWLab is an independent scientific software project. Model assumptions,
        approximations and validation status are documented within each module.
      </div>
    </>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top"><span>{label}</span></div>
      <h2>{value}</h2>
      <p>GWLab workspace</p>
    </div>
  );
}
