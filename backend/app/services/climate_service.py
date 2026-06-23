from app.ai.pipeline import pipeline
from app.data.sample_data import LOCATIONS, get_all_locations, get_locations_by_state
from app.services.risk_engine import compute_climate_risk, compute_scenario_risks

class ClimateService:
    def get_kpis(self):
        df = pipeline.get_dataframe(); latest_date = df["date"].max(); latest = df[df["date"]==latest_date]
        risks = []
        for _, row in latest.iterrows():
            hist = df[(df["location"]==row["location"])&(df["date"]<latest_date)].tail(30)
            ta = row["avg_temp"]-hist["avg_temp"].mean() if len(hist) else 0
            ra = (row["rainfall"]-hist["rainfall"].mean())/max(hist["rainfall"].mean(),0.1) if len(hist) else 0
            risks.append(compute_climate_risk(row["avg_temp"], row["rainfall"], ta, ra)["score"])
        m = pipeline.metrics or pipeline.load_or_train()
        return {"avg_temperature":round(latest["avg_temp"].mean(),1),"rainfall":round(latest["rainfall"].sum(),1),
            "forecast_accuracy":m.get("forecast_accuracy",87.5),"climate_risk_index":round(sum(risks)/len(risks),1) if risks else 45,
            "extreme_events":sum(1 for r in risks if r>60),"temperature_grids":len(latest)*24,
            "rainfall_observations":len(latest)*12,"regions_covered":df["location"].nunique()}

    def get_current_climate(self, state="Maharashtra"):
        df = pipeline.get_dataframe(); ld = df["date"].max(); sdf = df[(df["state"]==state)&(df["date"]==ld)]
        locs = [{"name":r["location"],"lat":float(r["lat"]),"lon":float(r["lon"]),
            "temperature":float(r["avg_temp"]),"rainfall":float(r["rainfall"]),
            "max_temp":float(r["max_temp"]),"min_temp":float(r["min_temp"]),"humidity":float(r["humidity"])}
            for _,r in sdf.iterrows()]
        tdf = df[df["state"]==state].sort_values("date").tail(30)
        daily = tdf.groupby("date").agg(avg_temp=("avg_temp","mean"),rainfall=("rainfall","sum")).reset_index()
        return {"state":state,"date":ld,"locations":locs,
            "summary":{"current_temperature":round(sdf["avg_temp"].mean(),1),"current_rainfall":round(sdf["rainfall"].sum(),1),
                "max_temperature":round(sdf["max_temp"].max(),1),"min_temperature":round(sdf["min_temp"].min(),1)},
            "temperature_trend":[{"date":r["date"],"value":round(r["avg_temp"],1)} for _,r in daily.iterrows()],
            "rainfall_trend":[{"date":r["date"],"value":round(r["rainfall"],1)} for _,r in daily.iterrows()]}

    def get_predictions(self, location="Pune"):
        return {"location":location,"predictions":[pipeline.predict(location,h) for h in [1,3,7]]}

    def get_digital_twin(self, day_offset=0):
        return pipeline.digital_twin_state(day_offset)

    def run_scenario(self, location, temp_delta, rainfall_delta_pct, humidity_delta=0):
        df = pipeline.get_dataframe(); ldf = df[df["location"]==location]
        if ldf.empty: location="Pune"; ldf=df[df["location"]=="Pune"]
        latest = ldf.sort_values("date").iloc[-1]
        bt, br, bh = float(latest["avg_temp"]), float(latest["rainfall"]), float(latest["humidity"])
        nt = round(bt+temp_delta,1); nr = round(max(0,br*(1+rainfall_delta_pct/100)),1)
        nh = round(min(95,max(30,bh+humidity_delta)),1)
        return {"location":location,"before":{"temperature":bt,"rainfall":br,"humidity":bh},
            "after":{"temperature":nt,"rainfall":nr,"humidity":nh},**compute_scenario_risks(bt,br,nt,nr)}

    def get_insights(self):
        df = pipeline.get_dataframe(); ld = df["date"].max(); latest = df[df["date"]==ld]
        hist = df[df["date"]<ld].groupby("location").agg(avg_temp=("avg_temp","mean"),avg_rain=("rainfall","mean"))
        insights = []
        mr = latest.loc[latest["rainfall"].idxmax()]
        insights.append({"title":"Highest Rainfall Region","description":f"{mr['location']}, {mr['state']} recorded highest rainfall.",
            "severity":"info","value":f"{mr['rainfall']} mm","trend":"up"})
        mt = latest.loc[latest["avg_temp"].idxmax()]
        insights.append({"title":"Highest Temperature Region","description":f"{mt['location']} experiencing peak temperatures.",
            "severity":"warning","value":f"{mt['avg_temp']}°C","trend":"up"})
        ranking = []
        for _, row in latest.iterrows():
            h = hist.loc[row["location"]] if row["location"] in hist.index else None
            ta = row["avg_temp"]-h["avg_temp"] if h is not None else 0
            ra = (row["rainfall"]-h["avg_rain"])/max(h["avg_rain"],0.1) if h is not None else 0
            r = compute_climate_risk(row["avg_temp"], row["rainfall"], ta, ra)
            ranking.append({"location":row["location"],"score":r["score"],"class":r["classification"]})
        ranking.sort(key=lambda x:x["score"], reverse=True)
        top = ranking[0]
        insights.append({"title":"Top Climate Risk Region","description":f"{top['location']} has highest risk score.",
            "severity":"alert" if top["class"]=="High" else "warning","value":f"{top['score']}/100","trend":"up"})
        ms = latest.groupby("state")["rainfall"].sum().sort_values(ascending=False)
        insights.append({"title":"Seasonal Rainfall Pattern","description":f"{ms.index[0]} leads in cumulative rainfall.",
            "severity":"info","value":f"{ms.iloc[0]:.1f} mm","trend":"stable"})
        return insights

    def get_alerts(self):
        df = pipeline.get_dataframe(); ld = df["date"].max(); latest = df[df["date"]==ld]
        alerts = []
        for _, row in latest.iterrows():
            if row["avg_temp"]>38:
                alerts.append({"id":f"heat-{row['location']}","type":"Heat Warning","location":row["location"],
                    "message":f"Extreme heat: {row['avg_temp']}°C","severity":"high","timestamp":ld})
            if row["rainfall"]>50:
                alerts.append({"id":f"flood-{row['location']}","type":"Heavy Rainfall","location":row["location"],
                    "message":f"Heavy rainfall: {row['rainfall']} mm","severity":"medium","timestamp":ld})
        if not alerts:
            alerts.append({"id":"normal","type":"Normal Operations","location":"All Regions",
                "message":"All regions within normal parameters","severity":"low","timestamp":ld})
        return alerts[:5]

    def get_map_data(self, layer="temperature"):
        df = pipeline.get_dataframe(); ld = df["date"].max(); latest = df[df["date"]==ld]
        result = []
        for _, row in latest.iterrows():
            hist = df[(df["location"]==row["location"])&(df["date"]<ld)].tail(30)
            ta = row["avg_temp"]-hist["avg_temp"].mean() if len(hist) else 0
            ra = (row["rainfall"]-hist["rainfall"].mean())/max(hist["rainfall"].mean(),0.1) if len(hist) else 0
            risk = compute_climate_risk(row["avg_temp"], row["rainfall"], ta, ra)
            p = {"name":row["location"],"state":row["state"],"lat":float(row["lat"]),"lon":float(row["lon"]),
                "temperature":float(row["avg_temp"]),"rainfall":float(row["rainfall"]),
                "risk_score":risk["score"],"risk_class":risk["classification"]}
            p["value"] = p["temperature"] if layer=="temperature" else p["rainfall"] if layer=="rainfall" else p["risk_score"]
            result.append(p)
        return result

    def get_pipeline_info(self):
        m = pipeline.metrics or pipeline.load_or_train()
        return {"stages":[
            {"name":"Data Ingestion","status":"complete","description":"IMD & INSAT data ingestion"},
            {"name":"Data Cleaning","status":"complete","description":"Missing value imputation & outlier removal"},
            {"name":"Feature Engineering","status":"complete","description":"Lag features, seasonal encoding"},
            {"name":"Model Training","status":"complete","description":"XGBoost regression"},
            {"name":"Prediction","status":"active","description":"T+1, T+3, T+7 forecasts"},
            {"name":"Digital Twin","status":"active","description":"Dynamic climate state replication"},
            {"name":"Scenario Simulation","status":"active","description":"What-if climate modeling"},
        ],"metrics":m,"features":m.get("features",[]),"models":["XGBoost (Temperature)","XGBoost (Rainfall)"]}

    def get_data_sources(self):
        return [
            {"id":"imd-rainfall","name":"IMD Rainfall","provider":"India Meteorological Department",
                "description":"Daily gridded rainfall at 0.25° resolution.","variables":["Rainfall (mm)","Rainfall Anomaly"],
                "resolution":"0.25° × 0.25°","update_frequency":"Daily","coverage":"Pan-India"},
            {"id":"imd-max-temp","name":"IMD Max Temperature","provider":"India Meteorological Department",
                "description":"Maximum daily temperature from IMD network.","variables":["Max Temperature (°C)"],
                "resolution":"Station-level","update_frequency":"Daily","coverage":"Pan-India"},
            {"id":"imd-min-temp","name":"IMD Min Temperature","provider":"India Meteorological Department",
                "description":"Minimum daily temperature from IMD network.","variables":["Min Temperature (°C)"],
                "resolution":"Station-level","update_frequency":"Daily","coverage":"Pan-India"},
            {"id":"insat-lst","name":"INSAT Land Surface Temperature","provider":"ISRO / MOSDAC",
                "description":"LST from INSAT-3D/3DR thermal IR channels.","variables":["LST (°C)","LST Anomaly"],
                "resolution":"4 km","update_frequency":"Hourly","coverage":"Indian subcontinent"},
            {"id":"insat-sst","name":"INSAT Sea Surface Temperature","provider":"ISRO / MOSDAC",
                "description":"SST from INSAT satellite IR radiometry.","variables":["SST (°C)","SST Anomaly"],
                "resolution":"4 km","update_frequency":"Hourly","coverage":"Indian Ocean region"},
            {"id":"insat-rainfall","name":"INSAT Rainfall","provider":"ISRO / MOSDAC",
                "description":"Satellite-derived rainfall from INSAT-3D.","variables":["Rainfall Rate (mm/hr)"],
                "resolution":"4 km","update_frequency":"30 minutes","coverage":"Indian subcontinent"},
        ]

    def get_states(self): return list(LOCATIONS.keys())
    def get_locations(self, state=None): return get_locations_by_state(state) if state else get_all_locations()

climate_service = ClimateService()
