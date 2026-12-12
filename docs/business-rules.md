# Business Rules — BranchView

This document consolidates the business rules, authorization policies, calculation formulas, and alert models implemented in **BranchView**.

---

## 1. System Roles

The system defines two mutually exclusive user roles stored in the `role` column of the `users` table:

| Role | Visibility Scope | Operational Responsibility | Key Restrictions |
| :--- | :--- | :--- | :--- |
| **`supervisor`** | **Global (Multi-branch)**: Can audit all branches, active or inactive. | Administrative & strategic: creates branches, soft-deletes branches, and resolves alerts across the network. | **No direct operational mutations**: Cannot modify stock, edit employees, or update monthly finances for any branch. |
| **`manager`** | **Local (Single branch)**: Can only view the active branch assigned to them (`Branch.manager_id == User.id`). | Day-to-day branch operations: updates stock, manages staff roster, updates monthly financials, and submits manual alerts. | **Isolated from other branches**: Cannot view metrics or inventory of other branches, cannot access the comparator or branch directory, and cannot resolve alerts from other branches. |

---

## 2. Endpoint Permission Matrix

Enforced strictly by FastAPI dependencies (`app/api/deps.py`) and verified across routers:

| Endpoint | HTTP Method | Supervisor | Assigned Manager | Other / Unassigned Manager |
| :--- | :---: | :---: | :---: | :---: |
| `/api/auth/login` | `POST` | Allowed | Allowed | Allowed |
| `/api/auth/me` | `GET` | Allowed | Allowed | Allowed |
| `/api/branches` | `GET` | **Allowed** | Denied (403) | Denied (403) |
| `/api/branches` | `POST` | **Allowed** | Denied (403) | Denied (403) |
| `/api/branches/{id}` | `GET` | **Allowed** | **Allowed** | Denied (403) |
| `/api/branches/{id}` | `DELETE` | **Allowed** | Denied (403) | Denied (403) |
| `/api/branches/compare` | `GET` | **Allowed** | Denied (403) | Denied (403) |
| `/api/branches/compare/analytics` | `GET` | **Allowed** | Denied (403) | Denied (403) |
| `/api/branches/{id}/stock` | `GET` | **Allowed** | **Allowed** | Denied (403) |
| `/api/branches/{id}/stock` | `POST` | Denied (403) | **Allowed** | Denied (403) |
| `/api/branches/{id}/stock/{stock_id}` | `PUT` | Denied (403) | **Allowed** | Denied (403) |
| `/api/branches/{id}/finances` | `GET` | **Allowed** | **Allowed** | Denied (403) |
| `/api/branches/{id}/finances/history` | `GET` | **Allowed** | **Allowed** | Denied (403) |
| `/api/branches/{id}/finances/current` | `PUT` | Denied (403) | **Allowed** | Denied (403) |
| `/api/branches/{id}/finances` | `PUT` | Denied (403) | **Allowed** | Denied (403) |
| `/api/branches/{id}/employees` | `GET` | **Allowed** | **Allowed** | Denied (403) |
| `/api/branches/{id}/employees` | `POST` | Denied (403) | **Allowed** | Denied (403) |
| `/api/employees/{id}` | `GET` | **Allowed** | **Allowed** | Denied (403) |
| `/api/employees/{id}` | `PUT` | Denied (403) | **Allowed** | Denied (403) |
| `/api/employees/{id}` | `DELETE` | Denied (403) | **Allowed** | Denied (403) |
| `/api/alerts` | `GET` | **All active branches** | **Own branch only** | Empty list |
| `/api/alerts/{id}` | `GET` | **Allowed** | **Own branch only** | Denied (403) |
| `/api/alerts` | `POST` | Denied (403) | **Allowed** | Denied (400/403) |
| `/api/alerts/{id}/resolve` | `PATCH` | **Any alert** | **Own branch only** | Denied (403) |
| `/api/users/managers` | `GET` | **Allowed** | Denied (403) | Denied (403) |

---

## 3. Branch Management

### 3.1 Creating a New Branch (`POST /api/branches`)
- **Authorization**: `supervisor` only.
- **Required Fields**: `address` (non-empty string).
- **Manager Assignment**:
  - Optional (`manager_id` may be `null`).
  - When `manager_id` is provided:
    1. The user must exist in `users`.
    2. The user must have `role == "manager"` (supervisors cannot be assigned as branch managers).
    3. The manager **must not already be assigned to another active branch** (enforced in code and via partial unique index `uq_branches_active_manager`).
- **Automatic Side Effects on Creation**:
  1. Sets `is_active = True`.
  2. Initializes the current month's record in `monthly_finances` using estimated cost of sales (40% of `monthly_sales`).
  3. Runs `AlertService.evaluate_financial_alerts()` immediately if initial figures trigger an alert.

### 3.2 Soft Deleting Branches (`DELETE /api/branches/{id}`)
- **Authorization**: `supervisor` only.
- **Policy**: **No physical deletion**. Updates `is_active = False`.
- **System Behavior**:
  - Inactive branches are excluded from the default `operational` filter and cannot be selected for comparison.
  - Supervisors can still inspect them using the `all` filter.
  - Because `uq_branches_active_manager` only indexes `WHERE is_active = true`, the former manager becomes available for assignment to a new active branch.

---

## 4. Employee Management

### 4.1 Fields & Structure
- Stored fields: `name`, `national_id`, `role`, `salary`, `attendances`, `absences`, `seniority`, `age`, `is_active`, `branch_id`.

### 4.2 Operational Restrictions
- Only the assigned manager of the employee's branch can create (`POST`), update (`PUT`), or deactivate (`DELETE`) employees.
- **Soft-Delete Policy**: Deactivating an employee sets `is_active = False`. The row remains in PostgreSQL for historical/audit purposes but is excluded from `GET /api/branches/{id}/employees`.

