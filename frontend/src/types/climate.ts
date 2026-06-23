export interface KPIs {
  avg_temperature: number;
  rainfall: number;
  forecast_accuracy: number;
  climate_risk_index: number;
  extreme_events: number;
  temperature_grids: number;
  rainfall_observations: number;
  regions_covered: number;
}

export interface MapPoint {
  name: string;
  state: string;
  lat: number;
  lon: number;
  temperature: number;
  rainfall: number;
  risk_score: number;
  risk_class: string;
  value: number;
}

export interface Alert {
  id: string;
  type: string;
  location: string;
  message: string;
  severity: string;
  timestamp: string;
}

export interface ClimateInsight {
  title: string;
  description: string;
  severity: string;
  value: string;
  trend: string;
}

export interface Prediction {
  location: string;
  horizon: number;
  predicted_rainfall: number;
  predicted_temperature: number;
  confidence: number;
  interval_lower: number;
  interval_upper: number;
  trend: string;
}

export interface CurrentClimate {
  state: string;
  date: string;
  locations: {
    name: string;
    lat: number;
    lon: number;
    temperature: number;
    rainfall: number;
    max_temp: number;
    min_temp: number;
    humidity: number;
  }[];
  summary: {
    current_temperature: number;
    current_rainfall: number;
    max_temperature: number;
    min_temperature: number;
  };
  temperature_trend: { date: string; value: number }[];
  rainfall_trend: { date: string; value: number }[];
}

export interface DigitalTwinState {
  day_offset: number;
  label: string;
  locations: {
    name: string;
    state: string;
    lat: number;
    lon: number;
    temperature: number;
    rainfall: number;
    risk_score: number;
    risk_class: string;
  }[];
  timestamp: string;
}

export interface ScenarioResult {
  location: string;
  before: { temperature: number; rainfall: number; humidity: number };
  after: { temperature: number; rainfall: number; humidity: number };
  drought_risk: number;
  flood_risk: number;
  climate_risk_score: number;
  risk_classification: string;
}

export interface DataSource {
  id: string;
  name: string;
  provider: string;
  description: string;
  variables: string[];
  resolution: string;
  update_frequency: string;
  coverage: string;
}

export interface PipelineInfo {
  stages: { name: string; status: string; description: string }[];
  metrics: Record<string, unknown>;
  features: string[];
  models: string[];
}
