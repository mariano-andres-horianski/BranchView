from sqlalchemy import Column, Integer, Float, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.db.base import Base


class MonthlyFinance(Base):
    __tablename__ = "monthly_finances"

    id = Column(Integer, primary_key=True, index=True)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False, index=True)
    year = Column(Integer, nullable=False)
    month = Column(Integer, nullable=False)  # 1 to 12
    sales = Column(Float, default=0.0, nullable=False)
    cost_of_sales = Column(Float, default=0.0, nullable=False)
    operating_expenses = Column(Float, default=0.0, nullable=False)
    gross_profit = Column(Float, default=0.0, nullable=False)
    net_profit = Column(Float, default=0.0, nullable=False)
    gross_margin = Column(Float, default=0.0, nullable=False)
    net_margin = Column(Float, default=0.0, nullable=False)

    branch = relationship("Branch", back_populates="monthly_finances")

    __table_args__ = (
        UniqueConstraint("branch_id", "year", "month", name="uq_monthly_finances_branch_year_month"),
    )

    def __repr__(self):
        return f"<MonthlyFinance Branch={self.branch_id} {self.year}-{self.month:02d}: Sales={self.sales} Net={self.net_profit}>"
