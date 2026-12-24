import numpy as np
from pycbc.waveform import get_td_waveform


MAX_WAVEFORM_SAMPLES = 300000


def generate_compact_binary_waveform(
    source_type="BBH",
    mass1=30.0,
    mass2=30.0,
    f_lower=30.0,
    sample_rate=1024,
    approximant="TaylorT4",
    distance_mpc=100.0,
    inclination=0.0,
    spin1z=0.0,
    spin2z=0.0,
    coa_phase=0.0,
):
    source_type = source_type.upper()

    if source_type not in {"BBH", "BNS", "NSBH"}:
        raise ValueError("Source type must be BBH, BNS or NSBH.")

    if not np.isfinite(mass1) or not np.isfinite(mass2):
        raise ValueError("Masses must be finite.")

    if mass1 <= 0 or mass2 <= 0:
        raise ValueError("Component masses must be positive.")

    if not np.isfinite(f_lower) or f_lower <= 0:
        raise ValueError("Starting frequency must be positive.")

    if not isinstance(sample_rate, int) or sample_rate < 256:
        raise ValueError("Sampling rate must be an integer of at least 256 Hz.")

    if f_lower >= sample_rate / 2:
        raise ValueError("Starting frequency must be below Nyquist frequency.")

    if not np.isfinite(distance_mpc) or distance_mpc <= 0:
        raise ValueError("Distance must be positive and finite.")

    if not np.isfinite(inclination) or not 0 <= inclination <= np.pi:
        raise ValueError("Inclination must be between 0 and pi radians.")

    if not all(np.isfinite(x) for x in (spin1z, spin2z, coa_phase)):
        raise ValueError("Spin and phase parameters must be finite.")

    if abs(spin1z) > 1 or abs(spin2z) > 1:
        raise ValueError("Dimensionless aligned spins must lie between -1 and 1.")

    hp, hc = get_td_waveform(
        approximant=approximant,
        mass1=float(mass1),
        mass2=float(mass2),
        spin1z=float(spin1z),
        spin2z=float(spin2z),
        distance=float(distance_mpc),
        inclination=float(inclination),
        coa_phase=float(coa_phase),
        delta_t=1.0 / sample_rate,
        f_lower=float(f_lower),
    )

    h_plus = hp.numpy()
    h_cross = hc.numpy()

    if len(h_plus) != len(h_cross):
        raise RuntimeError("Polarization arrays have inconsistent lengths.")

    if len(h_plus) > MAX_WAVEFORM_SAMPLES:
        raise ValueError(
            f"Waveform contains {len(h_plus)} samples. "
            f"The current safety limit is {MAX_WAVEFORM_SAMPLES}. "
            "Increase the starting frequency or reduce the sampling rate."
        )

    if len(h_plus) < 2:
        raise ValueError("Generated waveform is too short.")

    if not np.all(np.isfinite(h_plus)) or not np.all(np.isfinite(h_cross)):
        raise RuntimeError("Generated waveform contains non-finite values.")

    dt = float(hp.delta_t)
    time = hp.sample_times.numpy()

    h_plus_freq = np.fft.rfft(h_plus) * dt
    h_cross_freq = np.fft.rfft(h_cross) * dt

    frequencies = np.fft.rfftfreq(len(h_plus), d=dt)

    total_mass = mass1 + mass2

    chirp_mass = (
        (mass1 * mass2) ** (3 / 5)
        / total_mass ** (1 / 5)
    )

    mass_ratio = min(mass1, mass2) / max(mass1, mass2)

    return {
        "source_type": source_type,

        "time": time.tolist(),
        "h_plus": h_plus.tolist(),
        "h_cross": h_cross.tolist(),

        "frequencies": frequencies.tolist(),

        "h_plus_frequency_real": h_plus_freq.real.tolist(),
        "h_plus_frequency_imag": h_plus_freq.imag.tolist(),

        "h_cross_frequency_real": h_cross_freq.real.tolist(),
        "h_cross_frequency_imag": h_cross_freq.imag.tolist(),

        "amplitude_plus": np.abs(h_plus_freq).tolist(),
        "amplitude_cross": np.abs(h_cross_freq).tolist(),

        "mass1": float(mass1),
        "mass2": float(mass2),
        "total_mass": float(total_mass),
        "chirp_mass": float(chirp_mass),
        "mass_ratio": float(mass_ratio),

        "distance_mpc": float(distance_mpc),
        "inclination_rad": float(inclination),
        "spin1z": float(spin1z),
        "spin2z": float(spin2z),
        "coa_phase": float(coa_phase),

        "number_of_samples": len(h_plus),
        "duration": len(h_plus) * dt,
        "sample_rate": sample_rate,
        "frequency_resolution": sample_rate / len(h_plus),

        "approximant": approximant,
        "f_lower": float(f_lower),

        "fourier_convention": "rfft(strain) * dt",
        "fourier_amplitude_units": "strain*s",
    }
