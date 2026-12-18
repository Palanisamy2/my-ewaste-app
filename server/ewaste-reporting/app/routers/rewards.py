from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.report import Report
from app.models.user import User
from app.schemas.rewards import RewardsSummaryResponse
from app.services.rewards import build_rewards_summary, compute_co2_for_labels

router = APIRouter(prefix="/api/rewards", tags=["rewards"])


@router.get("/me", response_model=RewardsSummaryResponse)
def get_my_rewards(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> RewardsSummaryResponse:
    reports = list(db.scalars(select(Report).where(Report.userid == current_user.id)).all())

    total_reports = len(reports)
    completed_pickups = sum(1 for r in reports if r.status == "completed")
    pending_reports = sum(1 for r in reports if r.status in {"pending", "scheduled"})

    total_co2 = 0.0
    for r in reports:
        if r.co2_saved_kg and r.co2_saved_kg > 0:
            total_co2 += r.co2_saved_kg
        elif r.prediction:
            labels = [lbl.strip() for lbl in r.prediction.split(",") if lbl.strip()]
            total_co2 += compute_co2_for_labels(labels)

    return build_rewards_summary(
        total_reports=total_reports,
        completed_pickups=completed_pickups,
        pending_reports=pending_reports,
        total_co2=total_co2,
    )
