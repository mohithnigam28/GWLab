from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.scientific_engine.waveforms.compact_binary import (
    generate_compact_binary_waveform
)

from backend.scientific_engine.analysis.psd import calculate_psd
from backend.scientific_engine.analysis.asd import calculate_asd


app = FastAPI(
    title="GWLab API",
    description="Scientific platform for gravitational-wave simulation and analysis.",
    version="0.4.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CompactBinaryRequest(BaseModel):
    source_type: Literal["BBH", "BNS", "NSBH"] = "BBH"

    mass1: float = Field(default=30.0, gt=0, le=200)
    mass2: float = Field(default=30.0, gt=0, le=200)

    f_lower: float = Field(default=30.0, gt=0)

    sample_rate: int = Field(default=1024, ge=256, le=8192)

    approximant: str = "TaylorT4"

    distance_mpc: float = Field(default=100.0, gt=0)

    inclination: float = Field(default=0.0, ge=0, le=3.141592653589793)

    spin1z: float = Field(default=0.0, ge=-1, le=1)
    spin2z: float = Field(default=0.0, ge=-1, le=1)

    coa_phase: float = 0.0


class PSDRequest(BaseModel):
    strain: list[float] = Field(max_length=500000)

    sample_rate: int = Field(default=4096, ge=1, le=16384)

    segment_duration: float = Field(default=0.125, gt=0)

    overlap: float = Field(default=0.5, ge=0, lt=1)

    window: str = "hann"


@app.get("/")
def home():
    return {
        "project": "GWLab",
        "status": "running",
        "message": "Welcome to the GWLab API!"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/api/status")
def api_status():
    return {
        "application": "GWLab",
        "backend": "FastAPI",
        "scientific_engine": "PyCBC",
        "version": "0.4.0",
        "status": "operational",
        "modules": {
            "compact_binary": "available",
            "psd": "available",
            "asd": "available"
        }
    }


@app.post("/api/waveform/compact-binary")
def generate_compact_binary(request: CompactBinaryRequest):
    try:
        waveform = generate_compact_binary_waveform(
            source_type=request.source_type,
            mass1=request.mass1,
            mass2=request.mass2,
            f_lower=request.f_lower,
            sample_rate=request.sample_rate,
            approximant=request.approximant,
            distance_mpc=request.distance_mpc,
            inclination=request.inclination,
            spin1z=request.spin1z,
            spin2z=request.spin2z,
            coa_phase=request.coa_phase,
        )

        return {
            "status": "success",
            "source": request.source_type,
            "waveform": waveform
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Backwards-compatible BBH endpoint
@app.post("/api/waveform/bbh")
def generate_bbh(request: CompactBinaryRequest):
    request.source_type = "BBH"
    return generate_compact_binary(request)


@app.post("/api/analysis/psd")
def calculate_signal_psd(request: PSDRequest):
    try:
        result = calculate_psd(
            strain=request.strain,
            sample_rate=request.sample_rate,
            segment_duration=request.segment_duration,
            overlap=request.overlap,
            window=request.window
        )

        return {
            "status": "success",
            "analysis": "Power Spectral Density",
            "result": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.post("/api/analysis/spectrum")
def calculate_signal_spectrum(request: PSDRequest):
    try:
        psd_result = calculate_psd(
            strain=request.strain,
            sample_rate=request.sample_rate,
            segment_duration=request.segment_duration,
            overlap=request.overlap,
            window=request.window
        )

        asd_result = calculate_asd(psd_result["psd"])

        return {
            "status": "success",
            "analysis": "PSD and ASD",

            "frequencies": psd_result["frequencies"],
            "psd": psd_result["psd"],
            "asd": asd_result["asd"],

            "metadata": {
                "sample_rate": psd_result["sample_rate"],
                "segment_duration": psd_result["segment_duration"],
                "frequency_resolution": psd_result["frequency_resolution"],
                "window": psd_result["window"],
                "overlap": psd_result["overlap"],
                "psd_units": psd_result["units"],
                "asd_units": asd_result["units"]
            }
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
