from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.deps import get_db, require_supervisor
from app.models.user import User
from app.models.branch import Branch
from app.schemas.user import UserSimpleResponse

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/managers", response_model=List[UserSimpleResponse])
def get_managers(
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    managers = db.query(User).filter(User.role == "manager").all()
    assigned_manager_ids = {
        b.manager_id
        for b in db.query(Branch.manager_id).filter(
            Branch.is_active == True,
            Branch.manager_id.isnot(None),
        ).all()
    }

    return [
        UserSimpleResponse(
            id=m.id,
            username=m.username,
            name=m.name,
            role=m.role,
            is_assigned=m.id in assigned_manager_ids,
        )
        for m in managers
    ]
