from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class AlertBase(BaseModel):
    severity: str = Field(..., pattern="^(red|orange|yellow)$")
    message: str = Field(..., min_length=1, max_length=255)
    detail: str = Field(..., min_length=1)


class AlertCreateManual(AlertBase):
    pass


class BranchShort(BaseModel):
    id: int
    address: str

    class Config:
        from_attributes = True


class AlertResponse(AlertBase):
    id: int
    type: str  # 'stock', 'financial', 'manual'
    status: str  # 'active', 'resolved'
    user_id: Optional[int] = None
    user_name: Optional[str] = None
    created_at: datetime
    branches: List[BranchShort] = []

    class Config:
        from_attributes = True
