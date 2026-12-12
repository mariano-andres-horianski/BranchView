from datetime import datetime
from typing import List, Optional, Tuple, Dict, Any
from sqlalchemy.orm import Session
from app.models.branch import Branch
from app.models.monthly_finance import MonthlyFinance
from app.services.alert_service import AlertService
from app.schemas.monthly_finance import (
    MonthlyFinanceResponse,
    FinanceSummaryMetric,
    FinanceSummaryResponse,
    BranchFinanceHistoryResponse,
    ComparativeBranchTotal,
    ComparativeAnalyticsResponse,
)

ENGLISH_MONTHS = {
    1: "Jan", 2: "Feb", 3: "Mar", 4: "Apr", 5: "May", 6: "Jun",
    7: "Jul", 8: "Aug", 9: "Sep", 10: "Oct", 11: "Nov", 12: "Dec",
}


class FinanceService:
    @staticmethod
    def get_month_label(year: int, month: int) -> str:
        short_name = ENGLISH_MONTHS.get(month, str(month))
        return f"{short_name} {year}"

    @staticmethod
    def calculate_derived_fields(
        sales: float, cost_of_sales: float, operating_expenses: float
    ) -> Tuple[float, float, float, float]:
        """
        Calculates:
        gross_profit = sales - cost_of_sales
        net_profit = gross_profit - operating_expenses
        gross_margin = (gross_profit / sales) * 100 (if sales > 0 else 0.0)
        net_margin = (net_profit / sales) * 100 (if sales > 0 else 0.0)
        """
        s = round(float(sales), 2)
        c = round(float(cost_of_sales), 2)
        op = round(float(operating_expenses), 2)

        gross_profit = round(s - c, 2)
        net_profit = round(gross_profit - op, 2)

        if s > 0:
            gross_margin = round((gross_profit / s) * 100, 2)
            net_margin = round((net_profit / s) * 100, 2)
        else:
            gross_margin = 0.0
            net_margin = 0.0

        return gross_profit, net_profit, gross_margin, net_margin

    @staticmethod
    def upsert_monthly_record(
        db: Session,
        branch_id: int,
        year: int,
        month: int,
        sales: float,
        cost_of_sales: float,
        operating_expenses: float,
    ) -> MonthlyFinance:
        """
        Inserts or updates a monthly financial record with backend-computed derivations.
        """
        gross_profit, net_profit, gross_margin, net_margin = FinanceService.calculate_derived_fields(
            sales, cost_of_sales, operating_expenses
        )

        record = (
            db.query(MonthlyFinance)
            .filter(
                MonthlyFinance.branch_id == branch_id,
                MonthlyFinance.year == year,
                MonthlyFinance.month == month,
            )
            .first()
        )

        if record:
            record.sales = round(sales, 2)
            record.cost_of_sales = round(cost_of_sales, 2)
            record.operating_expenses = round(operating_expenses, 2)
            record.gross_profit = gross_profit
            record.net_profit = net_profit
            record.gross_margin = gross_margin
            record.net_margin = net_margin
        else:
            record = MonthlyFinance(
                branch_id=branch_id,
                year=year,
                month=month,
                sales=round(sales, 2),
                cost_of_sales=round(cost_of_sales, 2),
                operating_expenses=round(operating_expenses, 2),
                gross_profit=gross_profit,
                net_profit=net_profit,
                gross_margin=gross_margin,
                net_margin=net_margin,
            )
            db.add(record)

        db.commit()
        db.refresh(record)
        return record

    @staticmethod
    def update_current_period(
        db: Session,
        branch: Branch,
        sales: float,
        cost_of_sales: float,
        operating_expenses: float,
        year: Optional[int] = None,
        month: Optional[int] = None,
    ) -> MonthlyFinance:
        """
        Updates current period finances, keeps `branches` and `monthly_finances`
        strictly synchronized as a single source of truth, and evaluates financial alerts.
        """
        now = datetime.utcnow()
        target_year = year or now.year
        target_month = month or now.month

        # 1. Update or create monthly record
        record = FinanceService.upsert_monthly_record(
            db=db,
            branch_id=branch.id,
            year=target_year,
            month=target_month,
            sales=sales,
            cost_of_sales=cost_of_sales,
            operating_expenses=operating_expenses,
        )

        # 2. Synchronize current month in branches
        branch.monthly_sales = record.sales
        branch.monthly_net_profit = record.net_profit

        # 3. Recalculate annual figures from months of that year in monthly_finances
        year_records = (
            db.query(MonthlyFinance)
            .filter(
                MonthlyFinance.branch_id == branch.id,
                MonthlyFinance.year == target_year,
            )
            .all()
        )

        if year_records:
            branch.annual_sales = round(sum(r.sales for r in year_records), 2)
            branch.annual_net_profit = round(sum(r.net_profit for r in year_records), 2)

        db.add(branch)
        db.commit()
        db.refresh(branch)

        # 4. Trigger alert evaluation
        AlertService.evaluate_financial_alerts(db, branch)

        return record

    @staticmethod
    def get_branch_history(
        db: Session,
        branch_id: int,
        months: int = 12,
    ) -> BranchFinanceHistoryResponse:
        """
        Returns chronological monthly financial history for the given window of months,
        plus calculated analytics (best/worst month, averages, growth).
        """
        all_records: List[MonthlyFinance] = (
            db.query(MonthlyFinance)
            .filter(MonthlyFinance.branch_id == branch_id)
            .order_by(MonthlyFinance.year.asc(), MonthlyFinance.month.asc())
            .all()
        )

        if not all_records:
            return BranchFinanceHistoryResponse(
                history=[],
                summary=FinanceSummaryResponse(),
            )

        # Take the last N months
        selected_records = all_records[-months:] if len(all_records) > months else all_records

        history_items = [
            MonthlyFinanceResponse(
                id=r.id,
                branch_id=r.branch_id,
                year=r.year,
                month=r.month,
                month_label=FinanceService.get_month_label(r.year, r.month),
                sales=r.sales,
                cost_of_sales=r.cost_of_sales,
                operating_expenses=r.operating_expenses,
                gross_profit=r.gross_profit,
                net_profit=r.net_profit,
                gross_margin=r.gross_margin,
                net_margin=r.net_margin,
            )
            for r in selected_records
        ]

        # Calculate analytics
        best_sales = max(selected_records, key=lambda r: r.sales)
        worst_sales = min(selected_records, key=lambda r: r.sales)
        best_profit = max(selected_records, key=lambda r: r.net_profit)
        worst_profit = min(selected_records, key=lambda r: r.net_profit)

        total_sales = sum(r.sales for r in selected_records)
        total_profit = sum(r.net_profit for r in selected_records)
        avg_sales = round(total_sales / len(selected_records), 2)
        avg_profit = round(total_profit / len(selected_records), 2)

        # Growth calculation: compare last half with first half of selected window
        sales_growth_pct = 0.0
        if len(selected_records) >= 2:
            mid = len(selected_records) // 2
            first_half = selected_records[:mid]
            second_half = selected_records[mid:]
            sum_first = sum(r.sales for r in first_half)
            sum_second = sum(r.sales for r in second_half)
            if sum_first > 0:
                sales_growth_pct = round(((sum_second - sum_first) / sum_first) * 100, 2)

        summary = FinanceSummaryResponse(
            best_sales_month=FinanceSummaryMetric(
                month_label=FinanceService.get_month_label(best_sales.year, best_sales.month),
                value=best_sales.sales,
            ),
            worst_sales_month=FinanceSummaryMetric(
                month_label=FinanceService.get_month_label(worst_sales.year, worst_sales.month),
                value=worst_sales.sales,
            ),
            best_profit_month=FinanceSummaryMetric(
                month_label=FinanceService.get_month_label(best_profit.year, best_profit.month),
                value=best_profit.net_profit,
            ),
            worst_profit_month=FinanceSummaryMetric(
                month_label=FinanceService.get_month_label(worst_profit.year, worst_profit.month),
                value=worst_profit.net_profit,
            ),
            average_sales=avg_sales,
            average_profit=avg_profit,
            sales_growth_pct=sales_growth_pct,
        )

        return BranchFinanceHistoryResponse(
            history=history_items,
            summary=summary,
        )

    @staticmethod
    def get_comparative_analytics(
        db: Session,
        branch_ids: List[int],
        months: int = 12,
    ) -> ComparativeAnalyticsResponse:
        """
        Builds synchronized time-series and aggregate analytics across multiple branches
        for rendering comparative charts (lines, bars, rankings).
        """
        branches = db.query(Branch).filter(Branch.id.in_(branch_ids), Branch.is_active == True).all()

        branch_totals: List[ComparativeBranchTotal] = []
        branch_histories: Dict[int, List[MonthlyFinance]] = {}

        # Collect histories
        for b in branches:
            records = (
                db.query(MonthlyFinance)
                .filter(MonthlyFinance.branch_id == b.id)
                .order_by(MonthlyFinance.year.asc(), MonthlyFinance.month.asc())
                .all()
            )
            selected = records[-months:] if len(records) > months else records
            branch_histories[b.id] = selected

            total_s = sum(r.sales for r in selected)
            total_p = sum(r.net_profit for r in selected)
            count = len(selected)

            avg_net_margin = round(sum(r.net_margin for r in selected) / count, 2) if count > 0 else 0.0
            avg_gross_margin = round(sum(r.gross_margin for r in selected) / count, 2) if count > 0 else 0.0

            branch_totals.append(
                ComparativeBranchTotal(
                    id=b.id,
                    address=b.address,
                    total_sales=round(total_s, 2),
                    total_net_profit=round(total_p, 2),
                    average_net_margin=avg_net_margin,
                    average_gross_margin=avg_gross_margin,
                )
            )

        # Ranking (highest total sales first)
        ranking = sorted(branch_totals, key=lambda bt: bt.total_sales, reverse=True)

        # Build combined time series for line charts
        all_month_keys = set()
        for _, recs in branch_histories.items():
            for r in recs:
                all_month_keys.add((r.year, r.month))

        sorted_month_keys = sorted(list(all_month_keys))

        sales_time_series: List[Dict[str, Any]] = []
        profit_time_series: List[Dict[str, Any]] = []

        branch_name_map = {b.id: b.address for b in branches}

        for year, month in sorted_month_keys:
            label = FinanceService.get_month_label(year, month)
            point_sales = {"month_label": label, "year": year, "month": month}
            point_profit = {"month_label": label, "year": year, "month": month}

            for b in branches:
                name = branch_name_map[b.id]
                rec = next((r for r in branch_histories[b.id] if r.year == year and r.month == month), None)
                point_sales[name] = rec.sales if rec else 0.0
                point_profit[name] = rec.net_profit if rec else 0.0

            sales_time_series.append(point_sales)
            profit_time_series.append(point_profit)

        return ComparativeAnalyticsResponse(
            sales_time_series=sales_time_series,
            profit_time_series=profit_time_series,
            branch_totals=branch_totals,
            ranking=ranking,
        )
