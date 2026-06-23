"""Climate Risk Index calculation engine."""

def classify_risk(score: float) -> str:
    if score <= 30: return "Low"
    if score <= 60: return "Medium"
    return "High"

def compute_climate_risk(avg_temp, rainfall, temp_anomaly, rain_anomaly, forecast_trend="stable"):
    temp_score = min(40, max(0, abs(temp_anomaly) * 8 + (avg_temp - 30) * 2))
    rain_score = min(35, max(0, abs(rain_anomaly) * 6))
    trend_score = {"rising": 15, "falling": 10, "stable": 5, "extreme": 25}.get(forecast_trend, 5)
    drought_component = max(0, -rain_anomaly * 5) if rain_anomaly < 0 else 0
    flood_component = max(0, rain_anomaly * 4) if rain_anomaly > 0 else 0
    score = min(100, round(temp_score + rain_score + trend_score + drought_component + flood_component, 1))
    return {
        "score": score, "classification": classify_risk(score),
        "components": {
            "temperature_anomaly": round(temp_score, 1), "rainfall_anomaly": round(rain_score, 1),
            "drought_risk": round(min(100, drought_component * 3), 1),
            "flood_risk": round(min(100, flood_component * 3), 1),
        },
    }

def compute_scenario_risks(base_temp, base_rain, new_temp, new_rain):
    temp_change = new_temp - base_temp
    rain_change_pct = ((new_rain - base_rain) / max(base_rain, 0.1)) * 100
    drought_risk = min(100, max(0, -rain_change_pct * 0.8 + max(0, temp_change) * 5))
    flood_risk = min(100, max(0, rain_change_pct * 0.6 + max(0, -temp_change) * 2))
    risk = compute_climate_risk(new_temp, new_rain, temp_change, rain_change_pct / 10,
        "extreme" if abs(temp_change) > 3 or abs(rain_change_pct) > 30 else "rising")
    return {
        "drought_risk": round(drought_risk, 1), "flood_risk": round(flood_risk, 1),
        "climate_risk_score": risk["score"], "risk_classification": risk["classification"],
    }
