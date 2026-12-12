import os
import sys
import argparse

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.session import SessionLocal, engine
from app.db.base import Base
from app.core.security import get_password_hash
from app.models.user import User
from app.models.branch import Branch
from app.models.stock import Stock
from app.models.employee import Employee
from app.models.monthly_finance import MonthlyFinance
from app.models.alert import Alert
from app.services.alert_service import AlertService
from app.services.finance_service import FinanceService

# 24 months sequence: Oct 2024 to Sep 2026
MONTHS_24 = [
    (2024, 10), (2024, 11), (2024, 12),
    (2025, 1), (2025, 2), (2025, 3), (2025, 4), (2025, 5), (2025, 6),
    (2025, 7), (2025, 8), (2025, 9), (2025, 10), (2025, 11), (2025, 12),
    (2026, 1), (2026, 2), (2026, 3), (2026, 4), (2026, 5), (2026, 6),
    (2026, 7), (2026, 8), (2026, 9),
]


def seed_financial_history_for_branches(db, branches):
    """
    Seeds 24 months of realistic financial history for each branch
    with distinct business trends and scenarios.
    """
    branch_downtown, branch_north, branch_south, branch_west, branch_inactive = branches

    # 1. Downtown: Constant strong growth (3.1M -> 4.5M), high margin (~15%)
    downtown_sales = [
        3100000, 3150000, 3400000,
        3200000, 3250000, 3350000, 3500000, 3600000, 3700000,
        3800000, 3900000, 3950000, 4050000, 4200000, 4450000,
        4100000, 4150000, 4250000, 4300000, 4350000, 4400000,
        4420000, 4480000, 4500000,
    ]

    for (year, month), s in zip(MONTHS_24, downtown_sales):
        cost = round(s * 0.35, 2)
        expenses = round(s * 0.50, 2)
        FinanceService.upsert_monthly_record(db, branch_downtown.id, year, month, s, cost, expenses)

    # 2. Northside: High volume but margin compression in recent months (< 10%)
    north_sales = [
        2600000, 2700000, 2900000,
        2750000, 2800000, 2850000, 2900000, 2950000, 3000000,
        3050000, 3100000, 3120000, 3150000, 3200000, 3350000,
        3100000, 3120000, 3150000, 3180000, 3200000, 3210000,
        3200000, 3220000, 3200000,
    ]

    for idx, ((year, month), s) in enumerate(zip(MONTHS_24, north_sales)):
        cost = round(s * 0.40, 2)
        # Operating expenses rose in the last 6 months (indices 18-23)
        if idx >= 18:
            expenses = round(s * 0.53, 2)  # Net margin = 7.0%
        else:
            expenses = round(s * 0.46, 2)  # Net margin = 14.0%
        FinanceService.upsert_monthly_record(db, branch_north.id, year, month, s, cost, expenses)

    # 3. Southbay: Seasonal summer peaks (Jan/Feb) + sudden repair crisis in Sep 2026 (Loss)
    south_sales = [
        2900000, 3100000, 3500000,
        3800000, 3750000, 3200000, 2950000, 2800000, 2750000,
        2800000, 2850000, 2900000, 3050000, 3250000, 3600000,
        3900000, 3850000, 3300000, 3000000, 2850000, 2800000,
        2820000, 2840000, 2800000,
    ]

    for idx, ((year, month), s) in enumerate(zip(MONTHS_24, south_sales)):
        cost = round(s * 0.38, 2)
        if idx == 23:  # Sep 2026: Emergency repair expenses
            expenses = round(s * 0.6628, 2)  # Results in -120,000 net profit
        elif idx in [3, 4, 15, 16]:  # Summer peaks
            expenses = round(s * 0.46, 2)
        else:
            expenses = round(s * 0.48, 2)
        FinanceService.upsert_monthly_record(db, branch_south.id, year, month, s, cost, expenses)

    # 4. Westside: Specialty boutique cafe, high ticket, strict cost discipline (margin ~16.67%)
    west_sales = [
        3900000, 4050000, 4350000,
        4100000, 4200000, 4300000, 4400000, 4500000, 4600000,
        4650000, 4700000, 4750000, 4800000, 4950000, 5200000,
        4850000, 4900000, 4950000, 5000000, 5050000, 5080000,
        5050000, 5080000, 5100000,
    ]

    for (year, month), s in zip(MONTHS_24, west_sales):
        cost = round(s * 0.33, 2)
        expenses = round(s * 0.5033, 2)  # Net margin ~16.67%
        FinanceService.upsert_monthly_record(db, branch_west.id, year, month, s, cost, expenses)

    # 5. Inactive Midtown: Operated Oct 2024 - May 2025, then closed
    for idx, (year, month) in enumerate(MONTHS_24):
        if idx < 8:  # 8 active months
            s = 1500000.0
            cost = 750000.0
            expenses = 650000.0
        else:
            s = 0.0
            cost = 0.0
            expenses = 0.0
        FinanceService.upsert_monthly_record(db, branch_inactive.id, year, month, s, cost, expenses)

    # Synchronize top-level fields for active branches from 2026 records
    for b in [branch_downtown, branch_north, branch_south, branch_west]:
        current_rec = (
            db.query(MonthlyFinance)
            .filter(
                MonthlyFinance.branch_id == b.id,
                MonthlyFinance.year == 2026,
                MonthlyFinance.month == 9,
            )
            .first()
        )

        year_recs = (
            db.query(MonthlyFinance)
            .filter(
                MonthlyFinance.branch_id == b.id,
                MonthlyFinance.year == 2026,
            )
            .all()
        )

        if current_rec:
            b.monthly_sales = current_rec.sales
            b.monthly_net_profit = current_rec.net_profit

        if year_recs:
            b.annual_sales = round(sum(r.sales for r in year_recs), 2)
            b.annual_net_profit = round(sum(r.net_profit for r in year_recs), 2)

        db.add(b)

    db.commit()


