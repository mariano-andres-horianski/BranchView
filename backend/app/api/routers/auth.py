from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, verify_csrf_origin
from app.core.config import settings
from app.core.security import verify_password, create_access_token
from app.models.user import User
from app.models.branch import Branch
from app.schemas.auth import LoginRequest, LogoutResponse, TokenResponse, UserResponse
from app.services.auth_service import AuthService, RefreshTokenError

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


def _build_token_response(user: User, db: Session) -> TokenResponse:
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


def _unauthorized_with_cleared_cookie(detail: str) -> JSONResponse:
    err_resp = JSONResponse(
        status_code=status.HTTP_401_UNAUTHORIZED,
        content={"detail": detail},
        headers={"WWW-Authenticate": "Bearer"},
    )
    AuthService.clear_refresh_cookie(err_resp)
    return err_resp


@router.post("/login", response_model=TokenResponse)
def login(login_data: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == login_data.username).first()
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    raw_refresh, _ = AuthService.issue_refresh_token(db, user.id)
    AuthService.set_refresh_cookie(response, raw_refresh)
    return _build_token_response(user, db)


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    _: None = Depends(verify_csrf_origin),
):
    raw_refresh = request.cookies.get(settings.REFRESH_COOKIE_NAME)
    if not raw_refresh:
        return _unauthorized_with_cleared_cookie("Missing refresh token")

    try:
        user, new_raw_refresh = AuthService.rotate_refresh_token(db, raw_refresh)
    except RefreshTokenError as exc:
        return _unauthorized_with_cleared_cookie(str(exc))

    AuthService.set_refresh_cookie(response, new_raw_refresh)
    return _build_token_response(user, db)


@router.post("/logout", response_model=LogoutResponse)
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    _: None = Depends(verify_csrf_origin),
):
    raw_refresh = request.cookies.get(settings.REFRESH_COOKIE_NAME)
    AuthService.revoke_refresh_token(db, raw_refresh, revoke_family=True)
    AuthService.clear_refresh_cookie(response)
    return LogoutResponse(message="Logged out successfully")


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return build_user_response(current_user, db)
