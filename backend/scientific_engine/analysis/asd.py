import numpy as np


def calculate_asd(psd):

    psd = np.asarray(psd, dtype=float)

    if psd.ndim != 1:
        raise ValueError("PSD must be one-dimensional.")

    if len(psd) == 0:
        raise ValueError("PSD cannot be empty.")

    if not np.all(np.isfinite(psd)):
        raise ValueError("PSD contains non-finite values.")

    if np.any(psd < 0):
        raise ValueError("PSD cannot contain negative values.")

    asd = np.sqrt(psd)

    return {
        "asd": asd.tolist(),
        "units": "strain/sqrt(Hz)"
    }
