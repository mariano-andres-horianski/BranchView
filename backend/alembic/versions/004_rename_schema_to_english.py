"""Rename schema tables, columns, constraints, indexes, and enum values to English

Revision ID: 004_rename_schema_to_english
Revises: 003_finanzas_mensuales
Create Date: 2026-12-12 07:05:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "004_rename_schema_to_english"
down_revision: Union[str, None] = "003_finanzas_mensuales"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Drop old partial unique index
    op.execute("DROP INDEX IF EXISTS uq_sucursal_active_gerente;")

    # 2. Rename tables
    op.rename_table("usuario", "users")
    op.rename_table("sucursal", "branches")
    op.rename_table("empleado", "employees")
    op.rename_table("alerta", "alerts")
    op.rename_table("alerta_sucursal", "branch_alerts")
    op.rename_table("finanzas_mensuales", "monthly_finances")

    # 3. Rename columns
    # users
    op.alter_column("users", "nombre", new_column_name="name")
    op.alter_column("users", "rol", new_column_name="role")

    # branches
    op.alter_column("branches", "direccion", new_column_name="address")
    op.alter_column("branches", "id_gerente", new_column_name="manager_id")
    op.alter_column("branches", "ventas_mes", new_column_name="monthly_sales")
    op.alter_column("branches", "ventas_anio", new_column_name="annual_sales")
    op.alter_column("branches", "ganancias_netas_mes", new_column_name="monthly_net_profit")
    op.alter_column("branches", "ganancias_netas_anio", new_column_name="annual_net_profit")
    op.alter_column("branches", "activa", new_column_name="is_active")

    # stock
    op.alter_column("stock", "nombre_producto", new_column_name="product_name")
    op.alter_column("stock", "cantidad", new_column_name="quantity")
    op.alter_column("stock", "stock_seguridad", new_column_name="safety_stock")
    op.alter_column("stock", "id_sucursal", new_column_name="branch_id")

    # employees
    op.alter_column("employees", "nombre", new_column_name="name")
    op.alter_column("employees", "dni", new_column_name="national_id")
    op.alter_column("employees", "rol", new_column_name="role")
    op.alter_column("employees", "sueldo", new_column_name="salary")
    op.alter_column("employees", "asistencias", new_column_name="attendances")
    op.alter_column("employees", "faltas", new_column_name="absences")
    op.alter_column("employees", "antiguedad", new_column_name="seniority")
    op.alter_column("employees", "edad", new_column_name="age")
    op.alter_column("employees", "activo", new_column_name="is_active")
    op.alter_column("employees", "id_sucursal", new_column_name="branch_id")

    # alerts
    op.alter_column("alerts", "gravedad", new_column_name="severity")
    op.alter_column("alerts", "mensaje", new_column_name="message")
    op.alter_column("alerts", "tipo", new_column_name="type")
    op.alter_column("alerts", "detalle", new_column_name="detail")
    op.alter_column("alerts", "id_usuario", new_column_name="user_id")
    op.alter_column("alerts", "fecha_creacion", new_column_name="created_at")
    op.alter_column("alerts", "estado", new_column_name="status")

    # branch_alerts
    op.alter_column("branch_alerts", "id_alerta", new_column_name="alert_id")
    op.alter_column("branch_alerts", "id_sucursal", new_column_name="branch_id")

    # monthly_finances
    op.alter_column("monthly_finances", "id_sucursal", new_column_name="branch_id")
    op.alter_column("monthly_finances", "anio", new_column_name="year")
    op.alter_column("monthly_finances", "mes", new_column_name="month")
    op.alter_column("monthly_finances", "ventas", new_column_name="sales")
    op.alter_column("monthly_finances", "costo_ventas", new_column_name="cost_of_sales")
    op.alter_column("monthly_finances", "gastos_operativos", new_column_name="operating_expenses")
    op.alter_column("monthly_finances", "ganancias_brutas", new_column_name="gross_profit")
    op.alter_column("monthly_finances", "ganancias_netas", new_column_name="net_profit")
    op.alter_column("monthly_finances", "margen_bruto", new_column_name="gross_margin")
    op.alter_column("monthly_finances", "margen_neto", new_column_name="net_margin")

    # 4. Update server default on alerts.status
    op.alter_column("alerts", "status", server_default="active")

    # 5. Rename indexes
    op.execute("ALTER INDEX IF EXISTS ix_usuario_id RENAME TO ix_users_id;")
    op.execute("ALTER INDEX IF EXISTS ix_usuario_username RENAME TO ix_users_username;")
    op.execute("ALTER INDEX IF EXISTS ix_sucursal_id RENAME TO ix_branches_id;")
    op.execute("ALTER INDEX IF EXISTS ix_empleado_id RENAME TO ix_employees_id;")
    op.execute("ALTER INDEX IF EXISTS ix_alerta_id RENAME TO ix_alerts_id;")
    op.execute("ALTER INDEX IF EXISTS ix_finanzas_mensuales_id RENAME TO ix_monthly_finances_id;")
    op.execute("ALTER INDEX IF EXISTS ix_finanzas_mensuales_id_sucursal RENAME TO ix_monthly_finances_branch_id;")

    # 6. Replace unique constraint on monthly_finances
    op.drop_constraint("uq_finanzas_sucursal_anio_mes", "monthly_finances", type_="unique")
    op.create_unique_constraint(
        "uq_monthly_finances_branch_year_month",
        "monthly_finances",
        ["branch_id", "year", "month"],
    )

    # 7. Create partial unique index on branches
    op.execute(
        "CREATE UNIQUE INDEX uq_branches_active_manager ON branches (manager_id) "
        "WHERE is_active = true AND manager_id IS NOT NULL;"
    )

    # 8. Migrate enum values in place
    op.execute("UPDATE users SET role = 'manager' WHERE role = 'gerente';")
    op.execute("UPDATE alerts SET severity = 'red' WHERE severity = 'roja';")
    op.execute("UPDATE alerts SET severity = 'orange' WHERE severity = 'naranja';")
    op.execute("UPDATE alerts SET severity = 'yellow' WHERE severity = 'amarilla';")
    op.execute("UPDATE alerts SET type = 'financial' WHERE type = 'financiera';")
    op.execute("UPDATE alerts SET status = 'active' WHERE status = 'activa';")
    op.execute("UPDATE alerts SET status = 'resolved' WHERE status = 'resuelta';")


def downgrade() -> None:
    # 1. Revert enum values
    op.execute("UPDATE users SET role = 'gerente' WHERE role = 'manager';")
    op.execute("UPDATE alerts SET severity = 'roja' WHERE severity = 'red';")
    op.execute("UPDATE alerts SET severity = 'naranja' WHERE severity = 'orange';")
    op.execute("UPDATE alerts SET severity = 'amarilla' WHERE severity = 'yellow';")
    op.execute("UPDATE alerts SET type = 'financiera' WHERE type = 'financial';")
    op.execute("UPDATE alerts SET status = 'activa' WHERE status = 'active';")
    op.execute("UPDATE alerts SET status = 'resuelta' WHERE status = 'resolved';")

    # 2. Drop new partial unique index
    op.execute("DROP INDEX IF EXISTS uq_branches_active_manager;")

    # 3. Revert unique constraint on monthly_finances
    op.drop_constraint("uq_monthly_finances_branch_year_month", "monthly_finances", type_="unique")
    op.create_unique_constraint(
        "uq_finanzas_sucursal_anio_mes",
        "monthly_finances",
        ["branch_id", "year", "month"],
    )

    # 4. Revert index names
    op.execute("ALTER INDEX IF EXISTS ix_users_id RENAME TO ix_usuario_id;")
    op.execute("ALTER INDEX IF EXISTS ix_users_username RENAME TO ix_usuario_username;")
    op.execute("ALTER INDEX IF EXISTS ix_branches_id RENAME TO ix_sucursal_id;")
    op.execute("ALTER INDEX IF EXISTS ix_employees_id RENAME TO ix_empleado_id;")
    op.execute("ALTER INDEX IF EXISTS ix_alerts_id RENAME TO ix_alerta_id;")
    op.execute("ALTER INDEX IF EXISTS ix_monthly_finances_id RENAME TO ix_finanzas_mensuales_id;")
    op.execute("ALTER INDEX IF EXISTS ix_monthly_finances_branch_id RENAME TO ix_finanzas_mensuales_id_sucursal;")

    # 5. Revert server default on alerts.status
    op.alter_column("alerts", "status", server_default="activa")

    # 6. Revert column names
    # monthly_finances
    op.alter_column("monthly_finances", "branch_id", new_column_name="id_sucursal")
    op.alter_column("monthly_finances", "year", new_column_name="anio")
    op.alter_column("monthly_finances", "month", new_column_name="mes")
    op.alter_column("monthly_finances", "sales", new_column_name="ventas")
    op.alter_column("monthly_finances", "cost_of_sales", new_column_name="costo_ventas")
    op.alter_column("monthly_finances", "operating_expenses", new_column_name="gastos_operativos")
    op.alter_column("monthly_finances", "gross_profit", new_column_name="ganancias_brutas")
    op.alter_column("monthly_finances", "net_profit", new_column_name="ganancias_netas")
    op.alter_column("monthly_finances", "gross_margin", new_column_name="margen_bruto")
    op.alter_column("monthly_finances", "net_margin", new_column_name="margen_neto")

    # branch_alerts
    op.alter_column("branch_alerts", "alert_id", new_column_name="id_alerta")
    op.alter_column("branch_alerts", "branch_id", new_column_name="id_sucursal")

    # alerts
    op.alter_column("alerts", "severity", new_column_name="gravedad")
    op.alter_column("alerts", "message", new_column_name="mensaje")
    op.alter_column("alerts", "type", new_column_name="tipo")
    op.alter_column("alerts", "detail", new_column_name="detalle")
    op.alter_column("alerts", "user_id", new_column_name="id_usuario")
    op.alter_column("alerts", "created_at", new_column_name="fecha_creacion")
    op.alter_column("alerts", "status", new_column_name="estado")

    # employees
    op.alter_column("employees", "name", new_column_name="nombre")
    op.alter_column("employees", "national_id", new_column_name="dni")
    op.alter_column("employees", "role", new_column_name="rol")
    op.alter_column("employees", "salary", new_column_name="sueldo")
    op.alter_column("employees", "attendances", new_column_name="asistencias")
    op.alter_column("employees", "absences", new_column_name="faltas")
    op.alter_column("employees", "seniority", new_column_name="antiguedad")
    op.alter_column("employees", "age", new_column_name="edad")
    op.alter_column("employees", "is_active", new_column_name="activo")
    op.alter_column("employees", "branch_id", new_column_name="id_sucursal")

    # stock
    op.alter_column("stock", "product_name", new_column_name="nombre_producto")
    op.alter_column("stock", "quantity", new_column_name="cantidad")
    op.alter_column("stock", "safety_stock", new_column_name="stock_seguridad")
    op.alter_column("stock", "branch_id", new_column_name="id_sucursal")

    # branches
    op.alter_column("branches", "address", new_column_name="direccion")
    op.alter_column("branches", "manager_id", new_column_name="id_gerente")
    op.alter_column("branches", "monthly_sales", new_column_name="ventas_mes")
    op.alter_column("branches", "annual_sales", new_column_name="ventas_anio")
    op.alter_column("branches", "monthly_net_profit", new_column_name="ganancias_netas_mes")
    op.alter_column("branches", "annual_net_profit", new_column_name="ganancias_netas_anio")
    op.alter_column("branches", "is_active", new_column_name="activa")

    # users
    op.alter_column("users", "name", new_column_name="nombre")
    op.alter_column("users", "role", new_column_name="rol")

    # 7. Rename tables back
    op.rename_table("monthly_finances", "finanzas_mensuales")
    op.rename_table("branch_alerts", "alerta_sucursal")
    op.rename_table("alerts", "alerta")
    op.rename_table("employees", "empleado")
    op.rename_table("branches", "sucursal")
    op.rename_table("users", "usuario")

    # 8. Recreate old partial unique index
    op.execute(
        "CREATE UNIQUE INDEX uq_sucursal_active_gerente ON sucursal (id_gerente) "
        "WHERE activa = true AND id_gerente IS NOT NULL;"
    )
