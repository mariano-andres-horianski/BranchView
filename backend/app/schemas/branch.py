from typing import Optional, List
from pydantic import BaseModel, Field
from app.schemas.stock import StockResponse
from app.schemas.employee import EmployeeResponse
from app.schemas.alert import AlertResponse


class BranchBase(BaseModel):
    address: str = Field(..., min_length=1, max_length=255)
    manager_id: Optional[int] = None
    monthly_sales: float = Field(0.0, ge=0)
    annual_sales: float = Field(0.0, ge=0)
    monthly_net_profit: float = 0.0
    annual_net_profit: float = 0.0


class BranchCreate(BranchBase):
    pass


class BranchUpdate(BaseModel):
    address: Optional[str] = None
    manager_id: Optional[int] = None


class BranchResponse(BaseModel):
    id: int
    address: str
    manager_id: Optional[int] = None
    manager_name: Optional[str] = None
    monthly_sales: float
    annual_sales: float
    monthly_net_profit: float
    annual_net_profit: float
    monthly_net_margin: float
    is_active: bool
    active_alerts_count: int = 0
    has_red_alert: bool = False
    has_orange_alert: bool = False
    has_yellow_alert: bool = False

    class Config:
        from_attributes = True


class BranchDetailResponse(BranchResponse):
    employees: List[EmployeeResponse] = []
    stock: List[StockResponse] = []
    alerts: List[AlertResponse] = []

    class Config:
        from_attributes = True
