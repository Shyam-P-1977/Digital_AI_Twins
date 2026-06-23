import axios from 'axios';
import type {
  Alert, ClimateInsight, CurrentClimate, DataSource, DigitalTwinState,
  KPIs, MapPoint, PipelineInfo, Prediction, ScenarioResult,
} from '../types/climate';

const API_BASE = import.meta.env.VITE_API_URL || '/api/climate';
const api = axios.create({ baseURL: API_BASE, timeout: 15000 });

export const climateApi = {
  getKPIs: () => api.get<KPIs>('/kpis').then(r => r.data),
  getCurrent: (state = 'Maharashtra') => api.get<CurrentClimate>('/current', { params: { state } }).then(r => r.data),
  getPredictions: (location = 'Pune') => api.get<{ location: string; predictions: Prediction[] }>('/predictions', { params: { location } }).then(r => r.data),
  getDigitalTwin: (dayOffset = 0) => api.get<DigitalTwinState>('/digital-twin', { params: { day_offset: dayOffset } }).then(r => r.data),
  runScenario: (data: { location: string; temp_delta: number; rainfall_delta_pct: number; humidity_delta?: number }) =>
    api.post<ScenarioResult>('/scenario', data).then(r => r.data),
  getInsights: () => api.get<ClimateInsight[]>('/insights').then(r => r.data),
  getAlerts: () => api.get<Alert[]>('/alerts').then(r => r.data),
  getMapData: (layer = 'temperature') => api.get<MapPoint[]>('/map', { params: { layer } }).then(r => r.data),
  getPipeline: () => api.get<PipelineInfo>('/pipeline').then(r => r.data),
  getDataSources: () => api.get<DataSource[]>('/data-sources').then(r => r.data),
  getStates: () => api.get<string[]>('/states').then(r => r.data),
};

export const FALLBACK_KPIS: KPIs = {
  avg_temperature: 29.4, rainfall: 42.5, forecast_accuracy: 87.5,
  climate_risk_index: 38.2, extreme_events: 2, temperature_grids: 408,
  rainfall_observations: 204, regions_covered: 17,
};

export const FALLBACK_MAP: MapPoint[] = [
  { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lon: 73.8567, temperature: 28.5, rainfall: 4.2, risk_score: 32, risk_class: 'Medium', value: 28.5 },
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lon: 72.8777, temperature: 30.1, rainfall: 8.5, risk_score: 45, risk_class: 'Medium', value: 30.1 },
  { name: 'Nashik', state: 'Maharashtra', lat: 19.9975, lon: 73.7898, temperature: 29.2, rainfall: 3.1, risk_score: 28, risk_class: 'Low', value: 29.2 },
  { name: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lon: 79.0882, temperature: 32.4, rainfall: 2.0, risk_score: 52, risk_class: 'Medium', value: 32.4 },
  { name: 'Kolhapur', state: 'Maharashtra', lat: 16.705, lon: 74.2433, temperature: 27.8, rainfall: 6.3, risk_score: 35, risk_class: 'Medium', value: 27.8 },
];
