from datetime import datetime, timedelta
import random
import numpy as np
import pandas as pd

LOCATIONS = {
    "Maharashtra": [
        {"name": "Pune", "lat": 18.5204, "lon": 73.8567},
        {"name": "Mumbai", "lat": 19.0760, "lon": 72.8777},
        {"name": "Nashik", "lat": 19.9975, "lon": 73.7898},
        {"name": "Nagpur", "lat": 21.1458, "lon": 79.0882},
        {"name": "Kolhapur", "lat": 16.7050, "lon": 74.2433},
    ],
    "Karnataka": [
        {"name": "Bengaluru", "lat": 12.9716, "lon": 77.5946},
        {"name": "Mysuru", "lat": 12.2958, "lon": 76.6394},
        {"name": "Hubballi", "lat": 15.3647, "lon": 75.1240},
        {"name": "Mangaluru", "lat": 12.9141, "lon": 74.8560},
    ],
    "Kerala": [
        {"name": "Thiruvananthapuram", "lat": 8.5241, "lon": 76.9366},
        {"name": "Kochi", "lat": 9.9312, "lon": 76.2673},
        {"name": "Kozhikode", "lat": 11.2588, "lon": 75.7804},
        {"name": "Thrissur", "lat": 10.5276, "lon": 76.2144},
    ],
    "Tamil Nadu": [
        {"name": "Chennai", "lat": 13.0827, "lon": 80.2707},
        {"name": "Coimbatore", "lat": 11.0168, "lon": 76.9558},
        {"name": "Madurai", "lat": 9.9252, "lon": 78.1198},
        {"name": "Tiruchirappalli", "lat": 10.7905, "lon": 78.7047},
    ],
}

SEASON_MAP = {12:"Winter",1:"Winter",2:"Winter",3:"Summer",4:"Summer",5:"Summer",
              6:"Monsoon",7:"Monsoon",8:"Monsoon",9:"Monsoon",10:"Post-Monsoon",11:"Post-Monsoon"}

BASE = {
    "Pune": {"t": 28, "r": 4, "h": 55}, "Mumbai": {"t": 30, "r": 8, "h": 78},
    "Nashik": {"t": 29, "r": 3, "h": 50}, "Nagpur": {"t": 32, "r": 2, "h": 45},
    "Kolhapur": {"t": 27, "r": 6, "h": 70}, "Bengaluru": {"t": 26, "r": 3, "h": 60},
    "Mysuru": {"t": 27, "r": 4, "h": 62}, "Hubballi": {"t": 30, "r": 2, "h": 55},
    "Mangaluru": {"t": 29, "r": 12, "h": 82}, "Thiruvananthapuram": {"t": 30, "r": 10, "h": 80},
    "Kochi": {"t": 29, "r": 11, "h": 83}, "Kozhikode": {"t": 30, "r": 9, "h": 78},
    "Thrissur": {"t": 30, "r": 8, "h": 75}, "Chennai": {"t": 33, "r": 3, "h": 70},
    "Coimbatore": {"t": 29, "r": 2, "h": 58}, "Madurai": {"t": 34, "r": 1, "h": 55},
    "Tiruchirappalli": {"t": 33, "r": 2, "h": 60},
}

def _seasonal(month, name):
    b = BASE.get(name, {"t": 28, "r": 5, "h": 65})
    if month in (6,7,8,9):
        rm = 3.5 if name in ("Mumbai","Kochi","Mangaluru") else 2.5
        return b["t"]-2, b["r"]*rm, b["h"]
    if month in (3,4,5): return b["t"]+4, b["r"]*0.3, b["h"]
    if month in (12,1,2): return b["t"]-3, b["r"]*0.2, b["h"]
    return b["t"], b["r"]*0.8, b["h"]

def generate_climate_data(days=365):
    random.seed(42); np.random.seed(42)
    records = []; end = datetime.now().date()
    for state, cities in LOCATIONS.items():
        for city in cities:
            name = city["name"]
            for i in range(days):
                date = end - timedelta(days=days-1-i)
                m = date.month
                avg, rain, hum = _seasonal(m, name)
                avg = round(avg + np.random.normal(0,1.5), 1)
                records.append({
                    "date": date.isoformat(), "location": name, "state": state,
                    "lat": city["lat"], "lon": city["lon"],
                    "rainfall": round(max(0, rain + np.random.exponential(2)), 1),
                    "max_temp": round(avg + random.uniform(3,7), 1),
                    "min_temp": round(avg - random.uniform(3,6), 1),
                    "avg_temp": avg, "humidity": round(min(95,max(30,hum+random.uniform(-10,10))),1),
                    "month": m, "season": SEASON_MAP[m],
                })
    return pd.DataFrame(records)

def get_all_locations():
    return [{**c, "state": s} for s, cities in LOCATIONS.items() for c in cities]

def get_locations_by_state(state):
    return [{**c, "state": state} for c in LOCATIONS.get(state, [])]
