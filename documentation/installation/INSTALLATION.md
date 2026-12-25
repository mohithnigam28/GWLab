# GWLab Installation Guide

## 1. Prerequisites

- Git
- Docker Desktop (Windows/macOS) or Docker Engine (Linux)
- Docker Compose
- Internet connection

## 2. Recommended Installation: Docker

Clone the repository:

    git clone https://github.com/mohithnigam28/GWLab.git
    cd GWLab

Build and start GWLab:

    docker compose up --build -d

Open http://localhost:8080 in your browser.

Stop GWLab:

    docker compose down

Restart GWLab:

    docker compose up -d

Check services:

    docker compose ps

View logs:

    docker compose logs

## 3. Manual Installation

Requirements: Python 3.12, Node.js 22 and npm.

Clone the repository and enter it:

    git clone https://github.com/mohithnigam28/GWLab.git
    cd GWLab

Create a Python environment (Linux/macOS):

    python3.12 -m venv gwlab-env
    source gwlab-env/bin/activate

Windows PowerShell:

    py -3.12 -m venv gwlab-env
    .\gwlab-env\Scripts\Activate.ps1

Install backend dependencies:

    python -m pip install --upgrade pip
    pip install -r requirements.txt

Start backend (Linux/macOS):

    GWLAB_ALLOWED_ORIGINS=http://localhost:5173 uvicorn backend.app.main:app --host 127.0.0.1 --port 8000

Windows PowerShell:

    $env:GWLAB_ALLOWED_ORIGINS="http://localhost:5173"
    python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000

Keep the backend terminal running.

Open another terminal and install frontend dependencies:

    cd frontend
    npm ci

Start frontend (Linux/macOS):

    VITE_API_BASE_URL=http://localhost:8000 npm run dev

Windows PowerShell:

    $env:VITE_API_BASE_URL="http://localhost:8000"
    npm run dev

Open http://localhost:5173.

## 4. Troubleshooting

Docker is not running:
Start Docker Desktop or Docker Engine.

Port 8080 is occupied:
Stop the application using that port or change the host port in compose.yaml.

Backend connection problems:

    docker compose logs backend
    docker compose logs frontend

For manual installation, verify that the backend runs on port 8000 and
that the configured frontend origin is allowed.

Dependency problems:
Verify Python and Node.js versions. Consult the official PyCBC
installation documentation for platform-specific dependencies.

## 5. Scientific Notes

GWLab combines numerical scientific tools with simplified educational
and illustrative modules. Not every visualisation or phenomenological
model is a calibrated scientific prediction. Consult the project README
and relevant scientific references before using outputs in research.

## 6. Additional Information

- [Project README](../../README.md)
- [Contribution Guidelines](../../CONTRIBUTING.md)
- [MIT License](../../LICENSE)
