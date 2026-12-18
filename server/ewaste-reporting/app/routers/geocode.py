from fastapi import APIRouter, Depends, Query

from app.core.config import Settings, get_settings
from app.schemas.report import GeocodeForwardRequest, GeocodeResponse
from app.services.geocoding import forward_geocode, reverse_geocode

router = APIRouter(prefix="/api/geocode", tags=["geocode"])


@router.get("/reverse", response_model=GeocodeResponse)
async def geocode_reverse(
    lat: float = Query(...),
    lon: float = Query(...),
    settings: Settings = Depends(get_settings),
) -> GeocodeResponse:
    return await reverse_geocode(lat=lat, lon=lon, settings=settings)


@router.post("/forward", response_model=GeocodeResponse)
async def geocode_forward(
    payload: GeocodeForwardRequest,
    settings: Settings = Depends(get_settings),
) -> GeocodeResponse:
    return await forward_geocode(
        street=payload.street,
        city=payload.city,
        state=payload.state,
        country=payload.country,
        settings=settings,
    )
