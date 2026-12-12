# BranchView

## Functional and Technical Specification

### 1. Overview

**BranchView** is an enterprise web application for supervising and managing a multi-branch business.

The system lets users manage and monitor branches, staff, stock, sales, net profit, and alerts.

There are two user roles:

* **Supervisor:** has network-wide visibility across all branches and can administer them.
* **Manager:** is assigned to a single branch and can submit operational updates and create manual alerts.

The application must present a formal, corporate interface focused on visualizing enterprise metrics.

---

# 2. Objectives

The core objectives are:

1. Authenticate users securely.
2. Display views and actions based on the authenticated user's role.
3. Allow supervisors to inspect multiple branches.
4. Allow supervisors to compare branches side by side.
5. Allow supervisors to create and soft-delete branches.
6. Allow branch managers to update operational data for their branch.
7. Automatically detect inventory/stock issues.
8. Automatically detect financial profitability issues.
9. Allow branch managers to create manual incident alerts.
10. Allow authorized users to manage and resolve alert states.
11. Enforce strict permission boundaries between supervisors and managers.

---

# 3. Tech Stack

## Frontend

* React
* TypeScript
* React Router
* Tailwind CSS
* Enterprise-grade UI component patterns
* HTTP client for API communication

## Backend

* Python
* FastAPI
* SQLAlchemy
* Alembic
* REST API
* Role-based authentication and authorization

## Database

* PostgreSQL

## Infrastructure

* Docker
* Docker Compose

The application must start cleanly via Docker Compose without requiring manual local installation of PostgreSQL, Node.js, or Python.

---

# 4. Architecture

The application follows a three-tier architecture:

```text
React + TypeScript
        │
        │ HTTP / JSON
        ▼
FastAPI
        │
        │ SQLAlchemy
        ▼
PostgreSQL
```

Each tier runs in its own container:

```text
┌─────────────────────┐
│      Frontend       │
│ React + TypeScript  │
└──────────┬──────────┘
           │
           │ HTTP
           ▼
┌─────────────────────┐
│       Backend       │
│       FastAPI       │
└──────────┬──────────┘
           │
           │ SQL
           ▼
┌─────────────────────┐
│     PostgreSQL      │
└─────────────────────┘
```

Docker Compose orchestrates all three services.

---

# 5. Users & Authentication

The application supports two roles:

* `supervisor`
* `manager`

Users sign in with:

* username
* password

There is no public user self-registration.

The backend must:

1. receive credentials;
2. verify username and password;
3. identify the user role;
4. issue an authentication token/session;
5. allow access strictly to authorized endpoints.

Passwords **must never be stored in plaintext**; they must be stored using a secure cryptographic hash (`bcrypt`).

The frontend is not responsible for security enforcement. React only hides unauthorized controls; **FastAPI must enforce permissions on every protected operation**.

---

# 6. Data Model

All tables have a primary key `id`, except the associative join table which uses a composite primary key.

## 6.1 User

Table: `users`

Columns:

* `id`
* `username`
* `name`
* `role`
* `password_hash`

Allowed values for `role`:

* `supervisor`
* `manager`

---

## 6.2 Branch

Table: `branches`

Columns:

* `id`
* `address`
* `manager_id`
* `monthly_sales`
* `annual_sales`
* `monthly_net_profit`
* `annual_net_profit`
* `is_active`

Relationship:

```text
branches.manager_id → users.id
```

Each active branch may have an assigned manager.

`is_active` enables logical deletion (soft delete).

A soft-deleted branch must not appear in default operational listings, while its historical records remain preserved in the database.

---

## 6.3 Stock

Table: `stock`

Columns:

* `id`
* `product_name`
* `quantity`
* `branch_id`
* `safety_stock`

Relationship:

```text
stock.branch_id → branches.id
```

Stock status is not persisted in the database; it is computed dynamically from `quantity` and `safety_stock`.

Rules:

```text
quantity >= safety_stock
→ normal stock

0 < quantity < safety_stock
→ low stock

quantity == 0
→ out_of_stock
```

---

## 6.4 Employee

Table: `employees`

Columns:

* `id`
* `role`
* `national_id`
* `salary`
* `attendances`
* `absences`
* `branch_id`
* `name`
* `seniority`
* `age`
* `is_active`

Relationship:

```text
employees.branch_id → branches.id
```

