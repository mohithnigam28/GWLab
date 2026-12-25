<p align="center">
  <img src="documentation/assets/gwlab-banner.png" alt="GWLab - Gravitational-Wave Physics" width="100%">
</p>

# GWLab
### An Open-Source Scientific Research and Educational Platform for Gravitational-Wave Physics

<p align="center">
  <a href="https://doi.org/10.5281/zenodo.25629128"><img src="https://zenodo.org/badge/DOI/10.5281/zenodo.25629128.svg" alt="DOI"></a>
</p>


GWLab is an independent scientific computing and educational platform designed to explore gravitational-wave physics through numerical simulations, signal analysis, and interactive scientific visualisations.

The project brings together computational tools and educational modules in a unified web application, providing an accessible environment for exploring selected concepts and workflows in gravitational-wave astrophysics.

> **Scientific scope:** GWLab currently combines numerical scientific calculations with schematic and educational demonstrations. Illustrative models are not calibrated predictions and should not be treated as substitutes for complete research analyses.


## Screenshots

### GWLab Homepage
![GWLab Homepage](documentation/assets/screenshots/homepage.png)

### Waveform Visualisation
![GWLab Waveform Visualisation](documentation/assets/screenshots/waveform-visualisation.png)

### Scientific Analysis Tools
![GWLab Analysis Tools](documentation/assets/screenshots/analysis-tools.png)

---
\n## Features

### 1. Numerical Scientific Tools

**Compact Binary Waveform Simulator**
- Numerical waveform generation using PyCBC.
- Supports Binary Black Hole (BBH), Binary Neutron Star (BNS), and Neutron Star–Black Hole (NSBH) systems.
- Configurable component masses, lower frequency, sampling rate, distance, inclination, and aligned spins.
- Uses the TaylorT4 approximant through the current frontend interface.
- Generates plus and cross polarisations.

**Waveform Analysis and Visualisation**
- Time-domain gravitational-wave polarisations.
- Frequency-domain amplitude spectra.
- Chirp mass and total mass.
- Mass ratio, waveform duration, and frequency resolution.
- Transfer of generated waveforms to the scientific analysis module.

**Signal Analysis**
- Power Spectral Density (PSD) estimation using Welch's method.
- Amplitude Spectral Density (ASD) calculation.
- Configurable segment duration, overlap, and window.
- Numerical strain input.

### 2. Interactive Educational Modules

| Module | Description |
|---|---|
| GW Source Visualiser | Schematic illustrations of gravitational-wave sources |
| Signal Classification | Introduction to different gravitational-wave signal classes |
| Superposition | Numerical addition of sinusoidal signals |
| Cosmological SGWB Explorer | Simplified phenomenological illustrations |
| Astrophysical SGWB Explorer | Illustrative stochastic-background spectrum |
| Detector Laboratory | Simplified detector-response concepts |
| GWOSC Explorer | Public GWOSC event catalogues and detector strain retrieval |
| Data Management | Strain input and CSV export |
| Documentation | Scientific explanations and reference material |

**Important:** The SGWB explorers and simplified detector modules are educational implementations, not complete calibrated scientific prediction pipelines.

## Scientific Methods

### Compact Binary Waveforms

The backend uses the PyCBC time-domain waveform generation interface.

The two gravitational-wave polarisations are:

- `h_plus(t)`
- `h_cross(t)`

The generated waveforms are also transformed into the frequency domain.

### Power Spectral Density

The PSD is estimated using Welch's method, with density scaling and configurable windowing parameters.

### Amplitude Spectral Density

The ASD is calculated from the PSD:

\[
ASD(f)=\sqrt{PSD(f)}
\]

Units:
- PSD: strain²/Hz
- ASD: strain/√Hz

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, JavaScript, Vite |
| Visualisation | Plotly.js |
| Backend | Python, FastAPI |
| Scientific computation | PyCBC, NumPy, SciPy |
| API server | Uvicorn |

## Project Structure

```text
GWLab/
├── backend/
│   ├── app/
│   │   └── main.py
│   └── scientific_engine/
│       ├── analysis/
│       │   ├── psd.py
│       │   └── asd.py
│       └── waveforms/
│           ├── bbh.py
│           └── compact_binary.py
├── frontend/
│   ├── public/
│   └── src/
├── documentation/
├── examples/
├── results/
├── test_waveform.py
└── README.md

---

## Installation and Setup

GWLab can be installed locally using Docker or by setting up the frontend
and backend separately.

**Recommended:** Docker Compose.

See the complete [Installation Guide](documentation/installation/INSTALLATION.md).

### Quick Start

Clone and launch:

    git clone https://github.com/mohithnigam28/GWLab.git
    cd GWLab
    docker compose up --build -d

Open http://localhost:8080 in your browser.

Stop GWLab:

    docker compose down


## DOI and Citation

GWLab is archived on Zenodo.

**Concept DOI (all versions):**

[10.5281/zenodo.25629128](https://doi.org/10.5281/zenodo.25629128)

This DOI always resolves to the latest published version of GWLab.

**Version DOI (v1.1.0):**

[10.5281/zenodo.25629129](https://doi.org/10.5281/zenodo.25629129)

### Recommended citation

Nigam, M. (2026). *GWLab: An Open-Source Scientific Research and Educational Platform for Gravitational-Wave Physics* (Version 1.1.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25629129

When citing a specific release, use its version DOI. For general references to GWLab, use the concept DOI.

## Contributing

Contributions are welcome. Please read
[CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request.

## Licence

GWLab is distributed under the MIT License.
See the [LICENSE](LICENSE) file for details.
