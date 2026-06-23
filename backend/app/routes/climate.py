from fastapi import APIRouter
from app.models.schemas import ScenarioRequest
from app.services.climate_service import climate_service

router = APIRouter(prefix="/api/climate", tags=["Climate"])

@router.get("/kpis")
async def get_kpis():
    return climate_service.get_kpis()

@router.get("/current")
async def get_current(state: str = "Maharashtra"):
    return climate_service.get_current_climate(state)

@router.get("/predictions")
async def get_predictions(location: str = "Pune"):
    return climate_service.get_predictions(location)

@router.get("/digital-twin")
async def get_digital_twin(day_offset: int = 0):
    return climate_service.get_digital_twin(day_offset)

@router.post("/scenario")
async def run_scenario(request: ScenarioRequest):
    return climate_service.run_scenario(request.location, request.temp_delta, request.rainfall_delta_pct, request.humidity_delta)

@router.get("/insights")
async def get_insights():
    return climate_service.get_insights()

@router.get("/alerts")
async def get_alerts():
    return climate_service.get_alerts()

@router.get("/map")
async def get_map_data(layer: str = "temperature"):
    return climate_service.get_map_data(layer)

@router.get("/pipeline")
async def get_pipeline():
    return climate_service.get_pipeline_info()

@router.get("/data-sources")
async def get_data_sources():
    return climate_service.get_data_sources()

@router.get("/states")
async def get_states():
    return climate_service.get_states()

@router.get("/locations")
async def get_locations(state: str | None = None):
    return climate_service.get_locations(state)
