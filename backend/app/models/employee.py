from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base


class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    national_id = Column(String(20), nullable=False)
    role = Column(String(100), nullable=False)
    salary = Column(Float, default=0.0, nullable=False)
    attendances = Column(Integer, default=0, nullable=False)
    absences = Column(Integer, default=0, nullable=False)
    seniority = Column(Integer, default=0, nullable=False)  # in years
    age = Column(Integer, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)  # logical delete
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False)

    branch = relationship("Branch", back_populates="employees")

    def __repr__(self):
        return f"<Employee {self.name} ({self.role}) - Active={self.is_active}>"
