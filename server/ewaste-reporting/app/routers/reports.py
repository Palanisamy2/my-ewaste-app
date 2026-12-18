import asyncio
import json
from typing import Any

from fastapi import APIRouter, Body, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.report import Report
from app.models.user import User
from app.schemas.report import (
    AnalyzeReportsPayload,
    AnalyzeReportsResponse,
    ReportCreateResponse,
    ReportOut,
    ReportStatusUpdate,
    UserReportSummary,
)
from app.services.rewards import compute_co2_for_labels
from app.services.roboflow import detect_ewaste_base64, detect_ewaste_bytes
from app.services.storage import read_validated_image, save_uploaded_images

router = APIRouter(tags=["reports"])


def _parse_prediction_labels(predictions_raw: str | None) -> list[str]:
    if not predictions_raw:
        return []
    stripped = predictions_raw.strip()
    if not stripped or stripped.lower() in {"undefined", "null", "none"}:
        return []
    if stripped.startswith("["):
        try:
            parsed = json.loads(stripped)
            if isinstance(parsed, list):
                return [str(item) for item in parsed if item]
        except json.JSONDecodeError:
            pass
    return [part.strip() for part in stripped.split(",") if part.strip()]


def _parse_predictions_detail(raw: str | None) -> list[dict[str, Any]] | None:
    if not raw:
        return None
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, list):
            return parsed
    except json.JSONDecodeError:
        return None
    return None


@router.post("/api/reports", response_model=AnalyzeReportsResponse)
async def analyze_ewaste_images(
    location: str = Form(...),
    description: str = Form(""),
    images: list[UploadFile] = File(...),
    current_user: User = Depends(get_current_user),
    settings: Settings = Depends(get_settings),
) -> AnalyzeReportsResponse:
    """Analyze uploaded e-waste images using the Roboflow detection API."""
    if not images:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No images uploaded")

    validated = [await read_validated_image(image, settings) for image in images]
    results = await asyncio.gather(
        *(
            detect_ewaste_bytes(filename=name, content=data, content_type=ctype, settings=settings)
            for name, data, ctype in validated
        )
    )

    return AnalyzeReportsResponse(
        message="Images analyzed successfully",
        data=AnalyzeReportsPayload(
            userId=current_user.id,
            location=location,
            description=description,
            images=list(results),
        ),
    )


@router.post("/api/send/detect-ewaste")
async def detect_ewaste_from_base64(
    payload: dict[str, Any] = Body(...),
    _current_user: User = Depends(get_current_user),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    """Detect e-waste from a base64-encoded image string."""
    image_b64 = payload.get("image")
    if not image_b64 or not isinstance(image_b64, str):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No image provided")

    try:
        return await detect_ewaste_base64(image_b64, settings)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Failed to detect e-waste: {exc}",
        ) from exc


@router.post(
    "/api/send/reports",
    response_model=ReportCreateResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_report(
    location: str = Form(...),
    description: str = Form(""),
    predictions: str | None = Form(default=None),
    predictions_detail: str | None = Form(default=None),
    latitude: float | None = Form(default=None),
    longitude: float | None = Form(default=None),
    images: list[UploadFile] = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> ReportCreateResponse:
    """Persist a verified/analyzed e-waste report and its uploaded images."""
    if not images:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No images uploaded")

    saved_urls = await save_uploaded_images(images, settings)
    labels = _parse_prediction_labels(predictions)
    detail = _parse_predictions_detail(predictions_detail)

    if not labels and detail:
        labels = [
            str(item.get("predicted_class", ""))
            for item in detail
            if isinstance(item, dict) and item.get("predicted_class")
        ]

    co2_saved = compute_co2_for_labels(labels)
    primary_prediction = ", ".join(labels) if labels else "Unknown"

    report = Report(
        userid=current_user.id,
        location=location,
        description=description.strip() or "No description provided",
        images=saved_urls,
        prediction=primary_prediction,
        predictions_detail=detail,
        status="pending",
        latitude=latitude,
        longitude=longitude,
        co2_saved_kg=co2_saved,
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return ReportCreateResponse(
        message="Report saved successfully",
        report_id=report.id,
        status=report.status,
        co2_saved_kg=report.co2_saved_kg,
        images=report.images,
    )


@router.get("/api/send/reports", response_model=list[ReportOut])
def list_reports(
    status_filter: str | None = Query(default=None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Report]:
    """List reports (all for admin/collector, own reports for regular users)."""
    stmt = select(Report).order_by(Report.created_at.desc())
    if current_user.role not in {"admin", "collector"}:
        stmt = stmt.where(Report.userid == current_user.id)
    if status_filter:
        stmt = stmt.where(Report.status == status_filter)
    return list(db.scalars(stmt).all())


@router.get("/api/reports/profile/{user_id}", response_model=list[UserReportSummary])
def get_user_prediction_reports(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[UserReportSummary]:
    """Return a user's reports without ever exposing sensitive account fields."""
    if current_user.id != user_id and current_user.role not in {"admin", "collector"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view another user's reports",
        )

    rows = db.execute(
        select(Report, User)
        .join(User, Report.userid == User.id)
        .where(Report.userid == user_id)
        .order_by(Report.created_at.desc())
    ).all()

    return [
        UserReportSummary(
            id=report.id,
            userid=report.userid,
            location=report.location,
            description=report.description,
            images=report.images or [],
            prediction=report.prediction,
            status=report.status,
            co2_saved_kg=report.co2_saved_kg,
            created_at=report.created_at,
            username=user.username,
            email=user.email,
            phone=user.phone,
            user_location=user.location,
            profile_image=user.profile_image,
        )
        for report, user in rows
    ]


@router.patch("/api/reports/{report_id}/status", response_model=ReportOut)
def update_report_status(
    report_id: int,
    payload: ReportStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Report:
    """Update a report's pickup workflow status."""
    report = db.get(Report, report_id)
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")

    is_staff = current_user.role in {"admin", "collector"}
    is_owner_cancelling = report.userid == current_user.id and payload.status == "rejected"
    if not (is_staff or is_owner_cancelling):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only staff/collectors can update pickup status",
        )

    report.status = payload.status
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.delete("/api/reports/{report_id}", status_code=status.HTTP_200_OK)
def delete_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Delete a pending report owned by the user (or any report for admin)."""
    report = db.get(Report, report_id)
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")

    if current_user.role != "admin":
        if report.userid != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to delete this report",
            )
        if report.status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only pending reports can be deleted",
            )

    db.delete(report)
    db.commit()
    return {"message": "Report deleted successfully"}
