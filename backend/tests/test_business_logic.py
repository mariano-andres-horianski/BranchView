import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db.base import Base
from app.models.user import User
from app.models.branch import Branch
from app.models.stock import Stock
from app.models.employee import Employee
from app.models.alert import Alert
from app.services.alert_service import AlertService
from app.main import app

# Setup in-memory SQLite database for testing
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


def test_app_root_and_openapi():
    client = TestClient(app)
    res = client.get("/")
    assert res.status_code == 200
    assert res.json() == {"message": "BranchView API is running"}

    openapi = client.get("/openapi.json")
    assert openapi.status_code == 200
    assert "BranchView" in openapi.json()["info"]["title"]


def test_stock_alerts_lifecycle(db):
    # Setup branch
    branch = Branch(
        address="Test Branch",
        monthly_sales=100000,
        annual_sales=1200000,
        monthly_net_profit=15000,
        annual_net_profit=180000,
    )
    db.add(branch)
    db.commit()
    db.refresh(branch)

    # 1. Product starts with normal stock (10 >= 10)
    item = Stock(product_name="Test Coffee", quantity=10, safety_stock=10, branch_id=branch.id)
    db.add(item)
    db.commit()
    db.refresh(item)

    alert = AlertService.evaluate_stock_alerts(db, branch.id, item)
    assert alert is None
    assert db.query(Alert).filter(Alert.status == "active").count() == 0

    # 2. Stock drops to low (4 < 10) -> Yellow
    item.quantity = 4
    db.commit()
    alert_yellow = AlertService.evaluate_stock_alerts(db, branch.id, item)
    assert alert_yellow is not None
    assert alert_yellow.severity == "yellow"
    assert alert_yellow.status == "active"
    assert "Low stock" in alert_yellow.message

    # 3. Stock drops to 0 -> Escalates to Red (no duplicates)
    item.quantity = 0
    db.commit()
    alert_red = AlertService.evaluate_stock_alerts(db, branch.id, item)
    assert alert_red.id == alert_yellow.id
    assert alert_red.severity == "red"
    assert alert_red.status == "active"
    assert "Out of stock" in alert_red.message
    assert db.query(Alert).filter(Alert.status == "active").count() == 1

    # 4. Stock replenished to 15 (>= 10) -> Auto resolved
    item.quantity = 15
    db.commit()
    alert_none = AlertService.evaluate_stock_alerts(db, branch.id, item)
    assert alert_none is None
    assert db.query(Alert).filter(Alert.status == "active").count() == 0
    assert db.query(Alert).filter(Alert.status == "resolved").count() == 1


def test_financial_alerts_lifecycle(db):
    branch = Branch(
        address="Fin Branch",
        monthly_sales=100000,
        annual_sales=1200000,
        monthly_net_profit=15000,
        annual_net_profit=180000,
    )
    db.add(branch)
    db.commit()
    db.refresh(branch)

    # Normal margin: 15,000 / 100,000 = 15% >= 10%
    alert = AlertService.evaluate_financial_alerts(db, branch)
    assert alert is None
    assert db.query(Alert).filter(Alert.status == "active").count() == 0

    # Profit drops to 5,000 (margin 5% < 10%) -> Orange
    branch.monthly_net_profit = 5000
    db.commit()
    alert_orange = AlertService.evaluate_financial_alerts(db, branch)
    assert alert_orange is not None
    assert alert_orange.severity == "orange"
    assert alert_orange.status == "active"

    # Profit drops to -1,000 (negative profit) -> Red
    branch.monthly_net_profit = -1000
    db.commit()
    alert_red = AlertService.evaluate_financial_alerts(db, branch)
    assert alert_red.id == alert_orange.id
    assert alert_red.severity == "red"
    assert alert_red.status == "active"
    assert db.query(Alert).filter(Alert.status == "active").count() == 1

    # Profit recovers to 20,000 (20%) -> Auto resolved
    branch.monthly_net_profit = 20000
    db.commit()
    alert_resolved = AlertService.evaluate_financial_alerts(db, branch)
    assert alert_resolved is None
    assert db.query(Alert).filter(Alert.status == "active").count() == 0
    assert db.query(Alert).filter(Alert.status == "resolved").count() == 1


def test_manual_alert_and_resolution(db):
    user_manager = User(username="mgr", name="Manager", role="manager", password_hash="fake")
    user_supervisor = User(username="sup", name="Supervisor", role="supervisor", password_hash="fake")
    user_other_mgr = User(username="other", name="Other", role="manager", password_hash="fake")
    db.add_all([user_manager, user_supervisor, user_other_mgr])
    db.commit()

    branch = Branch(
        address="Branch 1",
        manager_id=user_manager.id,
        monthly_sales=100,
        annual_sales=1200,
        monthly_net_profit=20,
        annual_net_profit=240,
    )
    db.add(branch)
    db.commit()

    # Create manual alert
    manual_alert = AlertService.create_manual_alert(
        db,
        branch.id,
        user_manager.id,
        severity="yellow",
        message="Electrical issue",
        detail="Sparks at power outlet",
    )
    assert manual_alert.type == "manual"
    assert manual_alert.status == "active"
    assert manual_alert.user_id == user_manager.id

    # Other manager cannot resolve it
    with pytest.raises(PermissionError):
        AlertService.resolve_alert(db, manual_alert.id, user_other_mgr)

    # Supervisor can resolve it
    resolved = AlertService.resolve_alert(db, manual_alert.id, user_supervisor)
    assert resolved.status == "resolved"


def test_logical_deletions(db):
    branch = Branch(address="Delete Me", is_active=True)
    db.add(branch)
    db.commit()
    db.refresh(branch)

    emp = Employee(
        name="John",
        national_id="123",
        role="Barista",
        age=25,
        branch_id=branch.id,
        is_active=True,
    )
    db.add(emp)
    db.commit()
    db.refresh(emp)

    # Logical delete employee
    emp.is_active = False
    db.commit()
    assert db.query(Employee).filter(Employee.id == emp.id).first().is_active is False

    # Logical delete branch
    branch.is_active = False
    db.commit()
    assert db.query(Branch).filter(Branch.id == branch.id).first().is_active is False
