from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, require_supervisor, verify_branch_read_access
from app.models.user import User
from app.models.branch import Branch
from app.models.alert import Alert
from app.models.branch_alert import BranchAlert
from app.schemas.branch import (
    BranchCreate,
    BranchUpdate,
    BranchResponse,
    BranchDetailResponse,
)
from app.schemas.employee import EmployeeResponse
from app.schemas.stock import StockResponse
from app.schemas.alert import AlertResponse, BranchShort
from app.schemas.monthly_finance import ComparativeAnalyticsResponse
from app.services.alert_service import AlertService
from app.services.finance_service import FinanceService

router = APIRouter(prefix="/branches", tags=["branches"])


def build_branch_response(branch: Branch, db: Session) -> BranchResponse:
    # Query active alerts for this branch
    active_alerts: List[Alert] = (
        db.query(Alert)
        .join(BranchAlert, Alert.id == BranchAlert.alert_id)
        .filter(BranchAlert.branch_id == branch.id, Alert.status == "active")
        .all()
    )

    has_red = any(a.severity == "red" for a in active_alerts)
    has_orange = any(a.severity == "orange" for a in active_alerts)
    has_yellow = any(a.severity == "yellow" for a in active_alerts)

    return BranchResponse(
        id=branch.id,
        address=branch.address,
        manager_id=branch.manager_id,
        manager_name=branch.manager.name if branch.manager else "Unassigned",
        monthly_sales=branch.monthly_sales,
        annual_sales=branch.annual_sales,
        monthly_net_profit=branch.monthly_net_profit,
        annual_net_profit=branch.annual_net_profit,
        monthly_net_margin=branch.monthly_net_margin,
        is_active=branch.is_active,
        active_alerts_count=len(active_alerts),
        has_red_alert=has_red,
        has_orange_alert=has_orange,
        has_yellow_alert=has_yellow,
    )


