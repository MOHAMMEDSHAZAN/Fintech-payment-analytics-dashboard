from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.risk_service import RiskService
from app.schemas.analytics import RiskSummaryResponse

router = APIRouter(prefix="/api/risk", tags=["Risk & Anomalies"])

@router.get("/suspicious-transactions")
def get_suspicious_transactions(
    limit: int = Query(100, ge=10, le=500),
    only_suspicious: bool = Query(True),
    db: Session = Depends(get_db)
):
    """Retrieve rule-flagged suspicious transaction records with rule details."""
    return RiskService.detect_anomalies(db, limit=limit, only_suspicious=only_suspicious)

@router.get("/summary", response_model=RiskSummaryResponse)
def get_risk_summary(db: Session = Depends(get_db)):
    """Retrieve aggregation of risk indicators across rules and high-risk entities."""
    return RiskService.get_risk_summary(db)
