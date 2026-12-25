const chapters = [
  {
    group: "PART I · INTRODUCTION",
    title: "01. Understanding GWLab",
    summary: "What GWLab is, what it does and how its different scientific components work together.",
    sections: [
      ["Purpose",
        "GWLab is an interactive scientific platform for gravitational-wave physics. It combines theoretical demonstrations, numerical waveform generation, access to publicly available gravitational-wave observations and frequency-domain signal analysis."],
      ["Overall architecture",
        "The platform has a frontend and a backend. The frontend provides the user interface, accepts physical parameters, displays numerical results and renders interactive plots. The backend performs computational tasks, validates requests, generates waveforms and communicates with external scientific data services."],
      ["Typical research workflow",
        "A user can explore a gravitational-wave source, generate a model waveform, retrieve observational strain data from the Gravitational-Wave Open Science Center (GWOSC), examine the time series, calculate its power spectral density and amplitude spectral density, and export the resulting data for further research."],
      ["Three types of scientific output",
        "GWLab distinguishes between numerical model outputs, calculations performed on supplied numerical data and illustrative educational visualisations. These categories have different scientific meanings and should not be confused."]
    ]
  },
  {
    group: "PART II · GRAVITATIONAL-WAVE PHYSICS",
    title: "02. What are gravitational waves?",
    summary: "The physical origin of gravitational waves in Einstein's general theory of relativity.",
    sections: [
      ["Spacetime curvature",
        "In general relativity, gravity is described through the geometry of spacetime. The metric tensor gμν describes spacetime intervals. In the weak-field approximation, the metric can be expressed as gμν = ημν + hμν, where ημν is the Minkowski metric and hμν is a small perturbation."],
      ["Propagation",
        "Gravitational waves are propagating disturbances of spacetime geometry. In the linearised approximation, suitable gauge conditions lead to a wave equation for the metric perturbation. In vacuum, the disturbances propagate at the speed of light."],
      ["Two polarisations",
        "General relativity predicts two independent tensor polarisations for a plane gravitational wave: plus polarisation h+(t) and cross polarisation h×(t). Their effects depend on the orientation of the wave relative to a detector."],
      ["Strain",
        "Gravitational-wave strain is dimensionless. It represents a fractional change in separation, schematically h ≈ ΔL/L. Interferometric detectors measure differential changes in optical path length caused by a passing wave."]
    ]
  },
  {
    group: "PART II · GRAVITATIONAL-WAVE PHYSICS",
    title: "03. How an interferometric detector measures a signal",
    summary: "The scientific principle behind LIGO-type gravitational-wave detectors.",
    sections: [
      ["Interferometry",
        "A laser beam is divided into two perpendicular arms. Light travels along the arms, reflects from suspended mirrors and recombines. The interference pattern depends on the relative optical phase accumulated along the two paths."],
      ["Differential arm length",
        "A gravitational wave changes the relative optical path lengths in a direction-dependent manner. The detector is sensitive to the differential response rather than simply measuring an overall change in both arms."],
      ["Antenna response",
        "The detector response depends on the direction and polarisation of the incoming wave. A common expression is hdet(t) = F+(t)h+(t) + F×(t)h×(t), where F+ and F× are antenna-pattern factors."],
      ["Real detector data",
        "The recorded detector output contains much more than an astrophysical gravitational-wave signal. Instrumental noise, environmental disturbances, calibration effects and transient glitches must be considered during scientific analysis."]
    ]
  },
  {
    group: "PART III · ASTROPHYSICAL SOURCES",
    title: "04. Compact binary coalescence",
    summary: "The inspiral, merger and ringdown stages of compact binary systems.",
    sections: [
      ["Inspiral",
        "Two compact objects orbit their common centre of mass. They lose orbital energy and angular momentum through gravitational-wave emission. Their orbital separation decreases and the orbital frequency increases."],
      ["The chirp",
        "The emitted gravitational-wave frequency generally increases as the binary approaches merger. The resulting time-dependent increase in frequency and amplitude is called a chirp."],
      ["Chirp mass",
        "The chirp mass is Mc = (m1m2)^(3/5)/(m1+m2)^(1/5). It strongly influences the leading-order inspiral frequency evolution and is one of the most important measurable combinations of binary masses."],
      ["Merger and ringdown",
        "During merger, the compact objects undergo strongly dynamical coalescence. A binary black-hole merger produces a remnant black hole that settles through damped quasi-normal oscillations called ringdown."],
      ["Neutron-star effects",
        "For neutron-star binaries, tidal deformation and the neutron-star equation of state can affect the late inspiral and post-merger signal. Matter may also produce electromagnetic counterparts."]
    ]
  },
  {
    group: "PART III · ASTROPHYSICAL SOURCES",
    title: "05. Other gravitational-wave source classes",
    summary: "The physical origins of continuous waves, bursts and other transient signals.",
    sections: [
      ["Binary neutron stars",
        "Two neutron stars inspiral and merge. Their gravitational-wave signal can provide information about the masses, spins, tidal deformability and dense-matter equation of state."],
      ["Neutron star–black hole systems",
        "A neutron star orbits a black hole. Depending on the binary parameters, the neutron star may be tidally disrupted or swallowed largely intact."],
      ["Core-collapse supernovae",
        "The collapse of a massive stellar core can generate gravitational waves through asymmetric fluid motions, convection, rotation and hydrodynamic instabilities. Their signals are generally complex transients."],
      ["Rotating neutron stars",
        "A rotating neutron star with a non-axisymmetric mass distribution can produce long-duration, nearly periodic gravitational-wave emission. In a simple triaxial model, the dominant gravitational-wave frequency is twice the rotation frequency."],
      ["Unmodelled bursts",
        "Burst searches look for short-duration signals without requiring a precise waveform prediction. A burst describes signal morphology rather than one unique astrophysical source."]
    ]
  },
  {
    group: "PART IV · SOURCE SIMULATOR",
    title: "06. Source Simulator: generating gravitational-wave waveforms",
    summary: "How GWLab generates model waveforms using PyCBC.",
    sections: [
      ["Physical inputs",
        "The simulator accepts binary-source parameters such as component masses, luminosity distance, inclination, lower starting frequency, sample rate and aligned spin components. Masses are expressed in solar masses and distance in megaparsecs."],
      ["Waveform approximants",
        "A waveform approximant is a mathematical and computational model of the binary dynamics and gravitational radiation. GWLab's current simulator requests the TaylorT4 approximant. An approximant has assumptions and a validity range; it is not an exact solution for every possible binary."],
      ["PyCBC",
        "PyCBC is a software toolkit for gravitational-wave data analysis. GWLab uses its waveform-generation functionality to calculate the two gravitational-wave polarisations for the selected compact binary."],
      ["Polarisation time series",
        "The waveform generator returns h+(t) and h×(t). These arrays describe the two polarisations of the model gravitational wave. They are not automatically equivalent to the strain measured by a real detector."],
      ["Fourier transformation",
        "The backend calculates frequency-domain representations using a discrete Fourier transform. For a sampled time series, a common convention is H(fk) = Δt × rFFT[h(t)], where Δt = 1/fs and fs is the sampling frequency."],
      ["Sending a waveform to analysis",
        "The Analyse action transfers the plus-polarisation time series h+(t) to Scientific Analysis. This transfer does not perform a complete detector antenna-pattern projection or add realistic detector noise."]
    ]
  },
  {
    group: "PART V · SOURCE EXPLORATION",
    title: "07. GW Source Visualiser",
    summary: "Understanding the source illustrations and their waveform representations.",
    sections: [
      ["Source selection",
        "The visualiser introduces binary black holes, binary neutron stars, neutron-star–black-hole systems, core-collapse supernovae, rotating neutron stars and unmodelled bursts."],
      ["Physical interpretation",
        "Each source has a different physical mechanism and expected signal morphology. Compact binaries generally produce chirps, rotating asymmetric neutron stars can produce continuous signals and core-collapse events can produce short-lived complex transients."],
      ["Scientific limitation",
        "The artwork and schematic traces are educational illustrations. They are not numerical-relativity simulations, parameter-dependent waveform calculations or actual detector observations. Use Source Simulator for the numerical compact-binary waveform calculation."]
    ]
  },
  {
    group: "PART V · SOURCE EXPLORATION",
    title: "08. Signal Classification",
    summary: "The main gravitational-wave signal morphologies and their physical interpretation.",
    sections: [
      ["Compact binary signals",
        "Compact binary coalescence signals have a characteristic evolution in time and frequency. Their frequency generally rises during inspiral before merger and ringdown."],
      ["Continuous signals",
        "Continuous-wave searches target persistent, nearly periodic signals, for example from rotating neutron stars with non-axisymmetric mass distributions."],
      ["Burst signals",
        "Burst searches target short-duration transients whose detailed waveform may not be accurately predicted in advance."],
      ["Stochastic signals",
        "A stochastic gravitational-wave background is treated statistically. It is not adequately represented by one deterministic sinusoid or one individual waveform. Its detection generally requires statistical methods, including cross-correlation between detectors."],
      ["Purpose of the module",
        "The classification plots are schematic demonstrations of signal morphology. They are designed to explain differences between signal categories rather than perform an automated astrophysical classification."]
    ]
  },
  {
    group: "PART VI · SIGNAL PROCESSING",
    title: "09. Signal Superposition",
    summary: "The mathematics of adding two time-domain signals.",
    sections: [
      ["Linear addition",
        "For two signals h1(t) and h2(t), the total signal is htotal(t) = h1(t) + h2(t). The module demonstrates this using adjustable sinusoidal signals."],
      ["Sinusoidal representation",
        "A sinusoidal signal can be expressed as h(t) = A sin(2πft + φ), where A is amplitude, f is frequency and φ is phase."],
      ["Constructive and destructive interference",
        "The relative phase determines whether the two signals reinforce or partially cancel at particular times. This is a direct consequence of linear superposition."],
      ["Scientific limitation",
        "This module demonstrates ideal deterministic signal addition. It is not a realistic detector-noise simulation or a stochastic-background estimator."]
    ]
  },
  {
    group: "PART VII · STOCHASTIC GRAVITATIONAL-WAVE BACKGROUNDS",
    title: "10. Introduction to the stochastic gravitational-wave background",
    summary: "The physical meaning of a gravitational-wave background produced by unresolved sources or early-Universe processes.",
    sections: [
      ["Definition",
        "A stochastic gravitational-wave background (SGWB) is a statistical superposition of gravitational-wave contributions. It may arise from many unresolved astrophysical sources or from processes in the early Universe."],
      ["Energy-density spectrum",
        "A commonly used quantity is ΩGW(f), the gravitational-wave energy density per logarithmic frequency interval divided by the critical energy density of the Universe."],
      ["Astrophysical backgrounds",
        "Unresolved populations of compact binary systems can collectively produce a background. Its spectrum depends on the source population, merger-rate history, mass distribution and cosmological evolution."],
      ["Cosmological backgrounds",
        "Processes in the early Universe may generate gravitational-wave backgrounds. Examples include first-order phase transitions, cosmic strings and inflation-related mechanisms. The predicted spectrum depends on the underlying physical model."]
    ]
  },
  {
    group: "PART VII · STOCHASTIC GRAVITATIONAL-WAVE BACKGROUNDS",
    title: "11. Cosmological SGWB Explorer",
    summary: "Exploring illustrative spectral shapes associated with early-Universe phase transitions.",
    sections: [
      ["First-order phase transitions",
        "A first-order phase transition proceeds through the nucleation and expansion of bubbles of a new phase. The dynamics can source gravitational waves through acoustic fluid motions, magnetohydrodynamic turbulence and bubble-wall collisions."],
      ["Sound waves",
        "Sound waves in the plasma can generate a gravitational-wave background. The resulting spectrum depends on parameters such as the transition strength, characteristic time scale and bubble separation."],
      ["Bubble-wall collisions",
        "Collisions of expanding bubbles can contribute to gravitational-wave production. Their importance depends on the dynamics of the bubble walls and the properties of the surrounding plasma."],
      ["Interpreting the explorer",
        "The module uses illustrative spectral shapes to demonstrate how model parameters affect a spectrum. Its plotted curves should not be treated as the output of a complete finite-temperature field-theory calculation or a precision prediction."]
    ]
  },
  {
    group: "PART VII · STOCHASTIC GRAVITATIONAL-WAVE BACKGROUNDS",
    title: "12. Astrophysical SGWB Explorer",
    summary: "How populations of unresolved astrophysical sources can produce a stochastic background.",
    sections: [
      ["Population origin",
        "When many compact binary signals are individually too weak or too numerous to resolve separately, their combined contribution can appear as a stochastic background."],
      ["Population dependence",
        "The background depends on the merger-rate density, source masses, redshift distribution, cosmological expansion and gravitational-wave energy emitted by individual sources."],
      ["Spectral interpretation",
        "The spectral shape contains information about the underlying source population. A simplified power-law representation can be useful over a limited frequency range, but the actual spectrum depends on population assumptions."],
      ["Scientific limitation",
        "The explorer is a parameter-demonstration tool using simplified spectral shapes. It does not perform a population-synthesis calculation or a detector cross-correlation search."]
    ]
  },
  {
    group: "PART VIII · DETECTOR PHYSICS",
    title: "13. Detector Laboratory",
    summary: "The geometrical response of an interferometric detector to gravitational waves.",
    sections: [
      ["Detector geometry",
        "A laser interferometer has two approximately perpendicular arms. Its response depends on the orientation of the arms relative to the incoming wave."],
      ["Antenna pattern",
        "The antenna-pattern functions F+ and F× describe the detector's sensitivity to the two gravitational-wave polarisations for a given sky direction and polarisation angle."],
      ["Measured strain",
        "The idealised detector response can be written hdet(t) = F+h+(t) + F×h×(t). The response changes with source direction and, for a rotating detector, with time."],
      ["Scientific limitation",
        "The laboratory uses a simplified angular response demonstration. It is not a complete time-dependent LIGO/Virgo/KAGRA detector simulation or a calibrated detector response pipeline."]
    ]
  },
  {
    group: "PART IX · OBSERVATIONAL DATA",
    title: "14. GWOSC Explorer: accessing real gravitational-wave data",
    summary: "How GWLab communicates with the Gravitational-Wave Open Science Center.",
    sections: [
      ["What is GWOSC?",
        "The Gravitational-Wave Open Science Center provides public gravitational-wave data products, event information, catalogues and associated scientific documentation."],
      ["Catalogue and event selection",
        "The explorer queries GWOSC catalogue and event information. The selected event is used to identify available detector strain files and their metadata."],
      ["Detector selection",
        "An event can have data from more than one detector. The available detector and sampling-rate combinations depend on the event and the published data products."],
      ["GPS time",
        "Gravitational-wave data products use GPS time as their time coordinate. GPS time is not identical to ordinary Unix time. The selected start time and duration determine the requested data interval."],
      ["Sampling frequency",
        "The sampling frequency fs specifies how many numerical samples are recorded per second. The current GWOSC strain interface supports the configured 4096 Hz and 16384 Hz sample-rate options."],
      ["Observational versus simulated data",
        "The strain retrieved from GWOSC is observational detector data. It must not be confused with a synthetic waveform generated by the Source Simulator. Event metadata, detector identity, GPS interval, calibration and data-quality context should be retained."]
    ]
  },
  {
    group: "PART IX · OBSERVATIONAL DATA",
    title: "15. How GWOSC downloads and caching work",
    summary: "The backend's data retrieval, file validation, retry and caching workflow.",
    sections: [
      ["Request process",
        "The frontend sends the selected event, detector, sample rate, GPS interval and duration to the FastAPI backend. The backend identifies the relevant public data product and retrieves the requested strain."],
      ["Streaming downloads",
        "The GWOSC client streams remote file content in chunks rather than requiring the complete file to be loaded into memory at once. This helps manage larger data transfers."],
      ["Retry handling",
        "Transient network failures can interrupt downloads. The client includes retry handling so that recoverable transfer failures can be attempted again."],
      ["HDF5 validation",
        "GWOSC scientific data files commonly use HDF5 containers. The backend validates downloaded HDF5 content before treating a file as a completed cache entry."],
      ["Partial and completed files",
        "Incomplete downloads are kept separate from completed cache entries. A completed cached file can be reused by subsequent requests, avoiding unnecessary repeated downloads."],
      ["Failure handling",
        "A remote-service or network failure is different from invalid user input. The backend reports upstream failures separately so that the interface can distinguish these situations."]
    ]
  },
  {
    group: "PART X · SCIENTIFIC ANALYSIS",
    title: "16. Scientific Analysis: understanding a strain time series",
    summary: "How numerical strain samples become a time-domain signal that can be studied statistically.",
    sections: [
      ["Input data",
        "Scientific Analysis receives a numerical strain array and its sampling frequency. The input can originate from a generated waveform or from observational data supplied through the GWOSC workflow."],
      ["Time axis",
        "For uniformly sampled data, the time associated with sample index n is tn = n/fs, where fs is the sampling frequency. The total observation duration is approximately N/fs for N samples."],
      ["Nyquist frequency",
        "The Nyquist frequency is fN = fs/2. A uniformly sampled signal cannot uniquely represent frequencies above this limit without aliasing."],
      ["Frequency resolution",
        "For an observation of duration T, the natural Fourier frequency spacing is approximately Δf = 1/T. In Welch estimation, the segment duration determines the frequency spacing of each segment periodogram."],
      ["Time-domain interpretation",
        "The strain time series shows how the measured or modelled signal varies with time. Transient features, oscillations, amplitude changes and non-stationary behaviour may be visible, but visual inspection alone is not sufficient to establish an astrophysical detection."]
    ]
  },
  {
    group: "PART X · SCIENTIFIC ANALYSIS",
    title: "17. Fourier analysis and the frequency domain",
    summary: "Why gravitational-wave signals are studied in both time and frequency representations.",
    sections: [
      ["Fourier transform",
        "The Fourier transform expresses a time-dependent signal as a combination of frequency components. For a sampled time series, the discrete Fourier transform is used to calculate its numerical frequency representation."],
      ["Frequency information",
        "The frequency-domain representation helps identify dominant frequency components, spectral features and the distribution of signal power across frequencies."],
      ["Real-valued signals",
        "For a real-valued time series, the Fourier spectrum has conjugate symmetry. A real FFT routine can therefore return the non-negative frequency components without storing the redundant negative-frequency half."],
      ["Windowing",
        "Finite data segments can introduce spectral leakage because the segment boundaries may not join smoothly. Applying a window reduces the discontinuity, although different windows have different spectral trade-offs."]
    ]
  },
  {
    group: "PART X · SCIENTIFIC ANALYSIS",
    title: "18. Welch's method: estimating the power spectrum",
    summary: "The numerical procedure used to estimate the power spectral density.",
    sections: [
      ["Why Welch's method?",
        "A single periodogram can have large statistical fluctuations. Welch's method divides the time series into overlapping segments, calculates a modified periodogram for each segment and averages the resulting estimates."],
      ["Segmenting the data",
        "For a sampling frequency fs and segment duration Tseg, the approximate number of samples per segment is nperseg = Tseg × fs."],
      ["Overlap",
        "Adjacent segments may overlap. Overlap increases the number of available segment estimates, but overlapping periodograms are not statistically independent."],
      ["Window functions",
        "GWLab offers Hann, Hamming, Blackman, boxcar, Bartlett and flat-top windows. Each window has a different main-lobe width, side-lobe behaviour and amplitude response."],
      ["Detrending",
        "Removing the mean of a segment before calculating its periodogram reduces the contribution of a constant offset to the spectrum."],
      ["Averaging",
        "The segment periodograms are averaged to produce a smoother PSD estimate. This reduces variance compared with an individual periodogram, at the cost of frequency resolution determined by the segment duration."]
    ]
  },
  {
    group: "PART X · SCIENTIFIC ANALYSIS",
    title: "19. PSD, ASD and characteristic strain",
    summary: "The physical meaning, equations and units of the main spectral quantities.",
    sections: [
      ["Power spectral density",
        "The one-sided power spectral density Sh(f) describes strain power per unit frequency. Its units are strain²/Hz. Since strain is dimensionless, the units are commonly written Hz⁻¹."],
      ["Amplitude spectral density",
        "The amplitude spectral density is ASD(f) = √Sh(f). Its units are strain/√Hz. ASD is often convenient for comparing the amplitude of fluctuations across frequency."],
      ["Characteristic strain",
        "GWLab displays the convention hc(f) = √[f Sh(f)] for positive frequencies. This is a derived characteristic-strain representation associated with the one-sided strain PSD convention used by the application."],
      ["Important distinction",
        "Characteristic strain, amplitude spectral density and a detector sensitivity curve are not interchangeable. Different characteristic-strain conventions also exist. Always state the definition and convention when comparing spectra."],
      ["Exported quantities",
        "The spectral output can contain frequency, PSD, ASD and characteristic-strain values. Sampling frequency, segment duration, frequency resolution, window and overlap should be retained as analysis metadata."]
    ]
  },
  {
    group: "PART XI · DATA MANAGEMENT",
    title: "20. Data Management, software architecture and reproducibility",
    summary: "How datasets are stored, transferred and documented, and what is required for reliable scientific results.",
    sections: [
      ["Browser dataset library",
        "The Data Management module accepts numerical strain samples and exports them as a CSV file containing time and strain columns. The current module does not implement a persistent browser-local dataset library or IndexedDB storage. Separately, the backend maintains a cache of retrieved GWOSC files so completed downloads can be reused."],
      ["Import and export",
        "The library supports importing numerical strain data and exporting datasets in supported formats. CSV files should retain a sampling frequency and time information where possible. JSON exports can preserve numerical samples and associated metadata."],
      ["Frontend and backend",
        "React manages the interface, forms, navigation and plots. The frontend API service sends HTTP requests to FastAPI. FastAPI validates incoming requests and calls the scientific engine or the GWOSC client."],
      ["Scientific software",
        "PyCBC is used for compact-binary waveform generation. NumPy provides numerical array and Fourier operations. SciPy provides signal-processing functionality including Welch spectral estimation. h5py reads HDF5 data and requests communicates with remote GWOSC services."],
      ["What the analysis does not do",
        "A Welch PSD calculation alone does not perform detector calibration, glitch subtraction, data-quality vetoes, matched filtering, parameter estimation, statistical significance estimation or a stochastic-background cross-correlation search."],
      ["Reproducibility",
        "For generated waveforms, record source type, component masses, distance, inclination, spins, waveform approximant, lower frequency and sampling rate. For observational data, record event, detector, GPS interval, data-product identifier, calibration and data-quality context."],
      ["Spectral metadata",
        "For every spectral calculation, record the input dataset, sample count, sampling frequency, segment duration, frequency resolution, overlap, window, detrending and PSD convention."],
      ["Scientific responsibility",
        "A plotted curve is not automatically a physical prediction or research result. Research-grade conclusions require justified physical models, validated data selection, correct units, uncertainty estimates, software-version records and checks against established results."]
    ]
  }
];