---

## 5. Inventory / Stock Management

### 5.1 Dynamic Stock Status Rule
Each row in `stock` exposes a computed `@property def status` comparing `quantity` against `safety_stock`:

$$\text{status} = \begin{cases} \text{'normal'} & \text{if } \text{quantity} \ge \text{safety\_stock} \\ \text{'low'} & \text{if } 0 < \text{quantity} < \text{safety\_stock} \\ \text{'out\_of\_stock'} & \text{if } \text{quantity} == 0 \end{cases}$$

### 5.2 Updating Stock & Auto-Evaluation
- Only the assigned branch manager may update quantities via `PUT /api/branches/{id}/stock/{stock_id}` with `{ "quantity": int }`.
- Every update immediately calls `AlertService.evaluate_stock_alerts(db, branch_id, stock_item)`.

---

## 6. Financial Management

### 6.1 Derived Calculation Formulas (`FinanceService.calculate_derived_fields`)
All derived financial fields are calculated exclusively on the backend:

- **Gross Profit**:
  $$\text{gross\_profit} = \text{sales} - \text{cost\_of\_sales}$$
- **Net Profit**:
  $$\text{net\_profit} = \text{gross\_profit} - \text{operating\_expenses}$$
- **Gross Margin (%)**:
  $$\text{gross\_margin} = \begin{cases} \left(\frac{\text{gross\_profit}}{\text{sales}}\right) \times 100 & \text{if } \text{sales} > 0 \\ 0.0 & \text{if } \text{sales} \le 0 \end{cases}$$
- **Net Margin (%)**:
  $$\text{net\_margin} = \begin{cases} \left(\frac{\text{net\_profit}}{\text{sales}}\right) \times 100 & \text{if } \text{sales} > 0 \\ 0.0 & \text{if } \text{sales} \le 0 \end{cases}$$

### 6.2 Strict Synchronization (Single Source of Truth)
- `monthly_finances` is the single source of truth for historical financial data.
- When a manager updates the current period (`update_current_period`), the `(branch_id, year, month)` record in `monthly_finances` is upserted.
- Aggregate fields on `branches` are immediately synchronized:
  - `branch.monthly_sales = record.sales`
  - `branch.monthly_net_profit = record.net_profit`
  - `branch.annual_sales = sum(sales_for_year)`
  - `branch.annual_net_profit = sum(net_profit_for_year)`
- Finally, `AlertService.evaluate_financial_alerts(db, branch)` runs automatically.

---

## 7. Alert Engine

Alerts are classified across three severity levels and three source types:

- **Severity Levels**: `'red'`, `'orange'`, `'yellow'`.
- **Types**: `'stock'`, `'financial'`, `'manual'`.
- **Statuses**: `'active'`, `'resolved'`.

### 7.1 Automated Stock Alerts (`AlertService.evaluate_stock_alerts`)
Triggered automatically on any inventory update:

1. **Normal Condition** (`quantity >= safety_stock`):
   - Any active stock alert for that product and branch is **automatically marked `'resolved'`**.
   - No new alert is created.
2. **Low Stock** (`0 < quantity < safety_stock`):
   - Severity: **`yellow`**.
   - Message: `Low stock: {product_name}`.
   - Detail: Reports available units and required safety stock threshold.
   - **Anti-Duplication**: Updates any existing active alert for that product instead of creating a second row.
3. **Out of Stock** (`quantity == 0`):
   - Severity: **`red`**.
   - Message: `Out of stock: {product_name}`.
   - Detail: Reports total stockout (0 units available).
   - **Anti-Duplication**: Escalates an existing `yellow` alert in place to `red`, preserving the alert ID.

### 7.2 Automated Financial Alerts (`AlertService.evaluate_financial_alerts`)
Evaluated from the monthly net margin ratio `monthly_net_profit / monthly_sales`:

1. **Healthy Condition** (Net margin $\ge 10\%$ with profit $> 0$):
   - Any active financial alert for that branch is **automatically marked `'resolved'`**.
2. **Low Profitability** (Net margin $< 10\%$ with profit $> 0$):
   - Severity: **`orange`**.
   - Message: `Low monthly profitability`.
   - Detail: Reports achieved margin vs. the 10% target.
3. **Critical Loss** (`monthly_net_profit <= 0`, including when `monthly_sales <= 0`):
   - Severity: **`red`**.
   - Message: `Zero or negative monthly net profit`.
   - Detail: Reports the negative/zero profit and monthly sales volume.
4. **Anti-Duplication**: Reuses the branch's active financial alert, updating severity and text as conditions evolve.

### 7.3 Manual Alerts (`AlertService.create_manual_alert`)
- Allows reporting non-automated incidents (facility damage, equipment failure, security issues).
- Created **exclusively by assigned branch managers** (`POST /api/alerts`).
- Automatically bound to the creator's `user_id` and their assigned `branch_id`.
- **Core Rule**: **Never auto-resolved**. Requires explicit human resolution.

### 7.4 Alert Resolution Policy (`AlertService.resolve_alert`)
- Endpoint: `PATCH /api/alerts/{id}/resolve`.
- **Supervisor**: Can resolve **any alert** across any branch.
- **Manager**: Can only resolve alerts belonging to their own assigned branch (`user_branch.id in alert_branch_ids`). Attempts on other branches fail with `PermissionError` (HTTP 403).

### 7.5 Alert Sorting Order
`GET /api/alerts` orders active alerts strictly by severity weight:
1. **Red** alerts (weight 1).
2. **Orange** alerts (weight 2).
3. **Yellow** alerts (weight 3).
4. Within the same severity tier, sorted by creation timestamp descending (`created_at DESC`).
