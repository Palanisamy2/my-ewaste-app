from app.schemas.rewards import RewardBadge, RewardsSummaryResponse

EWASTE_CLASSES: set[str] = {
    "battery",
    "keyboard",
    "microwave",
    "mobile",
    "mouse",
    "pcb",
    "player",
    "printer",
    "television",
    "washingmachine",
}

CO2_MAP: dict[str, float] = {
    "battery": 0.4,
    "keyboard": 0.3,
    "microwave": 3.2,
    "mobile": 0.5,
    "mouse": 0.2,
    "pcb": 1.5,
    "player": 1.0,
    "printer": 1.2,
    "television": 3.5,
    "washingmachine": 5.0,
}


def normalize_label(label: str | None) -> str:
    """Normalize prediction class labels like 'Washing Machine' -> 'washingmachine'."""
    if not label:
        return ""
    return "".join(ch for ch in label.lower() if ch.isalnum())


def is_ewaste_label(label: str | None) -> bool:
    return normalize_label(label) in EWASTE_CLASSES


def co2_for_label(label: str | None) -> float:
    return CO2_MAP.get(normalize_label(label), 0.0)


def compute_co2_for_labels(labels: list[str]) -> float:
    return round(sum(co2_for_label(lbl) for lbl in labels), 2)


def build_rewards_summary(
    total_reports: int,
    completed_pickups: int,
    pending_reports: int,
    total_co2: float,
) -> RewardsSummaryResponse:
    rounded_co2 = round(total_co2, 2)
    badges = [
        RewardBadge(
            id=1,
            title="Bronze Badge",
            description="Submitted 3+ reports",
            icon="🥉",
            unlocked=total_reports >= 3,
        ),
        RewardBadge(
            id=2,
            title="Silver Saver",
            description=f"Saved {rounded_co2} kg CO₂ (5+ kg milestone)",
            icon="🥈",
            unlocked=rounded_co2 >= 5.0,
        ),
        RewardBadge(
            id=3,
            title="Eco Hero",
            description="10+ Pickups Completed",
            icon="🏆",
            unlocked=completed_pickups >= 10,
        ),
    ]
    return RewardsSummaryResponse(
        total_reports=total_reports,
        completed_pickups=completed_pickups,
        pending_reports=pending_reports,
        total_co2_saved_kg=rounded_co2,
        badges=badges,
    )
