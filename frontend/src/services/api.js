const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? "http://localhost:8000" : "")
).replace(/\/+$/, "");

// Check backend status
export async function getBackendStatus() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/status`);

    if (!response.ok) {
      throw new Error("Backend request failed");
    }

    return await response.json();

  } catch (error) {
    console.error("GWLab API Error:", error);
    return null;
  }
}


// Generate compact binary gravitational waveforms
export async function generateCompactBinaryWaveform(parameters) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/waveform/compact-binary`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parameters),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        typeof data.detail === "string"
          ? data.detail
          : JSON.stringify(data.detail || data)
      );
    }

    return data;

  } catch (error) {
    console.error("GWLab Waveform Generation Error:", error);
    throw error;
  }
}


// Perform PSD and ASD analysis
export async function calculateSpectrum(parameters) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/analysis/spectrum`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parameters),
    });

    if (!response.ok) {
      const errorData = await response.json();

      throw new Error(
        typeof errorData.detail === "string"
          ? errorData.detail
          : JSON.stringify(errorData.detail || "Spectrum analysis failed")
      );
    }

    return await response.json();

  } catch (error) {
    console.error("GWLab Spectrum Analysis Error:", error);
    throw error;
  }
}
