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

// GWOSC catalogues
export async function getGWOSCCatalogs() {
  const response = await fetch(`${API_BASE_URL}/api/gwosc/catalogs`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || "Could not load catalogues");
  return data;
}

// GWOSC events
export async function getGWOSCEvents(catalog, page = 1) {
  const params = new URLSearchParams({ page: String(page) });
  if (catalog) params.set("catalog", catalog);

  const response = await fetch(`${API_BASE_URL}/api/gwosc/events?${params}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || "Could not load events");
  return data;
}

// Available detector strain files
export async function getGWOSCStrainFiles(event, detector, sampleRate) {
  const params = new URLSearchParams();

  // Omitting detector requests metadata for every available detector.
  if (detector) params.set("detector", detector);
  if (sampleRate) params.set("sample_rate", String(sampleRate));

  const query = params.toString();
  const response = await fetch(
    `${API_BASE_URL}/api/gwosc/events/${encodeURIComponent(event)}/strain-files${query ? `?${query}` : ""}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Could not load strain files");
  }

  return data;
}

// Retrieve real detector strain
export async function fetchGWOSCStrain(parameters) {
  const response = await fetch(`${API_BASE_URL}/api/gwosc/strain`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parameters),
  });

  const responseText = await response.text();
  let data;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    if (response.status === 504) {
      throw new Error(
        "The GWOSC data request timed out. The server is still processing the download. Please retry."
      );
    }

    throw new Error(
      `Server returned an invalid response (HTTP ${response.status}). Please retry.`
    );
  }

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : JSON.stringify(data.detail || data)
    );
  }

  return data;
}
