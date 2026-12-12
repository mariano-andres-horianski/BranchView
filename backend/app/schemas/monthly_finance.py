from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class MonthlyFinanceBase(BaseModel):
    year: int = Field(..., ge=2000, le=2100)
    month: int = Field(..., ge=1, le=12)
    sales: float = Field(..., ge=0)
    cost_of_sales: float = Field(..., ge=0)
    operating_expenses: float = Field(..., ge=0)


class MonthlyFinanceCreate(MonthlyFinanceBase):
    pass


class MonthlyFinanceUpdate(BaseModel):
    sales: float = Field(..., ge=0)
    cost_of_sales: float = Field(..., ge=0)
    operating_expenses: float = Field(..., ge=0)
    year: Optional[int] = None
    month: Optional[int] = None


class MonthlyFinanceResponse(BaseModel):
    id: int
    branch_id: int
    year: int
    month: int
    month_label: str
    sales: float
    cost_of_sales: float
    operating_expenses: float
    gross_profit: float
    net_profit: float
    gross_margin: float
    net_margin: float

    class Config:
        from_attributes = True


class FinanceSummaryMetric(BaseModel):
    month_label: str
    value: float


class FinanceSummaryResponse(BaseModel):
    best_sales_month: Optional[FinanceSummaryMetric] = None
    worst_sales_month: Optional[FinanceSummaryMetric] = None
    best_profit_month: Optional[FinanceSummaryMetric] = None
    worst_profit_month: Optional[FinanceSummaryMetric] = None
    average_sales: float = 0.0
    average_profit: float = 0.0
    sales_growth_pct: float = 0.0


class BranchFinanceHistoryResponse(BaseModel):
    history: List[MonthlyFinanceResponse]
    summary: FinanceSummaryResponse


# Comparative Analytics
class ComparativeBranchTotal(BaseModel):
    id: int
    address: str
    total_sales: float
    total_net_profit: float
    average_net_margin: float
    average_gross_margin: float


class ComparativeAnalyticsResponse(BaseModel):
    sales_time_series: List[Dict[str, Any]]
    profit_time_series: List[Dict[str, Any]]
    branch_totals: List[ComparativeBranchTotal]
    ranking: List[ComparativeBranchTotal]
