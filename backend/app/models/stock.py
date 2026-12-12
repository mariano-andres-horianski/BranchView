from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base


class Stock(Base):
    __tablename__ = "stock"

    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String(150), nullable=False)
    quantity = Column(Integer, default=0, nullable=False)
    safety_stock = Column(Integer, default=0, nullable=False)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False)

    branch = relationship("Branch", back_populates="stock_items")

    @property
    def status(self) -> str:
        if self.quantity >= self.safety_stock:
            return "normal"
        elif self.quantity > 0:
            return "low"
        else:
            return "out_of_stock"

    def __repr__(self):
        return f"<Stock {self.product_name}: {self.quantity}/{self.safety_stock} ({self.status})>"
