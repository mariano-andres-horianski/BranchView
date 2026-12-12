from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, require_manager
from app.models.user import User
from app.models.branch import Branch
from app.models.alert import Alert
from app.models.branch_alert import BranchAlert
from app.schemas.alert import AlertResponse, AlertCreateManual, BranchShort
from app.services.alert_service import AlertService

router = APIRouter(prefix="/alerts", tags=["alerts"])


def build_alert_response(a: Alert) -> AlertResponse:
    return AlertResponse(
        id=a.id,
        severity=a.severity,
        message=a.message,
        type=a.type,
        detail=a.detail,
        status=a.status,
        user_id=a.user_id,
        user_name=a.user.name if a.user else ("System" if a.type != "manual" else "Unknown"),
        created_at=a.created_at,
        branches=[BranchShort(id=b.id, address=b.address) for b in a.branches],
    )


@router.get("", response_model=List[AlertResponse])
def get_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Alert)
        .join(BranchAlert, Alert.id == BranchAlert.alert_id)
        .join(Branch, Branch.id == BranchAlert.branch_id)
        .filter(Alert.status == "active", Branch.is_active == True)
    )

    if current_user.role == "manager":
        if not current_user.branch:
            return []
        query = query.filter(BranchAlert.branch_id == current_user.branch.id)

    raw_alerts = query.all()
    # Deduplicate alerts by ID if multiple branches were joined
    unique_alerts = list({a.id: a for a in raw_alerts}.values())

    # Required ordering: 1. red, 2. orange, 3. yellow, then created_at DESC
    severity_weights = {"red": 1, "orange": 2, "yellow": 3}
    sorted_alerts = sorted(
        unique_alerts,
        key=lambda a: (severity_weights.get(a.severity, 4), -a.created_at.timestamp()),
    )
    return [build_alert_response(a) for a in sorted_alerts]


@router.get("/{id}", response_model=AlertResponse)
def get_alert_detail(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alert = db.query(Alert).filter(Alert.id == id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    if current_user.role == "manager":
        branch_ids = [b.id for b in alert.branches]
        if not current_user.branch or current_user.branch.id not in branch_ids:
            raise HTTPException(status_code=403, detail="You do not have permission to view this alert")

    return build_alert_response(alert)


@router.post("", response_model=AlertResponse, status_code=status.HTTP_201_CREATED)
def create_manual_alert(
    alert_in: AlertCreateManual,
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db),
):
    if not current_user.branch:
        raise HTTPException(status_code=400, detail="Manager does not have an assigned branch")

    created = AlertService.create_manual_alert(
        db=db,
        branch_id=current_user.branch.id,
        user_id=current_user.id,
        severity=alert_in.severity,
        message=alert_in.message.strip(),
        detail=alert_in.detail.strip(),
    )
    return build_alert_response(created)


@router.patch("/{id}/resolve", response_model=AlertResponse)
def resolve_alert(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        resolved = AlertService.resolve_alert(db=db, alert_id=id, user=current_user)
        return build_alert_response(resolved)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
