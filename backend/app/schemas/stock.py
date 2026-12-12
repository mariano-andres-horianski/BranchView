from pydantic import BaseModel, Field


class StockBase(BaseModel):
    product_name: str = Field(..., min_length=1)
    quantity: int = Field(..., ge=0)
    safety_stock: int = Field(..., ge=0)


class StockCreate(StockBase):
    pass


class StockUpdateQuantity(BaseModel):
    quantity: int = Field(..., ge=0)


class StockResponse(StockBase):
    id: int
    branch_id: int
    status: str  # 'normal', 'low', 'out_of_stock'

    class Config:
        from_attributes = True
