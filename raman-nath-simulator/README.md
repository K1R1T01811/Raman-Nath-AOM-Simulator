# Raman-Nath Acousto-Optic Modulator Simulator

A full-stack interactive simulation of a Raman-Nath Acousto-Optic Modulator (AOM) for academic demonstration in Fiber Optics and Optoelectronics.

## Features
- Accurate physics backend (Python/Flask) using SciPy for Bessel functions and all diffraction calculations
- Interactive frontend (HTML/JS/CSS) with animated canvas, live Chart.js intensity plot, and dynamic equations panel
- Toggle between Raman-Nath (multi-order) and Bragg (single-order) regimes
- Clean, academic, responsive UI

## Project Structure
```
raman-nath-simulator/
├── backend/
│   ├── app.py              # Flask REST API
│   ├── physics.py          # Physics calculations (SciPy, NumPy)
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html          # Main UI
│   ├── style.css           # Stylesheet
│   ├── simulation.js       # Canvas animation & API calls
│   └── chart-handler.js    # Chart.js bar chart logic
└── README.md
```

## How to Run

### 1. Backend (API)
1. Install Python 3.8+
2. Open a terminal in `backend/` and run:
   ```
   pip install -r requirements.txt
   python app.py
   ```
   The API will run at http://localhost:5000

### 2. Frontend (UI)
1. Open `frontend/index.html` directly in your browser (Chrome/Edge/Firefox)
2. The UI will connect to the backend API for all physics calculations

> **Note:** If running from a remote server, update the API URL in `simulation.js` as needed.

## Physics Background

### Raman-Nath Regime
- Thin grating: Q << 1
- Light diffracts into multiple symmetric orders (m = 0, ±1, ±2, ...)
- Diffraction angles:  sin(θₘ) = m·λ / Λ
- Intensities:         Iₘ = Jₘ²(v),  v = (π·Δn·L) / λ

### Bragg Regime
- Thick grating: Q ≥ 1
- Only m = 0 and m = +1 orders are significant
- Bragg angle: θ_B = arcsin(λ / 2Λ)

### Parameters
- Λ = v_sound / f  (grating spacing)
- Q = (2πλL) / (n₀Λ²)  (Raman-Nath parameter)
- All physics is computed in the backend using SciPy/NumPy

## License
MIT