export default function Documentation() {
  return (
    <div>
      <div className="module-heading">
        <p className="eyebrow">SCIENTIFIC AND TECHNICAL REFERENCE</p>
        <h1>GWLab Documentation</h1>
        <p>
          An in-depth guide to the physics, mathematics, numerical methods,
          software architecture and data-analysis procedures implemented in GWLab.
        </p>
      </div>

      <div className="documentation-intro">
        <h2>How to use this documentation</h2>
        <p>
          The chapters follow the scientific workflow of GWLab: gravitational-wave
          physics, astrophysical sources, waveform generation, signal processing,
          stochastic backgrounds, detector response, observational data retrieval
          and spectral analysis.
        </p>
        <p>
          Expand any chapter to explore its scientific explanation. Equations are
          included to connect the interface operations with the underlying physics.
        </p>
        <p>
          <strong>Scientific note:</strong> Some GWLab modules perform numerical
          calculations, while others are educational demonstrations. Their
          assumptions and limitations are explained in the relevant chapters.
        </p>
      </div>

      <div className="documentation-progress">
        <span>GWLAB SCIENTIFIC GUIDE</span>
        <strong>{chapters.length} CHAPTERS</strong>
      </div>

      {chapters.map((chapter) => (
        <details className="documentation-chapter" key={chapter.title}>
          <summary>
            <span className="documentation-group">{chapter.group}</span>
            <span className="documentation-title">{chapter.title}</span>
            <span className="documentation-summary">{chapter.summary}</span>
          </summary>

          <div className="documentation-content">
            {chapter.sections.map(([heading, explanation]) => (
              <section key={heading}>
                <h3>{heading}</h3>
                <p>{explanation}</p>
              </section>
            ))}
          </div>
        </details>
      ))}

      <div className="documentation-intro">
        <h2>Scientific software and data references</h2>
        <ul>
          <li><a href="https://pycbc.org/" target="_blank" rel="noreferrer">PyCBC documentation</a> — gravitational-wave waveform and data-analysis software.</li>
          <li><a href="https://gwosc.org/" target="_blank" rel="noreferrer">GWOSC</a> — public gravitational-wave data and event information.</li>
          <li><a href="https://lscsoft.docs.ligo.org/lalsuite/" target="_blank" rel="noreferrer">LALSuite</a> — gravitational-wave analysis software libraries.</li>
          <li><a href="https://docs.scipy.org/doc/scipy/reference/signal.html" target="_blank" rel="noreferrer">SciPy Signal</a> — digital signal-processing methods.</li>
          <li><a href="https://numpy.org/doc/stable/reference/routines.fft.html" target="_blank" rel="noreferrer">NumPy FFT</a> — discrete Fourier transforms.</li>
          <li><a href="https://www.astropy.org/" target="_blank" rel="noreferrer">Astropy</a> — Python tools for astronomy and astrophysics.</li>
        </ul>
      </div>

      <p className="documentation-footer">
        This guide describes the current GWLab implementation and its scientific
        assumptions. It should be updated whenever the software, numerical methods
        or scientific capabilities change. It is not a substitute for instrument
        papers, data-release documentation or the original publications describing
        individual waveform models.
      </p>
    </div>
  );
}
