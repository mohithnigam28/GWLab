import hashlib
import json
import logging
import os
import time
import tempfile
import threading
from pathlib import Path
from urllib.parse import quote, urlparse

import h5py
import numpy as np
import requests


logger = logging.getLogger("gwlab.gwosc")

API_BASE = "https://gwosc.org/api/v2"
ALLOWED_HOST = "gwosc.org"

CACHE_DIR = Path(
    os.getenv("GWLAB_DATA_CACHE", "/data/gwosc")
)

CACHE_DIR.mkdir(parents=True, exist_ok=True)

REQUEST_TIMEOUT = 30
DOWNLOAD_TIMEOUT = 180
MAX_DOWNLOAD_BYTES = 256 * 1024 * 1024
MAX_DURATION = 8.0
MAX_SAMPLES = 100_000

SESSION = requests.Session()
SESSION.headers.update({
    "User-Agent": "GWLab/1.1.0 (open-source gravitational-wave research)"
})

_memory_cache = {}


class GWOSCError(Exception):
    pass


class GWOSCUpstreamError(GWOSCError):
    """An upstream GWOSC service or data-transfer failure."""
    pass


def _get_json(path, params=None):
    url = f"{API_BASE}/{path.lstrip('/')}"

    for attempt in range(3):
        try:
            response = SESSION.get(
                url,
                params=params,
                timeout=REQUEST_TIMEOUT
            )

            if response.status_code == 429:
                time.sleep(0.5 * (attempt + 1))
                continue

            response.raise_for_status()
            return response.json()

        except requests.RequestException as exc:
            if attempt == 2:
                raise GWOSCUpstreamError(
                    f"GWOSC API request failed: {exc}"
                ) from exc

            time.sleep(0.5 * (attempt + 1))

    raise GWOSCUpstreamError("GWOSC API request limit reached.")


def _cached_json(key, path, params=None, ttl=300):
    now = time.time()

    if key in _memory_cache:
        timestamp, value = _memory_cache[key]

        if now - timestamp < ttl:
            return value

    value = _get_json(path, params)

    _memory_cache[key] = (now, value)

    return value


def get_catalogs():
    return _cached_json(
        "catalogs",
        "/catalogs",
        ttl=3600
    )


def get_events(catalog=None, page=1):
    if page < 1 or page > 1000:
        raise GWOSCError("Page must be between 1 and 1000.")

    params = {"page": page}

    if catalog:
        if len(catalog) > 100:
            raise GWOSCError("Invalid catalog name.")

        params["catalog"] = catalog

    if catalog:
        endpoint = f"/catalogs/{quote(catalog, safe='')}/events"
    else:
        endpoint = "/events"

    key = f"events:{catalog or 'all'}:{page}"

    return _cached_json(
        key,
        endpoint,
        params={"page": page},
        ttl=300
    )


def get_event_strain_files(
    event,
    detector=None,
    sample_rate=None
):
    if not event or len(event) > 100:
        raise GWOSCError("Invalid event name.")

    params = {}

    if detector:
        if detector not in ("H1", "L1", "V1", "K1"):
            raise GWOSCError("Unsupported detector.")

        params["detector"] = detector

    if sample_rate:
        if sample_rate not in (4096, 16384):
            raise GWOSCError(
                "Sample rate must be 4096 or 16384 Hz."
            )

        params["sample-rate"] = sample_rate // 1000

    return _get_json(
        f"/events/{event}/strain-files",
        params=params
    )


def _validate_download_url(url):
    parsed = urlparse(url)

    try:
        valid_port = parsed.port in (None, 443)
    except ValueError:
        valid_port = False

    if (
        parsed.scheme != "https"
        or parsed.hostname != ALLOWED_HOST
        or not valid_port
        or parsed.username
        or parsed.password
    ):
        raise GWOSCError("Untrusted GWOSC download URL.")

    return url