def ensure_tour_user(db):
    """Creates or ensures the existence of the 'tour' supervisor user."""
    tour_user = db.query(User).filter(User.username == "tour").first()
    if not tour_user:
        print("Creating demo supervisor user 'tour'...")
        tour_user = User(
            username="tour",
            name="Demo Supervisor (Tour)",
            role="supervisor",
            password_hash=get_password_hash("tour123"),
        )
        db.add(tour_user)
        db.commit()
        print("User 'tour' created successfully.")
    return tour_user


LEGACY_USER_MIGRATION = {
    "gerente_centro": ("manager_downtown", "Charles Carter", "manager123"),
    "gerente_norte": ("manager_north", "Laura Miller", "manager123"),
    "gerente_sur": ("manager_south", "Robert Foster", "manager123"),
    "gerente_oeste": ("manager_west", "Anna Brooks", "manager123"),
    "gerente_disponible": ("manager_available", "Martin Parker (Unassigned)", "manager123"),
}

LEGACY_BRANCH_ADDRESS_MIGRATION = {
    "Av. Corrientes 1520, CABA": "1520 Market St, Downtown",
    "Av. Constitución 2450, Mar del Plata": "2450 Oak Ave, Northside",
    "Calle Güemes 3120, Mar del Plata": "3120 Harbor Blvd, Southbay",
    "Av. Cabildo 1820, CABA": "1820 Sunset Blvd, Westside",
    "Av. San Martín 450, Mendoza (Cerrada)": "450 Pine St, Midtown (Closed)",
}

LEGACY_STOCK_MIGRATION = {
    "Café en Grano Tostado 1kg": "Roasted Coffee Beans 1kg",
    "Leche Entera 1L": "Whole Milk 1L",
    "Vasos Polipapel 12oz": "Paper Cups 12oz",
    "Medialunas Docena": "Butter Croissants (Dozen)",
    "Café Molido Colombia 500g": "Colombian Ground Coffee 500g",
    "Azúcar en Paquetes 1kg": "Sugar Packets 1kg",
    "Vasos Polipapel 8oz": "Paper Cups 8oz",
    "Servilletas Pack x500": "Napkins Pack x500",
    "Granos Colombia Excelso 1kg": "Colombian Excelso Beans 1kg",
    "Siropes Sabores Variados 750ml": "Assorted Flavored Syrups 750ml",
    "Café Blend Especial 1kg": "Special Blend Coffee 1kg",
    "Leche Vegetal Almendras 1L": "Almond Plant Milk 1L",
    "Vasos Térmicos 16oz": "Insulated Cups 16oz",
}

