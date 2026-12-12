from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.core.security import verify_password, create_access_token
from app.models.user import User
from app.models.branch import Branch
from app.schemas.auth import LoginRequest, TokenResponse, UserResponse

router = APIRouter(prefix="/auth", tags=["auth"])


def build_user_response(user: User, db: Session) -> UserResponse:
    branch_id = None
    branch_address = None
    if user.role == "manager":
        branch = db.query(Branch).filter(Branch.manager_id == user.id, Branch.is_active == True).first()
        if branch:
            branch_id = branch.id
            branch_address = branch.address

    return UserResponse(
        id=user.id,
        username=user.username,
        name=user.name,
        role=user.role,
        branch_id=branch_id,
        branch_address=branch_address,
    )


@router.post("/login", response_model=TokenResponse)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == login_data.username).first()
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_resp = build_user_response(user, db)
    claims = {
        "user_id": user.id,
        "role": user.role,
        "branch_id": user_resp.branch_id,
    }
    access_token = create_access_token(subject=user.username, claims=claims)
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=user_resp,
    )


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return build_user_response(current_user, db)
