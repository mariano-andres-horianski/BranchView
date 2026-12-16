from datetime import timedelta
from typing import Optional
import uuid
from fastapi import Response
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import generate_refresh_token, hash_token, utcnow_naive
from app.models.refresh_token import RefreshToken
from app.models.user import User


class RefreshTokenError(Exception):
    """Raised when a refresh token is missing, invalid, expired, or revoked."""


class RefreshTokenReuseError(RefreshTokenError):
    """Raised when an already-rotated refresh token is replayed."""


class AuthService:
    @staticmethod
    def issue_refresh_token(
        db: Session,
        user_id: int,
        family_id: Optional[str] = None,
    ) -> tuple[str, RefreshToken]:
        raw_token = generate_refresh_token()
        token_hash = hash_token(raw_token)
        now = utcnow_naive()
        record = RefreshToken(
            user_id=user_id,
            token_hash=token_hash,
            family_id=family_id or str(uuid.uuid4()),
            expires_at=now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
            created_at=now,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return raw_token, record

    @staticmethod
    def rotate_refresh_token(db: Session, raw_token: str) -> tuple[User, str]:
        token_hash = hash_token(raw_token)
        record = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
        if not record:
            raise RefreshTokenError("Invalid refresh token")

        now = utcnow_naive()

        # Replay of a previously rotated or revoked token revokes the entire session family
        if record.revoked_at is not None:
            db.query(RefreshToken).filter(
                RefreshToken.family_id == record.family_id,
                RefreshToken.revoked_at.is_(None),
            ).update({"revoked_at": now}, synchronize_session=False)
            db.commit()
            raise RefreshTokenReuseError("Refresh token reuse detected; session revoked")

        if record.expires_at <= now:
            record.revoked_at = now
            db.commit()
            raise RefreshTokenError("Refresh token expired")

        user = db.query(User).filter(User.id == record.user_id).first()
        if not user:
            raise RefreshTokenError("User not found")

        new_raw_token = generate_refresh_token()
        new_token_hash = hash_token(new_raw_token)

        record.revoked_at = now
        record.replaced_by_hash = new_token_hash

        next_record = RefreshToken(
            user_id=user.id,
            token_hash=new_token_hash,
            family_id=record.family_id,
            expires_at=now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
            created_at=now,
        )
        db.add(next_record)
        db.commit()

        return user, new_raw_token

    @staticmethod
    def revoke_refresh_token(
        db: Session,
        raw_token: Optional[str],
        revoke_family: bool = True,
    ) -> None:
        if not raw_token:
            return

        token_hash = hash_token(raw_token)
        record = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
        if not record:
            return

        now = utcnow_naive()
        if revoke_family:
            db.query(RefreshToken).filter(
                RefreshToken.family_id == record.family_id,
                RefreshToken.revoked_at.is_(None),
            ).update({"revoked_at": now}, synchronize_session=False)
        elif record.revoked_at is None:
            record.revoked_at = now

        db.commit()

    @staticmethod
    def set_refresh_cookie(response: Response, raw_token: str) -> None:
        response.set_cookie(
            key=settings.REFRESH_COOKIE_NAME,
            value=raw_token,
            max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
            path=settings.REFRESH_COOKIE_PATH,
            domain=settings.COOKIE_DOMAIN,
            secure=settings.COOKIE_SECURE,
            httponly=True,
            samesite=settings.COOKIE_SAMESITE,
        )

    @staticmethod
    def clear_refresh_cookie(response: Response) -> None:
        response.delete_cookie(
            key=settings.REFRESH_COOKIE_NAME,
            path=settings.REFRESH_COOKIE_PATH,
            domain=settings.COOKIE_DOMAIN,
            secure=settings.COOKIE_SECURE,
            httponly=True,
            samesite=settings.COOKIE_SAMESITE,
        )
