import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db.base import Base
from app.models.branch import Branch
from app.services.finance_service import FinanceService

# Setup in-memory SQLite database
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


def test_derived_fields_calculations():
    # Standard healthy month
    gp, np, gm, nm = FinanceService.calculate_derived_fields(
        sales=100000.0,
        cost_of_sales=35000.0,
        operating_expenses=50000.0,
    )
    assert gp == 65000.0
    assert np == 15000.0
    assert gm == 65.0
    assert nm == 15.0

    # Negative profit month
    gp2, np2, gm2, nm2 = FinanceService.calculate_derived_fields(
        sales=100000.0,
        cost_of_sales=40000.0,
        operating_expenses=70000.0,
    )
    assert gp2 == 60000.0
    assert np2 == -10000.0
    assert gm2 == 60.0
    assert nm2 == -10.0

    # Zero sales (division by zero safeguard)
    gp0, np0, gm0, nm0 = FinanceService.calculate_derived_fields(
        sales=0.0,
        cost_of_sales=0.0,
        operating_expenses=5000.0,
    )
    assert gp0 == 0.0
    assert np0 == -5000.0
    assert gm0 == 0.0
    assert nm0 == 0.0


def test_upsert_monthly_record_and_synchronization(db):
    branch = Branch(
        address="Test Branch",
        monthly_sales=0.0,
        annual_sales=0.0,
        monthly_net_profit=0.0,
        annual_net_profit=0.0,
        is_active=True,
    )
    db.add(branch)
    db.commit()
    db.refresh(branch)

    # Insert month 1
    rec1 = FinanceService.update_current_period(
        db=db,
        branch=branch,
        sales=200000.0,
        cost_of_sales=70000.0,
        operating_expenses=100000.0,
        year=2026,
        month=8,
    )
    assert rec1.gross_profit == 130000.0
    assert rec1.net_profit == 30000.0
    assert rec1.net_margin == 15.0

    # Branch top-level sync
    assert branch.monthly_sales == 200000.0
    assert branch.monthly_net_profit == 30000.0
    assert branch.annual_sales == 200000.0

    # Insert month 2 (current)
    FinanceService.update_current_period(
        db=db,
        branch=branch,
        sales=300000.0,
        cost_of_sales=100000.0,
        operating_expenses=150000.0,
        year=2026,
        month=9,
    )
    assert branch.monthly_sales == 300000.0
    assert branch.monthly_net_profit == 50000.0
    # Annual should sum both months of 2026: 200k + 300k = 500k
    assert branch.annual_sales == 500000.0
    assert branch.annual_net_profit == 80000.0


def test_history_analytics_summary(db):
    branch = Branch(address="Analytics Branch", is_active=True)
    db.add(branch)
    db.commit()
    db.refresh(branch)

    # Populate 3 months
    FinanceService.upsert_monthly_record(db, branch.id, 2026, 1, 100000.0, 40000.0, 50000.0)  # np = 10000
    FinanceService.upsert_monthly_record(db, branch.id, 2026, 2, 200000.0, 70000.0, 90000.0)  # np = 40000 (best)
    FinanceService.upsert_monthly_record(db, branch.id, 2026, 3, 50000.0, 20000.0, 40000.0)   # np = -10000 (worst)

    history_resp = FinanceService.get_branch_history(db, branch.id, months=12)
    assert len(history_resp.history) == 3
    assert history_resp.summary.best_sales_month.value == 200000.0
    assert history_resp.summary.worst_sales_month.value == 50000.0
    assert history_resp.summary.best_profit_month.value == 40000.0
    assert history_resp.summary.worst_profit_month.value == -10000.0
    assert history_resp.summary.average_sales == round((100000 + 200000 + 50000) / 3, 2)


def test_comparative_analytics(db):
    b1 = Branch(address="Alpha Branch", is_active=True)
    b2 = Branch(address="Beta Branch", is_active=True)
    db.add_all([b1, b2])
    db.commit()

    FinanceService.upsert_monthly_record(db, b1.id, 2026, 1, 100000.0, 40000.0, 50000.0)
    FinanceService.upsert_monthly_record(db, b2.id, 2026, 1, 200000.0, 80000.0, 90000.0)

    comp = FinanceService.get_comparative_analytics(db, [b1.id, b2.id], months=12)
    assert len(comp.branch_totals) == 2
    # Beta has higher sales -> ranking position 0
    assert comp.ranking[0].address == "Beta Branch"
    assert comp.ranking[1].address == "Alpha Branch"
    assert len(comp.sales_time_series) == 1
    assert comp.sales_time_series[0]["Beta Branch"] == 200000.0
    assert comp.sales_time_series[0]["Alpha Branch"] == 100000.0
