import matplotlib.pyplot as plt
from pycbc.waveform import get_td_waveform

# Generate BBH waveform
hp, hc = get_td_waveform(
    approximant="TaylorT4",
    mass1=30,
    mass2=30,
    delta_t=1/4096,
    f_lower=30
)

# Convert time series into arrays
time = hp.sample_times
h_plus = hp.numpy()
h_cross = hc.numpy()

# Plot both polarizations
plt.figure(figsize=(12, 6))

plt.plot(time, h_plus, label=r"$h_+(t)$")
plt.plot(time, h_cross, label=r"$h_\times(t)$", alpha=0.8)

plt.xlabel("Time (s)")
plt.ylabel("Strain")
plt.title("GWLab: Binary Black Hole Gravitational Waveform")

plt.legend()
plt.grid(True)
plt.tight_layout()

plt.savefig("bbh_waveform.png", dpi=300)
plt.show()
