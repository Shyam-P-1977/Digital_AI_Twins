# ClimateTwin India

**AI-Powered Digital Twin of India's Climate**

Bharatiya Antariksh Hackathon 2026 (ISRO) — PS-5

A full-stack climate intelligence platform that represents current climate state, predicts future conditions, runs scenario simulations, and visualizes climate data on an interactive map.

## Features

- **Mission Control Dashboard** — KPIs, heatmaps, live alerts
- **Current Climate** — State-level monitoring with district markers
- **AI Predictions** — T+1, T+3, T+7 forecasts with confidence scores
- **Digital Twin Engine** — Timeline-driven climate evolution visualization
- **Scenario Simulator** — What-if modeling for temperature, rainfall, humidity
- **Climate Insights** — AI-generated anomaly detection and risk ranking
- **Data Sources** — IMD & INSAT satellite data catalog

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, TypeScript, Tailwind CSS, Framer Motion, Recharts, React Leaflet |
| Backend | FastAPI, Python |
| AI/ML | XGBoost, Scikit-learn (TensorFlow-ready for LSTM) |
| Database | MongoDB (Atlas-ready) |

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` if not using the Vite proxy.

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── ai/           # XGBoost pipeline, feature engineering
│   │   ├── data/         # Sample climate data generator
│   │   ├── models/       # Pydantic schemas
│   │   ├── routes/       # API endpoints
│   │   ├── services/     # Business logic, risk engine
│   │   └── main.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI (maps, KPIs, gauges)
│   │   ├── pages/        # All 8 application pages
│   │   ├── services/     # API client
│   │   └── types/        # TypeScript interfaces
│   └── vercel.json
└── README.md
```

## AI Pipeline

```
Data Ingestion → Data Cleaning → Feature Engineering → Model Training
     → Prediction → Digital Twin → Scenario Simulation
```

**Features used:** Date, Latitude, Longitude, Rainfall, MaxTemp, MinTemp, AverageTemp, Month, Season, Lag Features

## Pilot Regions

**Maharashtra (default):** Pune, Mumbai, Nashik, Nagpur, Kolhapur

Also includes: Karnataka, Kerala, Tamil Nadu

## Deployment

| Service | Platform |
|---------|----------|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

Set environment variables:
- Backend: `MONGODB_URL`, `CORS_ORIGINS`
- Frontend: `VITE_API_URL=https://your-backend.onrender.com/api/climate`

## Climate Risk Index

| Score | Classification |
|-------|---------------|
| 0–30 | Low |
| 31–60 | Medium |
| 61–100 | High |

## License

Built for Bharatiya Antariksh Hackathon 2026.
