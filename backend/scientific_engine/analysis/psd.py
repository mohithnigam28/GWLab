import numpy as np
from scipy.signal import welch


def calculate_psd(
    strain,
    sample_rate: int,
    segment_duration: float = 0.125,
    overlap: float = 0.5,
    window: str = "hann"
):
    """Calculate a one-sided PSD using Welch's method."""

    strain = np.asarray(strain, dtype=float)

    if strain.ndim != 1:
        raise ValueError("Strain must be one-dimensional.")

    if len(strain) < 2:
        raise ValueError("Strain must contain at least two samples.")

    if not np.all(np.isfinite(strain)):
        raise ValueError("Strain contains non-finite values.")

    if sample_rate <= 0:
        raise ValueError("Sampling rate must be positive.")

    if segment_duration <= 0:
        raise ValueError("Segment duration must be positive.")

    if not 0 <= overlap < 1:
        raise ValueError("Overlap must be between 0 and 1.")

    nperseg = int(round(segment_duration * sample_rate))

    if nperseg < 2:
        raise ValueError("Segment duration is too short.")

    if nperseg > len(strain):
        raise ValueError("Segment duration exceeds signal duration.")

    noverlap = int(nperseg * overlap)

    frequencies, psd = welch(
        strain,
        fs=sample_rate,
        window=window,
        nperseg=nperseg,
        noverlap=noverlap,
        detrend="constant",
        return_onesided=True,
        scaling="density"
    )

    return {
        "frequencies": frequencies.tolist(),
        "psd": psd.tolist(),
        "sample_rate": sample_rate,
        "segment_duration": nperseg / sample_rate,
        "frequency_resolution": sample_rate / nperseg,
        "window": window,
        "overlap": overlap,
        "units": "strain^2/Hz"
    }
