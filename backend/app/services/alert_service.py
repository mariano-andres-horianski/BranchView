from datetime import datetime
from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.alert import Alert
from app.models.branch_alert import BranchAlert
from app.models.branch import Branch
from app.models.stock import Stock
from app.models.user import User


class AlertService:
    @staticmethod
    def evaluate_stock_alerts(db: Session, branch_id: int, stock_item: Stock) -> Optional[Alert]:
        """
        Evaluates stock condition for a single product and updates/creates/resolves
        automatic stock alerts without generating duplicates.
        """
        # Find active stock alerts for this branch and this product
        active_stock_alerts: List[Alert] = (
            db.query(Alert)
            .join(BranchAlert, Alert.id == BranchAlert.alert_id)
            .filter(
                BranchAlert.branch_id == branch_id,
                Alert.type == "stock",
                Alert.status == "active",
                Alert.message.ilike(f"%{stock_item.product_name}%"),
            )
            .all()
        )

        existing_alert = active_stock_alerts[0] if active_stock_alerts else None

        # Case 1: Normal stock (quantity >= safety_stock)
        if stock_item.quantity >= stock_item.safety_stock:
            if existing_alert:
                existing_alert.status = "resolved"
                db.add(existing_alert)
                # Also resolve any duplicate active alerts if they existed
                for extra in active_stock_alerts[1:]:
                    extra.status = "resolved"
                    db.add(extra)
                db.commit()
            return None

        # Case 2: Out of stock (quantity == 0) -> Red
        elif stock_item.quantity == 0:
            severity = "red"
            message = f"Out of stock: {stock_item.product_name}"
            detail = (
                f"Product {stock_item.product_name} is out of stock (0 units available). "
                f"Safety stock threshold is {stock_item.safety_stock} units."
            )
            if existing_alert:
                existing_alert.severity = severity
                existing_alert.message = message
                existing_alert.detail = detail
                db.add(existing_alert)
                db.commit()
                db.refresh(existing_alert)
                return existing_alert
            else:
                new_alert = Alert(
                    severity=severity,
                    message=message,
                    type="stock",
                    detail=detail,
                    user_id=None,
                    created_at=datetime.utcnow(),
                    status="active",
                )
                db.add(new_alert)
                db.flush()
                # Associate with branch
                rel = BranchAlert(alert_id=new_alert.id, branch_id=branch_id)
                db.add(rel)
                db.commit()
                db.refresh(new_alert)
                return new_alert

        # Case 3: Low stock (0 < quantity < safety_stock) -> Yellow
        else:
            severity = "yellow"
            message = f"Low stock: {stock_item.product_name}"
            detail = (
                f"Product {stock_item.product_name} has {stock_item.quantity} units available, "
                f"below the safety stock threshold of {stock_item.safety_stock} units."
            )
            if existing_alert:
                existing_alert.severity = severity
                existing_alert.message = message
                existing_alert.detail = detail
                db.add(existing_alert)
                db.commit()
                db.refresh(existing_alert)
                return existing_alert
            else:
                new_alert = Alert(
                    severity=severity,
                    message=message,
                    type="stock",
                    detail=detail,
                    user_id=None,
                    created_at=datetime.utcnow(),
                    status="active",
                )
                db.add(new_alert)
                db.flush()
                # Associate with branch
                rel = BranchAlert(alert_id=new_alert.id, branch_id=branch_id)
                db.add(rel)
                db.commit()
                db.refresh(new_alert)
                return new_alert

    @staticmethod
    def evaluate_financial_alerts(db: Session, branch: Branch) -> Optional[Alert]:
        """
        Evaluates monthly financial condition for a branch and updates/creates/resolves
        automatic financial alerts without generating duplicates.
        """
        # Find active financial alert for this branch
        active_fin_alerts: List[Alert] = (
            db.query(Alert)
            .join(BranchAlert, Alert.id == BranchAlert.alert_id)
            .filter(
                BranchAlert.branch_id == branch.id,
                Alert.type == "financial",
                Alert.status == "active",
            )
            .all()
        )

        existing_alert = active_fin_alerts[0] if active_fin_alerts else None

        sales = branch.monthly_sales
        profit = branch.monthly_net_profit

        is_red = False
        is_orange = False
        message = ""
        detail = ""

        if sales <= 0:
            if profit <= 0:
                is_red = True
                message = "Zero or negative monthly net profit"
                detail = (
                    f"Branch recorded $0.00 in sales and ${profit:,.2f} in net profit."
                )
        else:
            if profit <= 0:
                is_red = True
                message = "Zero or negative monthly net profit"
                detail = (
                    f"Branch recorded net profit of ${profit:,.2f} on monthly sales of ${sales:,.2f}."
                )
            else:
                margin = profit / sales
                if margin < 0.10:
                    is_orange = True
                    message = "Low monthly profitability"
                    detail = (
                        f"Monthly net margin is {margin * 100:.1f}%, below the 10% target "
                        f"(Sales: ${sales:,.2f}, Net Profit: ${profit:,.2f})."
                    )

        # If conditions are normal:
        if not is_red and not is_orange:
            if existing_alert:
                existing_alert.status = "resolved"
                db.add(existing_alert)
                for extra in active_fin_alerts[1:]:
                    extra.status = "resolved"
                    db.add(extra)
                db.commit()
            return None

        severity = "red" if is_red else "orange"

        if existing_alert:
            existing_alert.severity = severity
            existing_alert.message = message
            existing_alert.detail = detail
            db.add(existing_alert)
            db.commit()
            db.refresh(existing_alert)
            return existing_alert
        else:
            new_alert = Alert(
                severity=severity,
                message=message,
                type="financial",
                detail=detail,
                user_id=None,
                created_at=datetime.utcnow(),
                status="active",
            )
            db.add(new_alert)
            db.flush()
            rel = BranchAlert(alert_id=new_alert.id, branch_id=branch.id)
            db.add(rel)
            db.commit()
            db.refresh(new_alert)
            return new_alert

    @staticmethod
    def create_manual_alert(
        db: Session,
        branch_id: int,
        user_id: int,
        severity: str,
        message: str,
        detail: str,
    ) -> Alert:
        """
        Creates a manual alert reported by a manager, bound to their branch.
        """
        new_alert = Alert(
            severity=severity,
            message=message,
            type="manual",
            detail=detail,
            user_id=user_id,
            created_at=datetime.utcnow(),
            status="active",
        )
        db.add(new_alert)
        db.flush()

        rel = BranchAlert(alert_id=new_alert.id, branch_id=branch_id)
        db.add(rel)
        db.commit()
        db.refresh(new_alert)
        return new_alert

    @staticmethod
    def resolve_alert(db: Session, alert_id: int, user: User) -> Alert:
        """
        Resolves an alert.
        Supervisor can resolve any alert.
        Manager can only resolve if the alert belongs to their branch.
        """
        alert = db.query(Alert).filter(Alert.id == alert_id).first()
        if not alert:
            raise ValueError("Alert not found")

        if user.role != "supervisor":
            # Check if alert belongs to user's branch
            alert_branch_ids = [b.id for b in alert.branches]
            user_branch = db.query(Branch).filter(Branch.manager_id == user.id, Branch.is_active == True).first()
            if not user_branch or user_branch.id not in alert_branch_ids:
                raise PermissionError("You do not have permission to resolve alerts from another branch")

        alert.status = "resolved"
        db.add(alert)
        db.commit()
        db.refresh(alert)
        return alert
