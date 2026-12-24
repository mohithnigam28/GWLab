const API_BASE_URL = "http://localhost:8000";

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
      throw new Error(errorData.detail || "Spectrum analysis failed");
    }

    return await response.json();

  } catch (error) {
    console.error("GWLab Spectrum Analysis Error:", error);
    throw error;
  }
}
