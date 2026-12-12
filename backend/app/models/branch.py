from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.db.base import Base


class Branch(Base):
    __tablename__ = "branches"

    id = Column(Integer, primary_key=True, index=True)
    address = Column(String(255), nullable=False)
    manager_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    monthly_sales = Column(Float, default=0.0, nullable=False)
    annual_sales = Column(Float, default=0.0, nullable=False)
    monthly_net_profit = Column(Float, default=0.0, nullable=False)
    annual_net_profit = Column(Float, default=0.0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    __table_args__ = (
        Index(
            "uq_branches_active_manager",
            "manager_id",
            unique=True,
            postgresql_where=(is_active == True),
        ),
    )

    manager = relationship("User", back_populates="branch")
    employees = relationship("Employee", back_populates="branch", cascade="all, delete-orphan")
    stock_items = relationship("Stock", back_populates="branch", cascade="all, delete-orphan")
    alerts = relationship("Alert", secondary="branch_alerts", back_populates="branches")
    monthly_finances = relationship("MonthlyFinance", back_populates="branch", cascade="all, delete-orphan")

    @property
    def monthly_net_margin(self) -> float:
        if self.monthly_sales > 0:
            return round((self.monthly_net_profit / self.monthly_sales) * 100, 2)
        return 0.0

    def __repr__(self):
        return f"<Branch {self.id}: {self.address} (is_active={self.is_active})>"