def _validate_cached_file(path):
    """Check that a cached file is a readable GWOSC HDF5 strain file."""
    try:
        if not path.is_file() or path.stat().st_size < 8:
            return False

        with h5py.File(path, "r") as file:
            if "strain/Strain" not in file:
                return False

            dataset = file["strain/Strain"]

            if dataset.ndim != 1 or dataset.shape[0] == 0:
                return False

            spacing = float(dataset.attrs.get(
                "Xspacing",
                file["strain"].attrs.get("Xspacing", 0)
            ))

            start = float(dataset.attrs.get(
                "Xstart",
                file["strain"].attrs.get("Xstart", 0)
            ))

            return (
                np.isfinite(spacing)
                and spacing > 0
                and np.isfinite(start)
            )

    except (OSError, ValueError, KeyError, TypeError):
        return False


def _atomic_json_write(path, value):
    temporary = path.with_name(path.name + ".tmp")

    with temporary.open("w", encoding="utf-8") as output:
        json.dump(value, output)
        output.flush()
        os.fsync(output.fileno())

    temporary.replace(path)


_DOWNLOAD_LOCKS = {}
_DOWNLOAD_LOCKS_GUARD = threading.Lock()


def _download_file(url):
    """
    Download a GWOSC HDF5 file using persistent chunk-level resumption.

    Completed chunks survive interrupted transfers. A file becomes visible
    in the final cache only after complete HDF5 validation.
    """
    url = _validate_download_url(url)

    filename = hashlib.sha256(
        url.encode("utf-8")
    ).hexdigest() + ".hdf5"

    destination = CACHE_DIR / filename
    partial = CACHE_DIR / (filename + ".part")
    state_path = CACHE_DIR / (filename + ".part.json")

    with _DOWNLOAD_LOCKS_GUARD:
        lock = _DOWNLOAD_LOCKS.setdefault(
            filename,
            threading.Lock()
        )

    with lock:
        if _validate_cached_file(destination):
            return destination

        # Never reuse an invalid final cache file.
        destination.unlink(missing_ok=True)

        chunk_size = 4 * 1024 * 1024
        retries = 6

        try:
            # Determine remote file size with retries. GWOSC/CDN
            # connections can occasionally close before returning headers.
            total_size = None
            last_probe_error = None

            for attempt in range(5):
                try:
                    with SESSION.get(
                        url,
                        headers={"Range": "bytes=0-0"},
                        stream=True,
                        timeout=(15, 60)
                    ) as probe:

                        if probe.status_code in (429, 500, 502, 503, 504):
                            raise GWOSCError(
                                f"Temporary GWOSC server response: "
                                f"HTTP {probe.status_code}"
                            )

                        if probe.status_code != 206:
                            raise GWOSCError(
                                "GWOSC does not support the required range request."
                            )

                        content_range = probe.headers.get(
                            "Content-Range", ""
                        )

                        if not content_range.startswith("bytes 0-0/"):
                            raise GWOSCError(
                                "GWOSC returned invalid range metadata."
                            )

                        try:
                            total_size = int(
                                content_range.rsplit("/", 1)[1]
                            )
                        except (ValueError, IndexError):
                            raise GWOSCError(
                                "Could not determine GWOSC file size."
                            )

                    break

                except (requests.RequestException, GWOSCError) as exc:
                    last_probe_error = exc

                    if attempt == 4:
                        raise GWOSCError(
                            "Could not establish a reliable connection "
                            f"to GWOSC after 5 attempts: {last_probe_error}"
                        ) from exc

                    delay = min(2 ** attempt, 16)
                    logger.warning(
                        "GWOSC connection attempt %d/5 failed: %s. "
                        "Retrying in %d seconds.",
                        attempt + 1,
                        exc,
                        delay
                    )
                    time.sleep(delay)


            if not 8 <= total_size <= MAX_DOWNLOAD_BYTES:
                raise GWOSCError(
                    "GWOSC file is empty or exceeds the 256 MiB limit."
                )

            total_chunks = (
                total_size + chunk_size - 1
            ) // chunk_size

            # Restore only progress belonging to this exact file size
            # and chunk layout.
            completed = set()

            if partial.exists() and state_path.exists():
                try:
                    state = json.loads(
                        state_path.read_text(encoding="utf-8")
                    )

                    if (
                        state.get("total_size") == total_size
                        and state.get("chunk_size") == chunk_size
                    ):
                        completed = {
                            int(item)
                            for item in state.get("completed", [])
                            if (
                                isinstance(item, int)
                                and 0 <= item < total_chunks
                            )
                        }

                except (OSError, ValueError, TypeError):
                    completed = set()

            else:
                completed = set()

            if not partial.exists():
                completed.clear()

            # A preallocated file gives every chunk a stable offset.
            with partial.open("r+b" if partial.exists() else "w+b") as output:
                if output.seek(0, os.SEEK_END) != total_size:
                    output.truncate(total_size)
                    completed.clear()

                _atomic_json_write(
                    state_path,
                    {
                        "total_size": total_size,
                        "chunk_size": chunk_size,
                        "completed": sorted(completed),
                    }
                )

                for index in range(total_chunks):
                    if index in completed:
                        continue

                    start = index * chunk_size
                    end = min(
                        start + chunk_size - 1,
                        total_size - 1
                    )
                    expected = end - start + 1
                    last_error = None

                    for attempt in range(retries):
                        try:
                            received = 0

                            with SESSION.get(
                                url,
                                headers={
                                    "Range": f"bytes={start}-{end}"
                                },
                                stream=True,
                                timeout=(20, DOWNLOAD_TIMEOUT)
                            ) as response:

                                if response.status_code != 206:
                                    raise GWOSCError(
                                        "Unexpected GWOSC range response: "
                                        f"{response.status_code}"
                                    )

                                actual_range = response.headers.get(
                                    "Content-Range", ""
                                )

                                expected_range = (
                                    f"bytes {start}-{end}/{total_size}"
                                )

                                if actual_range != expected_range:
                                    raise GWOSCError(
                                        "GWOSC returned an incorrect byte range."
                                    )

                                output.seek(start)

                                for block in response.iter_content(
                                    chunk_size=1024 * 1024
                                ):
                                    if not block:
                                        continue

                                    received += len(block)

                                    if received > expected:
                                        raise GWOSCError(
                                            "GWOSC returned excess chunk data."
                                        )

                                    output.write(block)

                            if received != expected:
                                raise GWOSCError(
                                    "Incomplete GWOSC download chunk."
                                )

                            output.flush()
                            os.fsync(output.fileno())
                            last_error = None
                            break

                        except (requests.RequestException, GWOSCError) as exc:
                            last_error = exc

                            if attempt + 1 < retries:
                                delay = min(2 ** attempt, 30)

                                logger.warning(
                                    "GWOSC chunk %d/%d attempt %d/%d "
                                    "failed: %s. Retrying in %d seconds.",
                                    index + 1,
                                    total_chunks,
                                    attempt + 1,
                                    retries,
                                    exc,
                                    delay
                                )

                                time.sleep(delay)

                    if last_error is not None:
                        raise GWOSCError(
                            f"Download interrupted at chunk {index + 1} "
                            f"of {total_chunks}: {last_error}"
                        )

                    completed.add(index)

                    _atomic_json_write(
                        state_path,
                        {
                            "total_size": total_size,
                            "chunk_size": chunk_size,
                            "completed": sorted(completed),
                        }
                    )

                    progress = (
                        100.0 * len(completed) / total_chunks
                    )

                    logger.info(
                        "GWOSC download: %.1f%% (%d/%d chunks)",
                        progress,
                        len(completed),
                        total_chunks
                    )

            if partial.stat().st_size != total_size:
                raise GWOSCError(
                    "Downloaded GWOSC file size mismatch."
                )

            if not _validate_cached_file(partial):
                raise GWOSCError(
                    "Downloaded file failed HDF5 strain validation."
                )

            # Atomic publication: readers never see an incomplete file.
            partial.replace(destination)
            state_path.unlink(missing_ok=True)

            logger.info(
                "GWOSC file cached successfully: %s",
                destination.name
            )

            return destination

        except GWOSCError:
            # Preserve valid completed chunks for the next attempt.
            raise

        except Exception as exc:
            # Do not delete resumable partial data on network failures.
            raise GWOSCError(
                f"GWOSC download failed: {exc}"
            ) from exc