`is_active` preserves deactivated employees without physical deletion.

An active employee has:

```text
is_active = true
```

A deactivated employee has:

```text
is_active = false
```

Inactive employees must not appear in the active staff roster.

---

# 7. Alerts

Table: `alerts`

Columns:

* `id`
* `severity`
* `message`
* `type`
* `detail`
* `user_id`
* `created_at`
* `status`

### Severity

Allowed values:

* `red`
* `orange`
* `yellow`

Visual mapping:

* red → critical
* orange → high / important
* yellow → warning

### Type

Values:

* `stock`
* `financial`
* `manual`

### Status

Values:

* `active`
* `resolved`

### `user_id`

Indicates who created the alert.

For automated alerts:

```text
user_id = NULL
```

For manual alerts:

```text
user_id = ID of the creating manager
```

---

# 8. Branch-Alert Relationship

Table: `branch_alerts`

Columns:

* `alert_id`
* `branch_id`

Primary key:

```text
(alert_id, branch_id)
```

Relationships:

```text
alert_id → alerts.id
branch_id → branches.id
```

Associates each alert with one or more branches.

---

# 9. Automated Alerts

The system must automatically generate alerts when domain rules are triggered.

## 9.1 Stock Alerts

For each product in each branch:

### Normal Stock

```text
quantity >= safety_stock
```

No active alert.

### Low Stock

```text
0 < quantity < safety_stock
```

Generates a yellow alert.

Example:

> 🟡 2450 Oak Ave, Northside — Low stock: Sugar Packets 1kg

### Out of Stock

```text
quantity == 0
```

Generates a red alert.

Example:

> 🔴 2450 Oak Ave, Northside — Out of stock: Colombian Ground Coffee 500g

The system must avoid creating duplicate alerts for the same condition.

When a manager replenishes stock and the condition clears, the alert must be automatically marked `resolved`.

---

# 10. Financial Alerts

Financial alerts are evaluated from monthly figures:

```text
monthly_net_profit / monthly_sales
```

### Healthy Condition

```text
monthly_net_profit / monthly_sales >= 0.10
```

No alert generated.

### Low Profitability

```text
0 < monthly_net_profit / monthly_sales < 0.10
```

Generates an orange alert.

Example:

> 🟠 2450 Oak Ave, Northside — Low monthly profitability

### Zero or Negative Profit

```text
monthly_net_profit <= 0
```

Generates a red alert.

Example:

> 🔴 3120 Harbor Blvd, Southbay — Zero or negative monthly net profit

Red alerts take priority over orange alerts.

If a financial condition improves after an update, the corresponding automated alert must be marked `resolved`.

The `monthly_sales == 0` case must be handled safely without division by zero.

---

# 11. Manual Alerts

Branch managers can create manual alerts for incidents that cannot be detected automatically.

Examples:

* recurring disruptive customer;
* fire;
* theft;
* broken water pipe / leak;
* facility damage;
* required equipment maintenance;
* any other relevant operational incident.

When creating a manual alert, the manager must provide:

* `severity`
* `message`
* `detail`

The backend must automatically set:

* creating manager (`user_id`);
* manager's branch (`branch_id`);
* creation timestamp (`created_at`);
* type `manual`;
* status `active`.

`detail` must support a detailed description of the incident.

Example:

```text
Message:
Broken water pipe at kitchen bar

Detail:
A severe water leak was detected due to a ruptured supply pipe under the central bar sink.
The sector shut-off valve was closed and emergency plumbing has been dispatched.
```

Manual alerts never auto-resolve.

---

# 12. Alert Management

Alerts are sorted by severity:

```text
1. Red
2. Orange
3. Yellow
```

Within the same severity tier, alerts are ordered by creation timestamp descending (`created_at DESC`).

Active alerts are shown by default.

When resolving an alert:

```text
status = resolved
```

Resolved alerts remain in the database for audit purposes.

Automated alerts resolve automatically when the triggering condition clears.

Manual alerts must be resolved explicitly by an authorized user.

---

# 13. Permissions

## Supervisor

Can:

* sign in;
* view all active (and optionally inactive) branches;
* search branches;
* filter branches;
* select one branch;
* select multiple branches;
* view individual branch dashboards;
* compare branches;
* view employees;
* view stock;
* view financial metrics and history;
* view all alerts;
* view alert details;
* resolve any alert;
* create branches;
* soft-delete branches.

