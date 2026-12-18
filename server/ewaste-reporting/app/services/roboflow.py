from typing import Any

import httpx

from app.core.config import Settings
from app.schemas.report import ImageDetectionResult
from app.services.rewards import co2_for_label, is_ewaste_label


def _parse_roboflow_payload(filename: str, payload: dict[str, Any]) -> ImageDetectionResult:
    predictions = payload.get("predictions") or []
    if not isinstance(predictions, list):
        predictions = []

    top = predictions[0] if predictions else None
    predicted_class = str(top.get("class", "Unknown")) if isinstance(top, dict) else "Unknown"
    confidence = float(top.get("confidence", 0.0)) if isinstance(top, dict) else 0.0

    return ImageDetectionResult(
        filename=filename,
        predictions=predictions,
        predicted_class=predicted_class,
        is_ewaste=is_ewaste_label(predicted_class),
        confidence=round(confidence, 4),
        co2_kg=co2_for_label(predicted_class),
    )


async def detect_ewaste_bytes(
    filename: str,
    content: bytes,
    content_type: str,
    settings: Settings,
) -> ImageDetectionResult:
    """Send raw image bytes to Roboflow inference API without touching disk."""
    if not settings.roboflow_api_key:
        return ImageDetectionResult(
            filename=filename,
            error="ROBOFLOW_API_KEY is not configured on the server",
        )

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                settings.roboflow_model_url,
                params={"api_key": settings.roboflow_api_key},
                files={"file": (filename, content, content_type or "image/jpeg")},
            )
            response.raise_for_status()
            return _parse_roboflow_payload(filename, response.json())
    except httpx.HTTPError as exc:
        return ImageDetectionResult(
            filename=filename,
            error=f"Detection failed: {exc}",
        )


async def detect_ewaste_base64(image_b64: str, settings: Settings) -> dict[str, Any]:
    """Send a base64-encoded image to Roboflow inference API."""
    if not settings.roboflow_api_key:
        raise RuntimeError("ROBOFLOW_API_KEY is not configured on the server")

    async with httpx.AsyncClient(timeout=20.0) as client:
        response = await client.post(
            settings.roboflow_model_url,
            params={"api_key": settings.roboflow_api_key},
            json={"image": image_b64},
            headers={"Content-Type": "application/json"},
        )
        response.raise_for_status()
        return response.json()