def _read_strain(path, gps_start, sample_count, expected_sample_rate):
    """
    Read only the requested interval from an HDF5 strain dataset.
    """
    with h5py.File(path, "r") as file:
        if "strain/Strain" not in file:
            raise GWOSCError(
                "Expected strain/Strain dataset was not found."
            )

        dataset = file["strain/Strain"]

        if dataset.ndim != 1:
            raise GWOSCError("Unexpected strain dataset dimensions.")

        spacing = float(dataset.attrs.get(
            "Xspacing",
            file["strain"].attrs.get("Xspacing", 0)
        ))

        actual_start = float(dataset.attrs.get(
            "Xstart",
            file["strain"].attrs.get("Xstart", 0)
        ))

        if not np.isfinite(spacing) or spacing <= 0:
            raise GWOSCError("Invalid strain time spacing.")

        if not np.isfinite(actual_start):
            raise GWOSCError("Invalid strain GPS start.")

        actual_rate = 1.0 / spacing

        if not np.isclose(actual_rate, expected_sample_rate):
            raise GWOSCError("Downloaded strain sample rate mismatch.")

        offset_float = (gps_start - actual_start) * actual_rate
        offset = int(round(offset_float))

        if not np.isclose(offset_float, offset, atol=1e-3):
            raise GWOSCError(
                "Requested GPS time is not aligned with sample boundaries."
            )

        end = offset + sample_count

        if offset < 0 or end > dataset.shape[0]:
            raise GWOSCError(
                "Requested GPS interval lies outside the downloaded data."
            )

        # Read only the requested samples.
        strain = np.asarray(dataset[offset:end], dtype=np.float64)

        if len(strain) != sample_count:
            raise GWOSCError("Unexpected strain segment length.")

        if not np.all(np.isfinite(strain)):
            raise GWOSCError(
                "Requested strain segment contains non-finite values."
            )

        return strain, actual_rate, actual_start


