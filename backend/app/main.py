import logging
import os
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, FiniteFloat, field_validator
from pycbc.waveform import td_approximants

from backend.scientific_engine.waveforms.compact_binary import (
    generate_compact_binary_waveform
)
from backend.scientific_engine.analysis.psd import calculate_psd
from backend.scientific_engine.analysis.asd import calculate_asd
from backend.scientific_engine.data.gwosc_client import (
    GWOSCError,
    GWOSCUpstreamError,
    get_catalogs,
    get_events,
    get_event_strain_files,
    fetch_event_strain,
)


# =====================================================
# LOGGING
# =====================================================

logging.basicConfig(level=logging.INFO)

logger = logging.getLogger("gwlab")


# =====================================================
# APPLICATION CONFIGURATION
# =====================================================

DEFAULT_ORIGINS = ["http://localhost:5173"]

configured_origins = os.getenv("GWLAB_ALLOWED_ORIGINS")

if configured_origins:
    ALLOWED_ORIGINS = [
        origin.strip().rstrip("/")
        for origin in configured_origins.split(",")
        if origin.strip()
    ]
else:
    ALLOWED_ORIGINS = DEFAULT_ORIGINS


app = FastAPI(
    title="GWLab API",
    description="Scientific platform for gravitational-wave simulation and analysis.",
    version="0.4.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


# =====================================================
# VALIDATION ERROR HANDLER
# =====================================================

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):
    errors = [
        {
            "loc": list(error["loc"]),
            "msg": error["msg"],
            "type": error["type"]
        }
        for error in exc.errors()
    ]

    return JSONResponse(
        status_code=422,
        content={"detail": errors}
    )



# =====================================================
# REQUEST MODELS
# =====================================================

class CompactBinaryRequest(BaseModel):

    source_type: Literal["BBH", "BNS", "NSBH"] = "BBH"

    mass1: Annotated[
        float,
        Field(default=30.0, gt=0, le=200, allow_inf_nan=False)
    ]

    mass2: Annotated[
        float,
        Field(default=30.0, gt=0, le=200, allow_inf_nan=False)
    ]

    f_lower: Annotated[
        float,
        Field(default=30.0, gt=0, allow_inf_nan=False)
    ]

    sample_rate: int = Field(default=1024, ge=256, le=8192)

    approximant: str = "TaylorT4"

    distance_mpc: Annotated[
        float,
        Field(default=100.0, gt=0, allow_inf_nan=False)
    ]

    inclination: Annotated[
        float,
        Field(default=0.0, ge=0, le=3.141592653589793,
              allow_inf_nan=False)
    ]

    spin1z: Annotated[
        float,
        Field(default=0.0, ge=-1, le=1, allow_inf_nan=False)
    ]

    spin2z: Annotated[
        float,
        Field(default=0.0, ge=-1, le=1, allow_inf_nan=False)
    ]

    coa_phase: FiniteFloat = 0.0

    @field_validator("approximant")
    @classmethod
    def validate_approximant(cls, value):

        value = value.strip()

        if value not in td_approximants():
            raise ValueError(
                f"Unsupported time-domain approximant: {value}"
            )

        return value


class PSDRequest(BaseModel):

    strain: list[FiniteFloat] = Field(
        min_length=2,
        max_length=500000
    )

    sample_rate: int = Field(
        default=4096,
        ge=1,
        le=16384
    )

    segment_duration: Annotated[
        float,
        Field(default=0.125, gt=0, allow_inf_nan=False)
    ]

    overlap: Annotated[
        float,
        Field(default=0.5, ge=0, lt=1, allow_inf_nan=False)
    ]

    window: str = "hann"




# =====================================================
# GWOSC PUBLIC DATA API
# =====================================================

class GWOSCStrainRequest(BaseModel):
    event: str = Field(min_length=1, max_length=100)
    detector: Literal["H1", "L1", "V1", "K1"]
    gps_start: FiniteFloat
    duration: Annotated[
        float,
        Field(gt=0, le=8, allow_inf_nan=False)
    ]
    sample_rate: Literal[4096, 16384] = 4096


@app.get("/api/gwosc/catalogs")
def gwosc_catalogs():
    try:
        return get_catalogs()
    except GWOSCError as error:
        raise HTTPException(status_code=502, detail=str(error))


@app.get("/api/gwosc/events")
def gwosc_events(
    catalog: str | None = None,
    page: int = 1
):
    try:
        return get_events(catalog=catalog, page=page)
    except GWOSCError as error:
        raise HTTPException(status_code=502, detail=str(error))


@app.get("/api/gwosc/events/{event}/strain-files")
def gwosc_strain_files(
    event: str,
    detector: Literal["H1", "L1", "V1", "K1"] | None = None,
    sample_rate: int | None = None
):
    try:
        if sample_rate is not None and sample_rate not in (4096, 16384):
            raise HTTPException(
                status_code=400,
                detail="Sample rate must be 4096 or 16384 Hz."
            )

        return get_event_strain_files(
            event,
            detector=detector,
            sample_rate=sample_rate
        )
    except GWOSCError as error:
        raise HTTPException(status_code=502, detail=str(error))


@app.post("/api/gwosc/strain")
def gwosc_strain(request: GWOSCStrainRequest):
    try:
        return fetch_event_strain(
            event=request.event,
            detector=request.detector,
            gps_start=request.gps_start,
            duration=request.duration,
            sample_rate=request.sample_rate
        )
    except GWOSCUpstreamError as error:
        raise HTTPException(status_code=502, detail=str(error))
    except GWOSCError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception:
        logger.exception("GWOSC strain retrieval failed")
        raise HTTPException(
            status_code=500,
            detail="GWOSC strain retrieval failed. Check server logs."
        )


# =====================================================
# ROOT ENDPOINT
# =====================================================

@app.get("/")
def home():

    return {
        "project": "GWLab",
        "status": "running",
        "message": "Welcome to the GWLab API!"
    }


# =====================================================
# HEALTH CHECK
# =====================================================

@app.get("/health")
def health_check():

    return {"status": "healthy"}


# =====================================================
# API STATUS
# =====================================================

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


# =====================================================
# COMPACT BINARY WAVEFORM
# =====================================================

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

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:

        logger.exception("Compact binary waveform generation failed")

        raise HTTPException(
            status_code=500,
            detail="Waveform generation failed. Check server logs."
        )


# =====================================================
# BACKWARDS-COMPATIBLE BBH ENDPOINT
# =====================================================

@app.post("/api/waveform/bbh")
def generate_bbh(request: CompactBinaryRequest):

    request.source_type = "BBH"

    return generate_compact_binary(request)


# =====================================================
# POWER SPECTRAL DENSITY
# =====================================================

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

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:

        logger.exception("PSD calculation failed")

        raise HTTPException(
            status_code=500,
            detail="PSD calculation failed. Check server logs."
        )


# =====================================================
# PSD + ASD SPECTRUM
# =====================================================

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

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:

        logger.exception("PSD and ASD spectrum calculation failed")

        raise HTTPException(
            status_code=500,
            detail="Spectrum calculation failed. Check server logs."
        )
