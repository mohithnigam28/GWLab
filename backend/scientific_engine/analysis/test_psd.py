import numpy as np

from backend.scientific_engine.analysis.psd import calculate_psd
from backend.scientific_engine.waveforms.bbh import generate_bbh_waveform


# Generate BBH waveform
result = generate_bbh_waveform(
    mass1=30,
    mass2=30,
    f_lower=30,
    sample_rate=4096
)

# Extract strain
strain = result["h_plus"]

# Calculate PSD
psd_result = calculate_psd(
    strain=strain,
    sample_rate=4096,
    segment_duration=0.125,
    overlap=0.5
)

print("PSD calculation successful!")
print("--------------------------------")

print("Frequency bins:", len(psd_result["frequencies"]))
print("Frequency resolution:", psd_result["frequency_resolution"], "Hz")
print("PSD units:", psd_result["units"])

print("Maximum PSD:", max(psd_result["psd"]))
