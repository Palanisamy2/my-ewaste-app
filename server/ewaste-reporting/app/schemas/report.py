from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

ReportStatus = Literal["pending", "scheduled", "completed", "rejected"]


class RoboflowPrediction(BaseModel):
    model_config = ConfigDict(extra="allow")

    class_name: str = Field(alias="class")
    confidence: float = 0.0


class ImageDetectionResult(BaseModel):
    filename: str
    predictions: list[dict[str, Any]] = Field(default_factory=list)
    predicted_class: str = "Unknown"
    is_ewaste: bool = False
    confidence: float = 0.0
    co2_kg: float = 0.0
    error: str | None = None


class AnalyzeReportsPayload(BaseModel):
    userId: int
    location: str
    description: str
    images: list[ImageDetectionResult]


class AnalyzeReportsResponse(BaseModel):
    message: str
    data: AnalyzeReportsPayload


class ReportCreateResponse(BaseModel):
    message: str
    report_id: int
    status: str
    co2_saved_kg: float
    images: list[str]


class ReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    userid: int
    location: str
    description: str
    images: list[str]
    prediction: str | None = None
    predictions_detail: list[dict[str, Any]] | None = None
    status: str
    latitude: float | None = None
    longitude: float | None = None
    co2_saved_kg: float
    created_at: datetime


class UserReportSummary(BaseModel):
    id: int
    userid: int
    location: str
    description: str
    images: list[str]
    prediction: str | None = None
    status: str
    co2_saved_kg: float
    created_at: datetime
    username: str
    email: str
    phone: str | None = None
    user_location: str | None = None
    profile_image: str | None = None


class ReportStatusUpdate(BaseModel):
    status: ReportStatus


class GeocodeForwardRequest(BaseModel):
    street: str = Field(min_length=1)
    city: str = Field(min_length=1)
    state: str = Field(min_length=1)
    country: str = "India"


class GeocodeResponse(BaseModel):
    success: bool
    latitude: float | None = None
    longitude: float | None = None
    full_address: str | None = None
    error: str | None = None
