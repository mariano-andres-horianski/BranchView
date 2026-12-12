from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, verify_branch_read_access, require_branch_manager_write
from app.models.user import User
from app.models.stock import Stock
from app.schemas.stock import StockResponse, StockCreate, StockUpdateQuantity
from app.services.alert_service import AlertService

router = APIRouter(tags=["stock"])


@router.get("/branches/{branch_id}/stock", response_model=List[StockResponse])
def get_branch_stock(
    branch_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = verify_branch_read_access(branch_id, current_user, db)
    stock_items = db.query(Stock).filter(Stock.branch_id == branch.id).all()
    return [
        StockResponse(
            id=s.id,
            branch_id=s.branch_id,
            product_name=s.product_name,
            quantity=s.quantity,
            safety_stock=s.safety_stock,
            status=s.status,
        )
        for s in stock_items
    ]


@router.post("/branches/{branch_id}/stock", response_model=StockResponse, status_code=status.HTTP_201_CREATED)
def add_branch_stock(
    branch_id: int,
    stock_in: StockCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = require_branch_manager_write(branch_id, current_user, db)
    new_item = Stock(
        product_name=stock_in.product_name.strip(),
        quantity=stock_in.quantity,
        safety_stock=stock_in.safety_stock,
        branch_id=branch.id,
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    # Evaluate initial alert condition
    AlertService.evaluate_stock_alerts(db, branch.id, new_item)

    return StockResponse(
        id=new_item.id,
        branch_id=new_item.branch_id,
        product_name=new_item.product_name,
        quantity=new_item.quantity,
        safety_stock=new_item.safety_stock,
        status=new_item.status,
    )


@router.put("/branches/{branch_id}/stock/{stock_id}", response_model=StockResponse)
def update_stock_quantity(
    branch_id: int,
    stock_id: int,
    stock_update: StockUpdateQuantity,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = require_branch_manager_write(branch_id, current_user, db)
    stock_item = db.query(Stock).filter(Stock.id == stock_id, Stock.branch_id == branch.id).first()
    if not stock_item:
        raise HTTPException(status_code=404, detail="Stock item not found")

    # Update quantity
    stock_item.quantity = stock_update.quantity
    db.add(stock_item)
    db.commit()
    db.refresh(stock_item)

    # Automatically recalculate condition and manage alerts
    AlertService.evaluate_stock_alerts(db, branch.id, stock_item)

    return StockResponse(
        id=stock_item.id,
        branch_id=stock_item.branch_id,
        product_name=stock_item.product_name,
        quantity=stock_item.quantity,
        safety_stock=stock_item.safety_stock,
        status=stock_item.status,
    )