Cannot:

* directly modify employees;
* modify stock;
* modify sales or expenses;
* create manual alerts.

---

## Manager

Assigned to a single branch.

Can:

* sign in;
* view their assigned branch;
* view employees;
* view stock;
* view financial metrics and history;
* hire/register employees;
* soft-delete employees;
* edit employee records;
* update monthly financials;
* update stock quantities;
* create manual alerts;
* view alerts for their branch;
* resolve alerts for their branch.

Cannot:

* create branches;
* delete branches;
* view other branches;
* modify data for other branches;
* create alerts for other branches.

---

# 14. Supervisor Workflow

After signing in:

```text
Login
  ↓
Branches Screen
```

The screen includes:

* sidebar;
* authenticated user badge;
* title "Branch Management";
* search bar;
* filter pills;
* "Add Branch" button;
* branch card grid;
* selection checkboxes;
* action button ("View Branch" / "Compare N Branches").

Filters:

```text
Operational
All (includes inactive)
With active alerts
```

Search and filters work together cleanly.

Selection behavior:

```text
0 branches → button disabled
1 branch   → individual branch dashboard
2 or more  → comparative dashboard
```

---

# 15. Individual Branch Dashboard

Displays:

* branch address;
* manager;
* status badge;
* financial KPIs (monthly & annual);
* 24-month historical evolution charts & summary;
* inventory/stock table;
* active alerts.

Employees appear in a section:

**Staff Roster ▾**

Starts collapsed by default and can be expanded to inspect active staff.

---

# 16. Comparative Dashboard

When the supervisor selects multiple branches:

Title:

**Comparison: Branch A, Branch B and Branch C**

Includes:

* selected branch names;
* group KPIs & leaders;
* comparative line & bar charts;
* consolidated financial table (collapsible);
* per-branch staff rosters (collapsed by default);
* consolidated alerts as independent cards identifying each branch.

---

# 17. Alerts Page

The "Alerts" sidebar link navigates to a dedicated monitoring view showing active alerts ordered by severity (`red` -> `orange` -> `yellow`), with severity KPI filter cards, category filters, branch selector, text search, and inline resolution.

---

# 18. Manager Dashboard

Upon sign-in, a manager lands directly on their branch dashboard (`/dashboard`) without a branch selector.

Primary actions:

* Hire Employee / Edit / Soft-delete
* Update Finances
* Update Stock
* Create Manual Alert
* Resolve Branch Alerts

---

# 19. Visual Design & UX Principles

- Formal enterprise dashboard aesthetic: light gray canvas (`slate-50`), dark navy sidebar (`slate-900`), white cards with subtle borders, corporate blue primary actions, and semantic red/orange/yellow reserved strictly for status and alerts.
- Follows **Find -> Understand -> Act** with progressive disclosure (collapsed staff rosters and secondary tables by default).

---

# 20. REST API Overview

```text
/api/auth
    POST /api/auth/login
    GET  /api/auth/me

/api/branches
    GET    /api/branches
    POST   /api/branches
    GET    /api/branches/compare
    GET    /api/branches/compare/analytics
    GET    /api/branches/{id}
    DELETE /api/branches/{id}

/api/branches/{id}/employees
    GET    /api/branches/{id}/employees
    POST   /api/branches/{id}/employees

/api/employees
    GET    /api/employees/{id}
    PUT    /api/employees/{id}
    DELETE /api/employees/{id}

/api/branches/{id}/stock
    GET    /api/branches/{id}/stock
    POST   /api/branches/{id}/stock
    PUT    /api/branches/{id}/stock/{stock_id}

/api/branches/{id}/finances
    GET    /api/branches/{id}/finances
    GET    /api/branches/{id}/finances/history
    PUT    /api/branches/{id}/finances
    PUT    /api/branches/{id}/finances/current

/api/alerts
    GET    /api/alerts
    GET    /api/alerts/{id}
    POST   /api/alerts
    PATCH  /api/alerts/{id}/resolve

/api/users
    GET    /api/users/managers
```

---

# 21. Core Implementation Principle

BranchView strictly separates:

**User-entered operational data**

from

**System-computed metrics and automated alerts.**

Managers record operational updates (`stock`, `finances`, `employees`), and the backend automatically evaluates derived indicators and alert state transitions without duplicating rows.
