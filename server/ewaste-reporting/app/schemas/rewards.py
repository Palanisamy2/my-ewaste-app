from pydantic import BaseModel


class RewardBadge(BaseModel):
    id: int
    title: str
    description: str
    icon: str
    unlocked: bool


class RewardsSummaryResponse(BaseModel):
    total_reports: int
    completed_pickups: int
    pending_reports: int
    total_co2_saved_kg: float
    badges: list[RewardBadge]