LEGACY_ALERT_MIGRATION = {
    "Rotura de cañería en barra de cocina": (
        "Broken water pipe at kitchen bar",
        "A severe water leak was detected due to a ruptured supply pipe under the central bar sink. The sector shut-off valve was closed and emergency plumbing has been dispatched.",
    ),
    "Mantenimiento preventivo molino de café": (
        "Preventive maintenance on coffee grinder",
        "The secondary specialty grinder emits an intermittent hum when grinding batches over 20g. Requires calibration and preventive burr replacement before the weekend.",
    ),
}


def migrate_legacy_spanish_seed(db) -> int:
    """
    Idempotently migrates legacy Spanish demo seed records (usernames, passwords,
    branch addresses, stock names, and manual alerts) to the English demo dataset
    on existing databases after Alembic migration 004.
    Returns the total number of updated rows.
    """
    changes = 0

    for old_username, (new_username, new_name, new_password) in LEGACY_USER_MIGRATION.items():
        legacy_user = db.query(User).filter(User.username == old_username).first()
        if legacy_user and not db.query(User).filter(User.username == new_username).first():
            legacy_user.username = new_username
            legacy_user.name = new_name
            legacy_user.password_hash = get_password_hash(new_password)
            changes += 1

    tour_user = db.query(User).filter(User.username == "tour").first()
    if tour_user and tour_user.name != "Demo Supervisor (Tour)":
        tour_user.name = "Demo Supervisor (Tour)"
        changes += 1

    for old_addr, new_addr in LEGACY_BRANCH_ADDRESS_MIGRATION.items():
        branch = db.query(Branch).filter(Branch.address == old_addr).first()
        if branch:
            branch.address = new_addr
            changes += 1

    for old_product, new_product in LEGACY_STOCK_MIGRATION.items():
        items = db.query(Stock).filter(Stock.product_name == old_product).all()
        for item in items:
            item.product_name = new_product
            changes += 1

    for old_msg, (new_msg, new_detail) in LEGACY_ALERT_MIGRATION.items():
        alerts = db.query(Alert).filter(Alert.message == old_msg).all()
        for alert in alerts:
            alert.message = new_msg
            alert.detail = new_detail
            changes += 1

    if changes:
        db.commit()
        print(f"Migrated {changes} legacy Spanish demo seed record(s) to English.")

    return changes


