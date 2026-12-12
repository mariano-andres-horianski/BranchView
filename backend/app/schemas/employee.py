from pydantic import BaseModel, Field


class EmployeeBase(BaseModel):
    name: str = Field(..., min_length=1)
    national_id: str = Field(..., min_length=1)
    role: str = Field(..., min_length=1)
    salary: float = Field(..., ge=0)
    attendances: int = Field(0, ge=0)
    absences: int = Field(0, ge=0)
    seniority: int = Field(0, ge=0)
    age: int = Field(..., ge=16, le=100)


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeUpdate(EmployeeBase):
    pass


class EmployeeResponse(EmployeeBase):
    id: int
    branch_id: int
    is_active: bool

    class Config:
        from_attributes = True
