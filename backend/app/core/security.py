from datetime import datetime, timedelta, timezone
import hashlib
import secrets
from typing import Any, Optional, Union
from jose import jwt
import bcrypt
from app.core.config import settings


def utcnow_naive() -> datetime:
    """Return current UTC time as a naive datetime compatible with SQL DateTime columns."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            hashed_password.encode("utf-8")
        )
    except Exception:
        return False


def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def create_access_token(
    subject: Union[str, Any],
    expires_delta: Optional[timedelta] = None,
    claims: Optional[dict] = None,
) -> str:
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode: dict[str, Any] = {}
    if claims:
        to_encode.update(claims)
    to_encode.update({"exp": expire, "sub": str(subject), "type": "access"})

    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def generate_refresh_token() -> str:
    """Generate a cryptographically random opaque refresh token."""
    return secrets.token_urlsafe(48)


def hash_token(raw_token: str) -> str:
    """Return a SHA-256 hex digest for storing opaque tokens safely in the database."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
