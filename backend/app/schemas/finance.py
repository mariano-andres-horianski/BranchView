from typing import Optional
from pydantic import BaseModel, Field


class FinanceUpdate(BaseModel):
    monthly_sales: float = Field(..., ge=0)
    monthly_cost_of_sales: float = Field(0.0, ge=0)
    monthly_operating_expenses: float = Field(0.0, ge=0)
    annual_sales: Optional[float] = Field(None, ge=0)
    monthly_net_profit: Optional[float] = None
    annual_net_profit: Optional[float] = None


class FinanceResponse(BaseModel):
    monthly_sales: float
    annual_sales: float
    monthly_net_profit: float
    annual_net_profit: float
    monthly_net_margin: float
    monthly_cost_of_sales: float = 0.0
    monthly_operating_expenses: float = 0.0
    monthly_gross_profit: float = 0.0
    monthly_gross_margin: float = 0.0

    class Config:
        from_attributes = True
