import numpy as np
from pycbc.waveform import get_td_waveform


def generate_bbh_waveform(
    mass1: float = 30.0,
    mass2: float = 30.0,
    f_lower: float = 30.0,
    sample_rate: int = 4096,
    approximant: str = "TaylorT4"
):

    # Validate parameters
    if mass1 <= 0 or mass2 <= 0:
        raise ValueError("Component masses must be positive.")

    if f_lower <= 0:
        raise ValueError("Starting frequency must be positive.")

    if sample_rate <= 0:
        raise ValueError("Sampling rate must be positive.")

    if f_lower >= sample_rate / 2:
        raise ValueError("Starting frequency must be below Nyquist frequency.")

    # Generate time-domain waveform
    hp, hc = get_td_waveform(
        approximant=approximant,
        mass1=mass1,
        mass2=mass2,
        delta_t=1.0 / sample_rate,
        f_lower=f_lower
    )

    # Extract time-domain data
    time = hp.sample_times.numpy()

    h_plus = hp.numpy()
    h_cross = hc.numpy()

    # Time-domain sampling interval
    dt = hp.delta_t

    # Frequency-domain transformation
    h_plus_freq = np.fft.rfft(h_plus) * dt
    h_cross_freq = np.fft.rfft(h_cross) * dt

    frequencies = np.fft.rfftfreq(
        len(h_plus),
        d=dt
    )

    # Fourier amplitude spectra
    amplitude_plus = np.abs(h_plus_freq)
    amplitude_cross = np.abs(h_cross_freq)

    # Binary parameters
    total_mass = mass1 + mass2

    chirp_mass = (
        (mass1 * mass2) ** (3 / 5)
        / total_mass ** (1 / 5)
    )

    mass_ratio = min(mass1, mass2) / max(mass1, mass2)

    # Return results
    return {
        "time": time.tolist(),
        "h_plus": h_plus.tolist(),
        "h_cross": h_cross.tolist(),

        "frequencies": frequencies.tolist(),
        "h_plus_frequency_real": h_plus_freq.real.tolist(),
        "h_plus_frequency_imag": h_plus_freq.imag.tolist(),

        "h_cross_frequency_real": h_cross_freq.real.tolist(),
        "h_cross_frequency_imag": h_cross_freq.imag.tolist(),

        "amplitude_plus": amplitude_plus.tolist(),
        "amplitude_cross": amplitude_cross.tolist(),

        "mass1": mass1,
        "mass2": mass2,
        "total_mass": total_mass,
        "chirp_mass": chirp_mass,
        "mass_ratio": mass_ratio,

        "number_of_samples": len(hp),
        "duration": len(hp) * dt,
        "sample_rate": sample_rate,
        "approximant": approximant,
        "f_lower": f_lower
    }
