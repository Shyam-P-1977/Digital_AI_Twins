import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { MapPoint } from '../types/climate';

interface ClimateMapProps {
  points: MapPoint[];
  layer?: 'temperature' | 'rainfall' | 'risk';
  height?: string;
  center?: [number, number];
  zoom?: number;
}

function getMarkerColor(value: number, layer: string) {
  if (layer === 'temperature') {
    if (value > 35) return '#FF4757';
    if (value > 30) return '#FFB800';
    if (value > 25) return '#00E5FF';
    return '#1E88E5';
  }
  if (layer === 'rainfall') {
    if (value > 20) return '#1E88E5';
    if (value > 10) return '#00E5FF';
    if (value > 5) return '#00FFB3';
    return '#64748b';
  }
  if (value > 60) return '#FF4757';
  if (value > 30) return '#FFB800';
  return '#00FFB3';
}

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => { map.setView(center, zoom); }, [center, zoom, map]);
  return null;
}

export default function ClimateMap({ points, layer = 'temperature', height = '400px', center = [19.076, 78.0], zoom = 5 }: ClimateMapProps) {
  return (
    <div style={{ height }} className="rounded-xl overflow-hidden border border-white/5">
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
        <TileLayer attribution='&copy; CARTO' url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        <MapController center={center} zoom={zoom} />
        {points.map(p => {
          const val = layer === 'temperature' ? p.temperature : layer === 'rainfall' ? p.rainfall : p.risk_score;
          return (
            <CircleMarker key={p.name} center={[p.lat, p.lon]} radius={8 + val / 5}
              pathOptions={{ color: getMarkerColor(val, layer), fillColor: getMarkerColor(val, layer), fillOpacity: 0.7, weight: 2 }}>
              <Popup>
                <div className="text-sm text-slate-800">
                  <strong>{p.name}</strong> ({p.state})<br />
                  Temp: {p.temperature}°C · Rain: {p.rainfall} mm<br />
                  Risk: {p.risk_score} ({p.risk_class})
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
