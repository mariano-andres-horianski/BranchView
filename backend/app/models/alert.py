from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    severity = Column(String(20), nullable=False)  # 'red', 'orange', 'yellow'
    message = Column(String(255), nullable=False)
    type = Column(String(20), nullable=False)      # 'stock', 'financial', 'manual'
    detail = Column(Text, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    status = Column(String(20), default="active", nullable=False)  # 'active', 'resolved'

    user = relationship("User", back_populates="created_alerts")
    branches = relationship("Branch", secondary="branch_alerts", back_populates="alerts")

    def __repr__(self):
        return f"<Alert {self.id}: {self.severity} - {self.type} - {self.status}>"
