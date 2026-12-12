import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.security import get_password_hash, verify_password
from app.db.base import Base
from app.models.alert import Alert
from app.models.branch import Branch
from app.models.stock import Stock
from app.models.user import User
from seed import migrate_legacy_spanish_seed

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture
def db():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    yield session
    session.close()
    Base.metadata.drop_all(bind=engine)


def test_migrate_legacy_spanish_seed_is_complete_and_idempotent(db):
    legacy_mgr = User(
        username="gerente_centro",
        name="Carlos Centro",
        role="manager",
        password_hash=get_password_hash("gerente123"),
    )
    tour = User(
        username="tour",
        name="Supervisor Demo (Tour Guiado)",
        role="supervisor",
        password_hash=get_password_hash("tour123"),
    )
    db.add_all([legacy_mgr, tour])
    db.commit()

    branch = Branch(
        address="Av. Corrientes 1520, CABA",
        manager_id=legacy_mgr.id,
        monthly_sales=4500000.0,
        annual_sales=38500000.0,
        monthly_net_profit=675000.0,
        annual_net_profit=5775000.0,
        is_active=True,
    )
    db.add(branch)
    db.commit()

    stock = Stock(
        product_name="Café en Grano Tostado 1kg",
        quantity=60,
        safety_stock=20,
        branch_id=branch.id,
    )
    alert = Alert(
        severity="red",
        message="Rotura de cañería en barra de cocina",
        type="manual",
        detail="Detalle original",
        user_id=legacy_mgr.id,
        status="active",
    )
    db.add_all([stock, alert])
    db.commit()

    # First run migrates all 5 legacy records
    changes = migrate_legacy_spanish_seed(db)
    assert changes == 5

    db.refresh(legacy_mgr)
    db.refresh(tour)
    db.refresh(branch)
    db.refresh(stock)
    db.refresh(alert)

    assert legacy_mgr.username == "manager_downtown"
    assert legacy_mgr.name == "Charles Carter"
    assert verify_password("manager123", legacy_mgr.password_hash)
    assert tour.name == "Demo Supervisor (Tour)"
    assert branch.address == "1520 Market St, Downtown"
    assert stock.product_name == "Roasted Coffee Beans 1kg"
    assert alert.message == "Broken water pipe at kitchen bar"

    # Second run is a clean idempotent no-op
    assert migrate_legacy_spanish_seed(db) == 0


def test_migrate_legacy_spanish_seed_skips_when_target_username_exists(db):
    existing_en = User(
        username="manager_downtown",
        name="Already Migrated",
        role="manager",
        password_hash=get_password_hash("manager123"),
    )
    legacy_es = User(
        username="gerente_centro",
        name="Legacy Duplicate",
        role="manager",
        password_hash=get_password_hash("gerente123"),
    )
    db.add_all([existing_en, legacy_es])
    db.commit()

    assert migrate_legacy_spanish_seed(db) == 0
    assert db.query(User).filter(User.username == "manager_downtown").count() == 1
    assert db.query(User).filter(User.username == "gerente_centro").count() == 1
