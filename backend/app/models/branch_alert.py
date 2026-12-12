from sqlalchemy import Column, Integer, ForeignKey
from app.db.base import Base


class BranchAlert(Base):
    __tablename__ = "branch_alerts"

    alert_id = Column(Integer, ForeignKey("alerts.id", ondelete="CASCADE"), primary_key=True)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), primary_key=True)
