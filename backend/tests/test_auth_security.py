from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from jose import jwt
from pydantic import ValidationError
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.deps import get_db
from app.core.config import Settings, settings
from app.core.security import get_password_hash, hash_token, utcnow_naive
from app.db.base import Base
from app.main import app
from app.models.refresh_token import RefreshToken
from app.models.user import User

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture
def db():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


def _create_user(db, username: str = "supervisor_test", password: str = "secret123", role: str = "supervisor") -> User:
    user = User(
        username=username,
        name="Test Supervisor",
        role=role,
        password_hash=get_password_hash(password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def _cookie_cleared(res) -> bool:
    headers = res.headers.get_list("set-cookie")
    return any(
        settings.REFRESH_COOKIE_NAME in h and "max-age=0" in h.lower()
        for h in headers
    )


def test_login_issues_short_lived_access_token_and_httponly_refresh_cookie(client, db):
    user = _create_user(db)

    res = client.post(
        "/api/auth/login",
        json={"username": user.username, "password": "secret123"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["token_type"] == "bearer"
    assert body["user"]["username"] == user.username

    # Access token has short TTL (~15 min) and explicit type="access"
    payload = jwt.decode(body["access_token"], settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    assert payload["sub"] == user.username
    assert payload["type"] == "access"
    ttl_seconds = payload["exp"] - int(datetime.now(timezone.utc).timestamp())
    assert 60 <= ttl_seconds <= (settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60 + 5)

    # Cookie is HttpOnly, scoped to /api/auth, and DB stores only SHA-256 hash
    set_cookie_headers = res.headers.get_list("set-cookie")
    refresh_headers = [h for h in set_cookie_headers if h.startswith(f"{settings.REFRESH_COOKIE_NAME}=")]
    assert len(refresh_headers) == 1
    cookie_header = refresh_headers[0].lower()
    assert "httponly" in cookie_header
    assert f"path={settings.REFRESH_COOKIE_PATH}" in cookie_header
    assert f"samesite={settings.COOKIE_SAMESITE}" in cookie_header

    raw_cookie = res.cookies.get(settings.REFRESH_COOKIE_NAME)
    assert raw_cookie
    db_row = db.query(RefreshToken).filter(RefreshToken.user_id == user.id).first()
    assert db_row is not None
    assert db_row.token_hash != raw_cookie
    assert db_row.token_hash == hash_token(raw_cookie)
    assert db_row.revoked_at is None


def test_get_me_accepts_access_token_and_rejects_wrong_type_or_expired(client, db):
    user = _create_user(db)

    login_res = client.post(
        "/api/auth/login",
        json={"username": user.username, "password": "secret123"},
    )
    access_token = login_res.json()["access_token"]

    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {access_token}"})
    assert me_res.status_code == 200
    assert me_res.json()["username"] == user.username

    wrong_type_token = jwt.encode(
        {
            "sub": user.username,
            "type": "refresh",
            "exp": datetime.now(timezone.utc) + timedelta(minutes=10),
        },
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )
    res_wrong_type = client.get("/api/auth/me", headers={"Authorization": f"Bearer {wrong_type_token}"})
    assert res_wrong_type.status_code == 401

    expired_token = jwt.encode(
        {
            "sub": user.username,
            "type": "access",
            "exp": datetime.now(timezone.utc) - timedelta(seconds=10),
        },
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )
    res_expired = client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired_token}"})
    assert res_expired.status_code == 401


def test_refresh_rotates_token_and_detects_replay_reuse(client, db):
    user = _create_user(db)

    login_res = client.post(
        "/api/auth/login",
        json={"username": user.username, "password": "secret123"},
    )
    token_1 = login_res.cookies.get(settings.REFRESH_COOKIE_NAME)
    assert token_1

    # Rotate token_1 -> token_2
    refresh_res = client.post("/api/auth/refresh", headers={"Origin": "http://localhost:3000"})
    assert refresh_res.status_code == 200
    refresh_body = refresh_res.json()
    assert refresh_body["access_token"]
    assert refresh_body["user"]["username"] == user.username

    token_2 = refresh_res.cookies.get(settings.REFRESH_COOKIE_NAME)
    assert token_2
    assert token_2 != token_1

    row_1 = db.query(RefreshToken).filter(RefreshToken.token_hash == hash_token(token_1)).first()
    row_2 = db.query(RefreshToken).filter(RefreshToken.token_hash == hash_token(token_2)).first()
    assert row_1 is not None and row_2 is not None
    assert row_1.revoked_at is not None
    assert row_1.replaced_by_hash == row_2.token_hash
    assert row_1.family_id == row_2.family_id
    assert row_2.revoked_at is None

    # Replay stolen/old token_1 -> 401, clears cookie, and revokes entire family (including token_2)
    client.cookies.clear()
    client.cookies.set(settings.REFRESH_COOKIE_NAME, token_1, path=settings.REFRESH_COOKIE_PATH)
    replay_res = client.post("/api/auth/refresh", headers={"Origin": "http://localhost:3000"})
    assert replay_res.status_code == 401
    assert "reuse" in replay_res.json()["detail"].lower()
    assert _cookie_cleared(replay_res)

    db.refresh(row_2)
    assert row_2.revoked_at is not None

    # Even the legitimate token_2 in that family must now be rejected
    client.cookies.clear()
    client.cookies.set(settings.REFRESH_COOKIE_NAME, token_2, path=settings.REFRESH_COOKIE_PATH)
    res_after_family_revoke = client.post("/api/auth/refresh", headers={"Origin": "http://localhost:3000"})
    assert res_after_family_revoke.status_code == 401
    assert _cookie_cleared(res_after_family_revoke)


def test_refresh_rejects_missing_unknown_and_expired_cookie(client, db):
    # Missing cookie
    res_missing = client.post("/api/auth/refresh")
    assert res_missing.status_code == 401
    assert _cookie_cleared(res_missing)

    # Unknown cookie
    client.cookies.set(settings.REFRESH_COOKIE_NAME, "nonexistent-token", path=settings.REFRESH_COOKIE_PATH)
    res_unknown = client.post("/api/auth/refresh")
    assert res_unknown.status_code == 401
    assert _cookie_cleared(res_unknown)

    # Expired cookie
    user = _create_user(db)
    expired_raw = "expired-raw-token"
    expired_row = RefreshToken(
        user_id=user.id,
        token_hash=hash_token(expired_raw),
        family_id="family-expired",
        expires_at=utcnow_naive() - timedelta(minutes=1),
        created_at=utcnow_naive() - timedelta(days=8),
    )
    db.add(expired_row)
    db.commit()

    client.cookies.clear()
    client.cookies.set(settings.REFRESH_COOKIE_NAME, expired_raw, path=settings.REFRESH_COOKIE_PATH)
    res_expired = client.post("/api/auth/refresh")
    assert res_expired.status_code == 401
    assert _cookie_cleared(res_expired)


def test_logout_revokes_token_family_and_clears_cookie(client, db):
    user = _create_user(db)

    login_res = client.post(
        "/api/auth/login",
        json={"username": user.username, "password": "secret123"},
    )
    raw_token = login_res.cookies.get(settings.REFRESH_COOKIE_NAME)
    assert raw_token

    logout_res = client.post("/api/auth/logout", headers={"Origin": "http://localhost:3000"})
    assert logout_res.status_code == 200
    assert logout_res.json()["message"] == "Logged out successfully"
    assert _cookie_cleared(logout_res)

    row = db.query(RefreshToken).filter(RefreshToken.token_hash == hash_token(raw_token)).first()
    assert row is not None
    assert row.revoked_at is not None

    # Subsequent refresh with old token must fail
    client.cookies.clear()
    client.cookies.set(settings.REFRESH_COOKIE_NAME, raw_token, path=settings.REFRESH_COOKIE_PATH)
    res_refresh = client.post("/api/auth/refresh")
    assert res_refresh.status_code == 401


def test_csrf_origin_validation_on_refresh_and_logout(client, db):
    user = _create_user(db)
    client.post(
        "/api/auth/login",
        json={"username": user.username, "password": "secret123"},
    )

    bad_refresh = client.post("/api/auth/refresh", headers={"Origin": "https://evil.example.com"})
    assert bad_refresh.status_code == 403

    bad_logout = client.post("/api/auth/logout", headers={"Origin": "https://evil.example.com"})
    assert bad_logout.status_code == 403

    bad_referer = client.post("/api/auth/refresh", headers={"Referer": "https://evil.example.com/attack"})
    assert bad_referer.status_code == 403

    good_refresh = client.post("/api/auth/refresh", headers={"Origin": "http://localhost:3000"})
    assert good_refresh.status_code == 200


def test_settings_validate_samesite_none_requires_secure():
    with pytest.raises(ValidationError):
        Settings(COOKIE_SAMESITE="none", COOKIE_SECURE=False)

    valid_settings = Settings(COOKIE_SAMESITE="None", COOKIE_SECURE=True)
    assert valid_settings.COOKIE_SAMESITE == "none"
    assert valid_settings.COOKIE_SECURE is True
