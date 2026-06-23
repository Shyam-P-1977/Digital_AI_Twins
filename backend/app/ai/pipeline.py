import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from xgboost import XGBRegressor
from app.config import settings
from app.data.sample_data import generate_climate_data

MODEL_DIR = Path(settings.model_dir)
FEATURE_COLS = ["lat","lon","month","rainfall_lag1","rainfall_lag3","avg_temp_lag1","avg_temp_lag3","humidity","season_encoded"]

def _encode_season(df):
    m = {"Winter":0,"Summer":1,"Monsoon":2,"Post-Monsoon":3}
    df = df.copy(); df["season_encoded"] = df["season"].map(m).fillna(0); return df

def engineer_features(df):
    df = df.sort_values(["location","date"]).copy()
    df = _encode_season(df)
    for lag, col in [(1,"rainfall"),(3,"rainfall"),(1,"avg_temp"),(3,"avg_temp")]:
        df[f"{col}_lag{lag}"] = df.groupby("location")[col].shift(lag)
    return df.dropna()

class ClimateAIPipeline:
    def __init__(self):
        self.temp_model = self.rain_model = None
        self.metrics = {}; self._df = self._feature_df = None

    def load_or_train(self):
        MODEL_DIR.mkdir(parents=True, exist_ok=True)
        tp, rp, mp = MODEL_DIR/"temp_model.joblib", MODEL_DIR/"rain_model.joblib", MODEL_DIR/"metrics.joblib"
        self._df = generate_climate_data(365); self._feature_df = engineer_features(self._df)
        if tp.exists() and rp.exists() and mp.exists():
            self.temp_model = joblib.load(tp); self.rain_model = joblib.load(rp)
            self.metrics = joblib.load(mp); return self.metrics
        return self.train()

    def train(self):
        if self._feature_df is None:
            self._df = generate_climate_data(365); self._feature_df = engineer_features(self._df)
        df = self._feature_df; X = df[FEATURE_COLS]
        X_train, X_test, yt_train, yt_test, yr_train, yr_test = train_test_split(
            X, df["avg_temp"], df["rainfall"], test_size=0.2, random_state=42)
        self.temp_model = XGBRegressor(n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42, verbosity=0)
        self.rain_model = XGBRegressor(n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42, verbosity=0)
        self.temp_model.fit(X_train, yt_train); self.rain_model.fit(X_train, yr_train)
        tp = self.temp_model.predict(X_test); rp = self.rain_model.predict(X_test)
        tr2 = r2_score(yt_test, tp); rr2 = r2_score(yr_test, rp)
        self.metrics = {
            "temp_mae": round(mean_absolute_error(yt_test, tp), 2),
            "rain_mae": round(mean_absolute_error(yr_test, rp), 2),
            "temp_r2": round(tr2, 3), "rain_r2": round(rr2, 3),
            "forecast_accuracy": round((tr2+rr2)/2*100, 1),
            "training_samples": len(X_train), "features": FEATURE_COLS,
        }
        MODEL_DIR.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.temp_model, MODEL_DIR/"temp_model.joblib")
        joblib.dump(self.rain_model, MODEL_DIR/"rain_model.joblib")
        joblib.dump(self.metrics, MODEL_DIR/"metrics.joblib")
        return self.metrics

    def get_dataframe(self):
        if self._df is None: self._df = generate_climate_data(365)
        return self._df

    def predict(self, location, horizon=1):
        df = self.get_dataframe()
        loc_df = df[df["location"]==location].sort_values("date")
        if loc_df.empty: loc_df = df[df["location"]=="Pune"].sort_values("date")
        latest = loc_df.iloc[-1]
        feat_df = engineer_features(df)
        loc_feat = feat_df[feat_df["location"]==location]
        if loc_feat.empty: loc_feat = feat_df[feat_df["location"]=="Pune"]
        X = loc_feat.iloc[-1][FEATURE_COLS].values.reshape(1,-1)
        base_temp = float(self.temp_model.predict(X)[0])
        base_rain = float(max(0, self.rain_model.predict(X)[0]))
        hf = {1:1.0,3:1.05,7:1.12}.get(horizon,1.0)
        temp_pred = round(base_temp + np.random.normal(0,0.3)*horizon, 1)
        rain_pred = round(max(0, base_rain*hf + np.random.normal(0,0.5)), 1)
        conf = max(60, min(95, self.metrics.get("forecast_accuracy",85)-horizon*2))
        recent = loc_df.tail(7)
        trend = "rising" if recent["avg_temp"].mean() > loc_df.tail(30)["avg_temp"].mean() else "falling"
        return {
            "location": location, "horizon": horizon,
            "predicted_rainfall": rain_pred, "predicted_temperature": temp_pred,
            "confidence": round(conf,1), "interval_lower": round(temp_pred-2.5*horizon,1),
            "interval_upper": round(temp_pred+2.5*horizon,1), "trend": trend,
        }

    def digital_twin_state(self, day_offset=0):
        from app.services.risk_engine import compute_climate_risk
        df = self.get_dataframe()
        labels = {0:"Today",1:"Tomorrow",3:"+3 Days",7:"+7 Days"}
        locations = []
        for loc_name in df["location"].unique():
            pred = self.predict(loc_name, max(1, day_offset))
            row = df[df["location"]==loc_name].iloc[-1]
            risk = compute_climate_risk(pred["predicted_temperature"], pred["predicted_rainfall"],
                pred["predicted_temperature"]-float(row["avg_temp"]),
                (pred["predicted_rainfall"]-float(row["rainfall"]))/max(float(row["rainfall"]),0.1))
            locations.append({"name":loc_name,"state":row["state"],"lat":float(row["lat"]),"lon":float(row["lon"]),
                "temperature":pred["predicted_temperature"],"rainfall":pred["predicted_rainfall"],
                "risk_score":risk["score"],"risk_class":risk["classification"]})
        return {"day_offset":day_offset,"label":labels.get(day_offset,f"+{day_offset} Days"),
                "locations":locations,"timestamp":pd.Timestamp.now().isoformat()}

pipeline = ClimateAIPipeline()