def seed(force_finance=False):
    print("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        ensure_tour_user(db)
        migrate_legacy_spanish_seed(db)
        users_count = db.query(User).count()
        if users_count > 1:
            if force_finance:
                print("Updating 24-month financial history...")
                branches = db.query(Branch).order_by(Branch.id.asc()).all()
                if len(branches) >= 5:
                    seed_financial_history_for_branches(db, branches[:5])
                    print("24-month financial history updated successfully!")
                return
            elif db.query(MonthlyFinance).count() > 0:
                print("Database already contains users and monthly finances. Skipping full seed.")
                return
            else:
                print("Users exist but monthly_finances is empty. Seeding financial history...")
                branches = db.query(Branch).order_by(Branch.id.asc()).all()
                if len(branches) >= 5:
                    seed_financial_history_for_branches(db, branches[:5])
                    print("24-month financial history seeded successfully!")
                return

        print("Seeding users...")
        supervisor = User(
            username="supervisor",
            name="Mariano Supervisor",
            role="supervisor",
            password_hash=get_password_hash("admin123"),
        )
        manager_downtown = User(
            username="manager_downtown",
            name="Charles Carter",
            role="manager",
            password_hash=get_password_hash("manager123"),
        )
        manager_north = User(
            username="manager_north",
            name="Laura Miller",
            role="manager",
            password_hash=get_password_hash("manager123"),
        )
        manager_south = User(
            username="manager_south",
            name="Robert Foster",
            role="manager",
            password_hash=get_password_hash("manager123"),
        )
        manager_west = User(
            username="manager_west",
            name="Anna Brooks",
            role="manager",
            password_hash=get_password_hash("manager123"),
        )
        manager_available = User(
            username="manager_available",
            name="Martin Parker (Unassigned)",
            role="manager",
            password_hash=get_password_hash("manager123"),
        )

        db.add_all([
            supervisor,
            manager_downtown,
            manager_north,
            manager_south,
            manager_west,
            manager_available,
        ])
        db.commit()

        print("Seeding branches...")
        # 1. Downtown Branch
        branch_downtown = Branch(
            address="1520 Market St, Downtown",
            manager_id=manager_downtown.id,
            monthly_sales=4500000.0,
            annual_sales=38500000.0,
            monthly_net_profit=675000.0,
            annual_net_profit=5775000.0,
            is_active=True,
        )

        # 2. Northside Branch
        branch_north = Branch(
            address="2450 Oak Ave, Northside",
            manager_id=manager_north.id,
            monthly_sales=3200000.0,
            annual_sales=28580000.0,
            monthly_net_profit=224000.0,
            annual_net_profit=2400000.0,
            is_active=True,
        )

        # 3. Southbay Branch
        branch_south = Branch(
            address="3120 Harbor Blvd, Southbay",
            manager_id=manager_south.id,
            monthly_sales=2800000.0,
            annual_sales=28260000.0,
            monthly_net_profit=-120000.0,
            annual_net_profit=3100000.0,
            is_active=True,
        )

        # 4. Westside Branch
        branch_west = Branch(
            address="1820 Sunset Blvd, Westside",
            manager_id=manager_west.id,
            monthly_sales=5100000.0,
            annual_sales=44930000.0,
            monthly_net_profit=850000.0,
            annual_net_profit=7490000.0,
            is_active=True,
        )

        # 5. Inactive Branch
        branch_inactive = Branch(
            address="450 Pine St, Midtown (Closed)",
            manager_id=None,
            monthly_sales=0.0,
            annual_sales=0.0,
            monthly_net_profit=0.0,
            annual_net_profit=0.0,
            is_active=False,
        )

        branches = [
            branch_downtown,
            branch_north,
            branch_south,
            branch_west,
            branch_inactive,
        ]
        db.add_all(branches)
        db.commit()

        print("Seeding 24 months of financial history...")
        seed_financial_history_for_branches(db, branches)

        print("Seeding stock items...")
        s_d1 = Stock(product_name="Roasted Coffee Beans 1kg", quantity=60, safety_stock=20, branch_id=branch_downtown.id)
        s_d2 = Stock(product_name="Whole Milk 1L", quantity=80, safety_stock=30, branch_id=branch_downtown.id)
        s_d3 = Stock(product_name="Paper Cups 12oz", quantity=400, safety_stock=150, branch_id=branch_downtown.id)
        s_d4 = Stock(product_name="Butter Croissants (Dozen)", quantity=35, safety_stock=15, branch_id=branch_downtown.id)

        s_n1 = Stock(product_name="Colombian Ground Coffee 500g", quantity=0, safety_stock=25, branch_id=branch_north.id)
        s_n2 = Stock(product_name="Sugar Packets 1kg", quantity=6, safety_stock=15, branch_id=branch_north.id)
        s_n3 = Stock(product_name="Paper Cups 8oz", quantity=120, safety_stock=50, branch_id=branch_north.id)
        s_n4 = Stock(product_name="Napkins Pack x500", quantity=8, safety_stock=5, branch_id=branch_north.id)

        s_s1 = Stock(product_name="Colombian Excelso Beans 1kg", quantity=18, safety_stock=10, branch_id=branch_south.id)
        s_s2 = Stock(product_name="Assorted Flavored Syrups 750ml", quantity=3, safety_stock=8, branch_id=branch_south.id)
        s_s3 = Stock(product_name="Paper Cups 12oz", quantity=90, safety_stock=60, branch_id=branch_south.id)

        s_w1 = Stock(product_name="Special Blend Coffee 1kg", quantity=45, safety_stock=20, branch_id=branch_west.id)
        s_w2 = Stock(product_name="Almond Plant Milk 1L", quantity=30, safety_stock=10, branch_id=branch_west.id)
        s_w3 = Stock(product_name="Insulated Cups 16oz", quantity=200, safety_stock=70, branch_id=branch_west.id)

        stock_items = [s_d1, s_d2, s_d3, s_d4, s_n1, s_n2, s_n3, s_n4, s_s1, s_s2, s_s3, s_w1, s_w2, s_w3]
        db.add_all(stock_items)
        db.commit()

        print("Seeding employees...")
        employees = [
            Employee(name="Gabriel Mendez", national_id="10489123", role="Shift Supervisor", salary=850000.0, attendances=22, absences=0, seniority=3, age=31, branch_id=branch_downtown.id),
            Employee(name="Florence Diaz", national_id="10849201", role="Lead Barista", salary=680000.0, attendances=21, absences=1, seniority=2, age=26, branch_id=branch_downtown.id),
            Employee(name="Lucas Perry", national_id="11193820", role="Cashier", salary=590000.0, attendances=20, absences=2, seniority=1, age=23, branch_id=branch_downtown.id),
            Employee(name="Matthew Reed", national_id="10629481", role="Maintenance Staff", salary=540000.0, attendances=22, absences=0, seniority=2, age=29, branch_id=branch_downtown.id),

            Employee(name="Camila Ross", national_id="10918237", role="Barista", salary=670000.0, attendances=19, absences=3, seniority=2, age=25, branch_id=branch_north.id),
            Employee(name="Julian Blake", national_id="11219482", role="Cashier & Counter", salary=580000.0, attendances=21, absences=1, seniority=1, age=22, branch_id=branch_north.id),
            Employee(name="Sylvia Morgan", national_id="10319482", role="Cook / Pastry Chef", salary=720000.0, attendances=22, absences=0, seniority=4, age=38, branch_id=branch_north.id),
            Employee(name="Steven Quinn (Former Employee)", national_id="10719482", role="Cashier", salary=580000.0, attendances=15, absences=7, seniority=1, age=24, is_active=False, branch_id=branch_north.id),

            Employee(name="Nicholas Vance", national_id="10589182", role="Senior Barista", salary=710000.0, attendances=22, absences=0, seniority=3, age=30, branch_id=branch_south.id),
            Employee(name="Valerie Hayes", national_id="11019284", role="Customer Service", salary=600000.0, attendances=20, absences=2, seniority=1, age=24, branch_id=branch_south.id),
            Employee(name="Damian Cole", national_id="10748291", role="Pastry Chef", salary=740000.0, attendances=21, absences=1, seniority=2, age=28, branch_id=branch_south.id),

            Employee(name="Michelle Bennett", national_id="10391829", role="General Lead", salary=890000.0, attendances=22, absences=0, seniority=4, age=34, branch_id=branch_west.id),
            Employee(name="Frederick Clark", national_id="10819284", role="Barista", salary=670000.0, attendances=22, absences=0, seniority=2, age=27, branch_id=branch_west.id),
            Employee(name="Chloe Adams", national_id="11319203", role="Cashier", salary=590000.0, attendances=21, absences=1, seniority=1, age=21, branch_id=branch_west.id),
            Employee(name="Sebastian Lane", national_id="10928374", role="Kitchen & Assembly", salary=650000.0, attendances=20, absences=2, seniority=2, age=26, branch_id=branch_west.id),
            Employee(name="Lucy Turner", national_id="11129482", role="Cleaning & Inventory", salary=540000.0, attendances=22, absences=0, seniority=1, age=23, branch_id=branch_west.id),
        ]
        db.add_all(employees)
        db.commit()

        print("Evaluating stock and financial alerts...")
        for item in stock_items:
            AlertService.evaluate_stock_alerts(db, item.branch_id, item)

        for b in [branch_downtown, branch_north, branch_south, branch_west]:
            AlertService.evaluate_financial_alerts(db, b)

        # Manual alerts
        AlertService.create_manual_alert(
            db=db,
            branch_id=branch_south.id,
            user_id=manager_south.id,
            severity="red",
            message="Broken water pipe at kitchen bar",
            detail="A severe water leak was detected due to a ruptured supply pipe under the central bar sink. The sector shut-off valve was closed and emergency plumbing has been dispatched.",
        )

        AlertService.create_manual_alert(
            db=db,
            branch_id=branch_west.id,
            user_id=manager_west.id,
            severity="yellow",
            message="Preventive maintenance on coffee grinder",
            detail="The secondary specialty grinder emits an intermittent hum when grinding batches over 20g. Requires calibration and preventive burr replacement before the weekend.",
        )

        print("Full seed completed successfully with 24-month history!")
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--force-finance", action="store_true", help="Force populate financial history even if users exist")
    args = parser.parse_args()
    seed(force_finance=args.force_finance)