@router.get("", response_model=List[BranchResponse])
def get_branches(
    q: Optional[str] = None,
    filter_type: str = Query("operational", enum=["all", "operational", "with_alerts"]),
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    query = db.query(Branch)

    if filter_type == "operational":
        query = query.filter(Branch.is_active == True)
    elif filter_type == "all":
        # Per specification: inactive branches don't appear in normal lists, but supervisor can view 'all'
        pass
    elif filter_type == "with_alerts":
        query = (
            query.filter(Branch.is_active == True)
            .join(BranchAlert, Branch.id == BranchAlert.branch_id)
            .join(Alert, Alert.id == BranchAlert.alert_id)
            .filter(Alert.status == "active")
        )

    if q:
        search_pattern = f"%{q.strip()}%"
        query = query.outerjoin(User, Branch.manager_id == User.id).filter(
            (Branch.address.ilike(search_pattern)) | (User.name.ilike(search_pattern))
        )

    branches = query.distinct().all()
    return [build_branch_response(b, db) for b in branches]


@router.get("/compare")
def compare_branches(
    ids: str = Query(..., description="Comma separated branch IDs, e.g. 1,2,3"),
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    try:
        branch_ids = [int(i.strip()) for i in ids.split(",") if i.strip()]
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid ID format")

    if not branch_ids:
        raise HTTPException(status_code=400, detail="At least one branch ID must be specified")

    branches = db.query(Branch).filter(Branch.id.in_(branch_ids), Branch.is_active == True).all()
    if len(branches) != len(branch_ids):
        found_ids = {b.id for b in branches}
        missing = set(branch_ids) - found_ids
        raise HTTPException(status_code=404, detail=f"Branches not found or inactive: {missing}")

    result = []
    for b in branches:
        detail = get_branch_detail(b.id, current_user, db)
        result.append(detail)

    return result


@router.get("/compare/analytics", response_model=ComparativeAnalyticsResponse)
def compare_branches_analytics(
    ids: str = Query(..., description="Comma separated branch IDs, e.g. 1,2,3"),
    months: int = Query(12, ge=1, le=48),
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    try:
        branch_ids = [int(i.strip()) for i in ids.split(",") if i.strip()]
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid ID format")

    if not branch_ids:
        raise HTTPException(status_code=400, detail="At least one branch ID must be specified")

    return FinanceService.get_comparative_analytics(db=db, branch_ids=branch_ids, months=months)


@router.get("/{id}", response_model=BranchDetailResponse)
def get_branch_detail(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = verify_branch_read_access(id, current_user, db)
    base_info = build_branch_response(branch, db)

    # Only active employees
    active_employees = [e for e in branch.employees if e.is_active]
    emp_responses = [EmployeeResponse.model_validate(e) for e in active_employees]

    # Stock items
    stock_responses = [
        StockResponse(
            id=s.id,
            branch_id=s.branch_id,
            product_name=s.product_name,
            quantity=s.quantity,
            safety_stock=s.safety_stock,
            status=s.status,
        )
        for s in branch.stock_items
    ]

    # Active alerts
    active_alerts = (
        db.query(Alert)
        .join(BranchAlert, Alert.id == BranchAlert.alert_id)
        .filter(BranchAlert.branch_id == branch.id, Alert.status == "active")
        .all()
    )

    alert_responses = [
        AlertResponse(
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
        for a in active_alerts
    ]

    return BranchDetailResponse(
        **base_info.model_dump(),
        employees=emp_responses,
        stock=stock_responses,
        alerts=alert_responses,
    )


@router.post("", response_model=BranchResponse, status_code=status.HTTP_201_CREATED)
def create_branch(
    branch_in: BranchCreate,
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    if branch_in.manager_id is not None:
        manager = db.query(User).filter(User.id == branch_in.manager_id).first()
        if not manager:
            raise HTTPException(status_code=404, detail="The specified manager does not exist")
        if manager.role != "manager":
            raise HTTPException(
                status_code=400,
                detail="Cannot assign a supervisor user as a branch manager",
            )
        # Check if already assigned to an active branch
        existing = (
            db.query(Branch)
            .filter(Branch.manager_id == branch_in.manager_id, Branch.is_active == True)
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=400,
                detail=f"Manager {manager.name} is already assigned to active branch #{existing.id} ({existing.address})",
            )

    new_branch = Branch(
        address=branch_in.address.strip(),
        manager_id=branch_in.manager_id,
        monthly_sales=branch_in.monthly_sales,
        annual_sales=branch_in.annual_sales,
        monthly_net_profit=branch_in.monthly_net_profit,
        annual_net_profit=branch_in.annual_net_profit,
        is_active=True,
    )
    db.add(new_branch)
    db.commit()
    db.refresh(new_branch)

    # Initialize current month in monthly_finances
    now = datetime.utcnow()
    estimated_cost = round(new_branch.monthly_sales * 0.4, 2)
    estimated_expenses = round(
        max(0.0, new_branch.monthly_sales - estimated_cost - new_branch.monthly_net_profit), 2
    )
    FinanceService.upsert_monthly_record(
        db=db,
        branch_id=new_branch.id,
        year=now.year,
        month=now.month,
        sales=new_branch.monthly_sales,
        cost_of_sales=estimated_cost,
        operating_expenses=estimated_expenses,
    )

    # Trigger initial financial alert evaluation if financial values were set
    AlertService.evaluate_financial_alerts(db, new_branch)

    return build_branch_response(new_branch, db)


@router.delete("/{id}", status_code=status.HTTP_200_OK)
def delete_branch(
    id: int,
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    branch = db.query(Branch).filter(Branch.id == id).first()
    if not branch:
        raise HTTPException(status_code=404, detail="Branch not found")

    if not branch.is_active:
        raise HTTPException(status_code=400, detail="Branch is already deleted")

    # Logical deletion
    branch.is_active = False
    db.add(branch)
    db.commit()

    return {"message": f"Branch #{id} ({branch.address}) soft-deleted successfully"}
