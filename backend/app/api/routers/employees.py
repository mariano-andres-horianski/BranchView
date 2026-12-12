from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, verify_branch_read_access, require_branch_manager_write
from app.models.user import User
from app.models.employee import Employee
from app.schemas.employee import EmployeeResponse, EmployeeCreate, EmployeeUpdate

router = APIRouter(tags=["employees"])


@router.get("/branches/{branch_id}/employees", response_model=List[EmployeeResponse])
def get_branch_employees(
    branch_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = verify_branch_read_access(branch_id, current_user, db)
    employees = db.query(Employee).filter(Employee.branch_id == branch.id, Employee.is_active == True).all()
    return employees


@router.post("/branches/{branch_id}/employees", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def create_branch_employee(
    branch_id: int,
    emp_in: EmployeeCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    branch = require_branch_manager_write(branch_id, current_user, db)
    new_emp = Employee(
        name=emp_in.name.strip(),
        national_id=emp_in.national_id.strip(),
        role=emp_in.role.strip(),
        salary=emp_in.salary,
        attendances=emp_in.attendances,
        absences=emp_in.absences,
        seniority=emp_in.seniority,
        age=emp_in.age,
        is_active=True,
        branch_id=branch.id,
    )
    db.add(new_emp)
    db.commit()
    db.refresh(new_emp)
    return new_emp


@router.get("/employees/{id}", response_model=EmployeeResponse)
def get_employee(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    emp = db.query(Employee).filter(Employee.id == id, Employee.is_active == True).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")

    verify_branch_read_access(emp.branch_id, current_user, db)
    return emp


@router.put("/employees/{id}", response_model=EmployeeResponse)
def update_employee(
    id: int,
    emp_in: EmployeeUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    emp = db.query(Employee).filter(Employee.id == id, Employee.is_active == True).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")

    require_branch_manager_write(emp.branch_id, current_user, db)

    emp.name = emp_in.name.strip()
    emp.national_id = emp_in.national_id.strip()
    emp.role = emp_in.role.strip()
    emp.salary = emp_in.salary
    emp.attendances = emp_in.attendances
    emp.absences = emp_in.absences
    emp.seniority = emp_in.seniority
    emp.age = emp_in.age

    db.add(emp)
    db.commit()
    db.refresh(emp)
    return emp


@router.delete("/employees/{id}", status_code=status.HTTP_200_OK)
def delete_employee(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    emp = db.query(Employee).filter(Employee.id == id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")

    if not emp.is_active:
        raise HTTPException(status_code=400, detail="Employee is already deactivated")

    require_branch_manager_write(emp.branch_id, current_user, db)

    # Logical delete
    emp.is_active = False
    db.add(emp)
    db.commit()

    return {"message": f"Employee {emp.name} (ID {emp.national_id}) soft-deleted successfully"}
