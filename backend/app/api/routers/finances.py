from datetime import datetime
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, verify_branch_read_access, require_branch_manager_write
from app.models.user import User
from app.models.monthly_finance import MonthlyFinance
from app.schemas.finance import FinanceUpdate, FinanceResponse
from app.schemas.monthly_finance import (
    MonthlyFinanceUpdate,
    MonthlyFinanceResponse,
    BranchFinanceHistoryResponse,
)
from app.services.finance_service import FinanceService

router = APIRouter(tags=["finances"])


@router.get("/branches/{branch_id}/finances", response_model=FinanceResponse)
def get_branch_finances(
    branch_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = verify_branch_read_access(branch_id, current_user, db)

    # Check if there is a record for the current month/year
    now = datetime.utcnow()
    current_record = (
        db.query(MonthlyFinance)
        .filter(
            MonthlyFinance.branch_id == branch.id,
            MonthlyFinance.year == now.year,
            MonthlyFinance.month == now.month,
        )
        .first()
    )

    if current_record:
        cost_of_sales = current_record.cost_of_sales
        operating_expenses = current_record.operating_expenses
        gross_profit = current_record.gross_profit
        gross_margin = current_record.gross_margin
    else:
        cost_of_sales = 0.0
        operating_expenses = 0.0
        gross_profit = branch.monthly_sales
        gross_margin = 100.0 if branch.monthly_sales > 0 else 0.0

    return FinanceResponse(
        monthly_sales=branch.monthly_sales,
        annual_sales=branch.annual_sales,
        monthly_net_profit=branch.monthly_net_profit,
        annual_net_profit=branch.annual_net_profit,
        monthly_net_margin=branch.monthly_net_margin,
        monthly_cost_of_sales=cost_of_sales,
        monthly_operating_expenses=operating_expenses,
        monthly_gross_profit=gross_profit,
        monthly_gross_margin=gross_margin,
    )


@router.get("/branches/{branch_id}/finances/history", response_model=BranchFinanceHistoryResponse)
def get_branch_finance_history(
    branch_id: int,
    months: int = Query(12, ge=1, le=48),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = verify_branch_read_access(branch_id, current_user, db)
    return FinanceService.get_branch_history(db=db, branch_id=branch.id, months=months)


@router.put("/branches/{branch_id}/finances/current", response_model=MonthlyFinanceResponse)
def update_current_monthly_finance(
    branch_id: int,
    update_in: MonthlyFinanceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = require_branch_manager_write(branch_id, current_user, db)

    record = FinanceService.update_current_period(
        db=db,
        branch=branch,
        sales=update_in.sales,
        cost_of_sales=update_in.cost_of_sales,
        operating_expenses=update_in.operating_expenses,
        year=update_in.year,
        month=update_in.month,
    )

    return MonthlyFinanceResponse(
        id=record.id,
        branch_id=record.branch_id,
        year=record.year,
        month=record.month,
        month_label=FinanceService.get_month_label(record.year, record.month),
        sales=record.sales,
        cost_of_sales=record.cost_of_sales,
        operating_expenses=record.operating_expenses,
        gross_profit=record.gross_profit,
        net_profit=record.net_profit,
        gross_margin=record.gross_margin,
        net_margin=record.net_margin,
    )


@router.put("/branches/{branch_id}/finances", response_model=FinanceResponse)
def update_branch_finances(
    branch_id: int,
    finance_update: FinanceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = require_branch_manager_write(branch_id, current_user, db)

    cost = finance_update.monthly_cost_of_sales or 0.0
    expenses = finance_update.monthly_operating_expenses or 0.0

    # Update current period via FinanceService
    record = FinanceService.update_current_period(
        db=db,
        branch=branch,
        sales=finance_update.monthly_sales,
        cost_of_sales=cost,
        operating_expenses=expenses,
    )

    return FinanceResponse(
        monthly_sales=branch.monthly_sales,
        annual_sales=branch.annual_sales,
        monthly_net_profit=branch.monthly_net_profit,
        annual_net_profit=branch.annual_net_profit,
        monthly_net_margin=branch.monthly_net_margin,
        monthly_cost_of_sales=record.cost_of_sales,
        monthly_operating_expenses=record.operating_expenses,
        monthly_gross_profit=record.gross_profit,
        monthly_gross_margin=record.gross_margin,
    )
