from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

import app.models  # noqa: F401
from app.core.config import Settings, get_settings
from app.core.security import create_access_token, hash_password
from app.db.base import Base
from app.db.session import get_db
from app.main import create_app
from app.models.user import User


@pytest.fixture()
def test_settings(tmp_path: Path) -> Settings:
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir(parents=True, exist_ok=True)
    return Settings(
        database_url=f"sqlite:///{tmp_path / 'test.db'}",
        jwt_secret="test-jwt-secret-key-with-sufficient-length",
        roboflow_api_key="test-roboflow-key",
        opencage_api_key="",
        upload_dir=upload_dir,
    )


@pytest.fixture()
def db_session(test_settings: Settings) -> Generator[Session, None, None]:
    engine = create_engine(
        test_settings.database_url,
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture()
def client(db_session: Session, test_settings: Settings) -> Generator[TestClient, None, None]:
    app = create_app()

    def _override_get_db() -> Generator[Session, None, None]:
        yield db_session

    def _override_get_settings() -> Settings:
        return test_settings

    app.dependency_overrides[get_db] = _override_get_db
    app.dependency_overrides[get_settings] = _override_get_settings

    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def test_user(db_session: Session) -> User:
    user = User(
        username="eco_citizen",
        email="citizen@example.com",
        password=hash_password("secret123"),
        phone="+919876543210",
        location="Chennai",
        role="user",
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture()
def staff_user(db_session: Session) -> User:
    user = User(
        username="collector_admin",
        email="collector@example.com",
        password=hash_password("secret123"),
        role="collector",
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture()
def auth_headers(test_user: User, test_settings: Settings) -> dict[str, str]:
    token = create_access_token(test_user.id, role=test_user.role, settings=test_settings)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def staff_headers(staff_user: User, test_settings: Settings) -> dict[str, str]:
    token = create_access_token(staff_user.id, role=staff_user.role, settings=test_settings)
    return {"Authorization": f"Bearer {token}"}