def fetch_event_strain(
    event,
    detector,
    gps_start,
    duration,
    sample_rate=4096
):
    if detector not in ("H1", "L1", "V1", "K1"):
        raise GWOSCError("Unsupported detector.")

    if sample_rate not in (4096, 16384):
        raise GWOSCError("Unsupported sample rate.")

    if not np.isfinite(gps_start):
        raise GWOSCError("Invalid GPS start time.")

    if not np.isfinite(duration) or not 0 < duration <= MAX_DURATION:
        raise GWOSCError(
            f"Duration must be between 0 and {MAX_DURATION} seconds."
        )

    requested_samples = int(round(duration * sample_rate))

    if requested_samples < 2 or requested_samples > MAX_SAMPLES:
        raise GWOSCError("Requested sample count exceeds the limit.")

    files = get_event_strain_files(
        event,
        detector=detector,
        sample_rate=sample_rate
    )

    candidates = [
        item for item in files.get("results", [])
        if (
            item.get("detector") == detector
            and int(item.get("sample_rate_kHz", 0)) * 1024 == sample_rate
            and float(item.get("gps_start", -1)) <= gps_start
        )
    ]

    candidates.sort(
        key=lambda item: float(item["gps_start"]),
        reverse=True
    )

    if not candidates:
        raise GWOSCError(
            "No matching strain file starts before the requested GPS time."
        )

    last_error = None

    for selected in candidates:
        try:
            path = _download_file(selected["hdf5_url"])
        except GWOSCError as exc:
            raise GWOSCUpstreamError(
                f"GWOSC strain download failed: {exc}"
            ) from exc

        try:
            segment, actual_rate, actual_start = _read_strain(
                path,
                gps_start,
                requested_samples,
                sample_rate
            )
            break
        except GWOSCError as exc:
            last_error = exc
    else:
        raise GWOSCError(
            f"No available strain file covers the requested interval: {last_error}"
        )

    return {
        "status": "success",
        "event": event,
        "detector": detector,
        "strain": segment.tolist(),
        "metadata": {
            "gps_start": gps_start,
            "gps_end": gps_start + duration,
            "duration_seconds": duration,
            "sample_rate": sample_rate,
            "sample_count": len(segment),
            "units": "dimensionless strain",
            "data_source": "Gravitational Wave Open Science Center",
            "source_url": selected["hdf5_url"],
            "license": "CC BY 4.0",
            "attribution": (
                "Data from the Gravitational Wave Open Science Center "
                "(GWOSC). See https://gwosc.org/acknowledge/."
            )
        }
    }
