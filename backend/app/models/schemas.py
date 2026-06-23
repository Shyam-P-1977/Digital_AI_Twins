from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class Location(BaseModel):
    name: str
    state: str
    lat: float
    lon: float


class ClimateRecord(BaseModel):
    date: str
    location: str
    state: str
    lat: float
    lon: float
    rainfall: float
    max_temp: float
    min_temp: float
    avg_temp: float
    humidity: float = 65.0
    month: int
    season: str


class KPIResponse(BaseModel):
    avg_temperature: float
    rainfall: float
    forecast_accuracy: float
    climate_risk_index: float
    extreme_events: int
    temperature_grids: int
    rainfall_observations: int
    regions_covered: int


class PredictionRequest(BaseModel):
    location: str
    horizon: Literal[1, 3, 7] = 1


class PredictionResponse(BaseModel):
    location: str
    horizon: int
    predicted_rainfall: float
    predicted_temperature: float
    confidence: float
    interval_lower: float
    interval_upper: float
    trend: str


class ScenarioRequest(BaseModel):
    location: str = "Pune"
    temp_delta: float = Field(default=0, ge=-5, le=5)
    rainfall_delta_pct: float = Field(default=0, ge=-50, le=50)
    humidity_delta: float = Field(default=0, ge=-30, le=30)


class ScenarioResponse(BaseModel):
    location: str
    before: dict
    after: dict
    drought_risk: float
    flood_risk: float
    climate_risk_score: float
    risk_classification: str


class DigitalTwinState(BaseModel):
    day_offset: int
    label: str
    locations: list[dict]
    risk_layer: list[dict]


class ClimateInsight(BaseModel):
    title: str
    description: str
    severity: str
    value: str
    trend: str


class DataSource(BaseModel):
    id: str
    name: str
    provider: str
    description: str
    variables: list[str]
    resolution: str
    update_frequency: str
    coverage: str
