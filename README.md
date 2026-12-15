# 💳 FinTech Payment Analytics & Anomaly Detection Dashboard

An enterprise-grade **Financial Payment Analytics, Anomaly Detection, and Business Intelligence** platform built with **React, TypeScript, Tailwind CSS, Recharts, Python, FastAPI, SQLAlchemy**, and **MySQL 8.0+** (with zero-downtime SQLite automatic fallback).

---

## 🌟 Key Capabilities

1. **Executive Financial KPIs**: Total transactions, successful vs. failed volume, gross & net transaction value, failure rate, average ticket size, active and high-value customer ratios.
2. **Payment Channel Performance**: Deep-dive comparison across UPI, Credit Card, Debit Card, and Net Banking for volume, value, failure velocity, and average transaction size.
3. **Decline & Failure Analytics**: Granular root-cause analysis across decline reasons (*Insufficient Balance*, *Technical Error*, *Bank Declined*, *Network Error*, *Authentication Failed*), payment modes, and merchants.
4. **Merchant & Customer Portfolios**: Full merchant volume ranking, settlement revenues, customer lifetime spending segmentation, and patron retention metrics.
5. **Temporal & Peak Load Analysis**: Monthly volume/value progression, 24-hour diurnal concurrency curves, and weekday settlement volumes.
6. **Advanced SQL Techniques**: Real queries demonstrating CTEs (`WITH`), Window Functions (`RANK()`, `DENSE_RANK()`), subquery benchmarking, conditional aggregation (`SUM(CASE WHEN ...)`), and views.
7. **Rule-Based Anomaly Detection Engine**: 5 deterministic risk rules with reason tagging:
   - **Rule 1**: Transaction amount significantly higher than customer's historical average (3x+).
   - **Rule 2**: Repeated payment failures (>= 3 consecutive failures).
   - **Rule 3**: High-value transactions exceeding ₹100,000 threshold.
   - **Rule 4**: High-velocity rapid transactions within short temporal windows (<= 3 minutes).
   - **Rule 5**: Repeated payment failure velocity.
8. **Interactive Multi-Dimensional Filtering**: Real-time filtering across date ranges, cities, merchants, merchant categories, payment methods, transaction statuses, and failure reasons.
9. **Server-Side Pagination & CSV Export**: Paginated transaction logs and one-click filtered CSV exports for regulatory audit trails.
10. **Dual-Engine Zero Downtime Database**: Out-of-the-box MySQL 8.0+ connection with automatic fallback to pre-seeded SQLite for instant zero-configuration local evaluation.

---

## 🏗️ Architecture & Technology Stack

```
Frontend (React 18 + TypeScript + Vite + Tailwind CSS + Recharts + Lucide Icons)
   ↓ (REST APIs with CORS, query filters, pagination)
Backend (Python 3.10+ / FastAPI / Pydantic v2 / SQLAlchemy ORM & Raw SQL)
   ↓ (Unified Connection Pool & Failover Engine)
Database (MySQL 8.0+ Production Engine OR Local Pre-Seeded SQLite Fallback)
```

- **Frontend**: React 18, TypeScript, Tailwind CSS, Recharts, Lucide React, Vite.
- **Backend**: FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic, PyMySQL.
- **Database**: MySQL 8.0+ (InnoDB, UTF8mb4) & SQLite 3.

---

## 🗄️ Database Schema & Data Modeling

### Tables

1. **`customers`**
   - `customer_id` (INT, Primary Key)
   - `customer_name` (VARCHAR(100), NOT NULL)
   - `city` (VARCHAR(50), Indexed)
   - `signup_date` (DATE, NOT NULL)

2. **`merchants`**
   - `merchant_id` (INT, Primary Key)
   - `merchant_name` (VARCHAR(100), NOT NULL)
   - `merchant_category` (VARCHAR(50), NOT NULL, Indexed)
   - `city` (VARCHAR(50))

3. **`transactions`**
   - `transaction_id` (INT, Primary Key)
   - `customer_id` (INT, Foreign Key -> `customers.customer_id` ON DELETE CASCADE)
   - `merchant_id` (INT, Foreign Key -> `merchants.merchant_id` ON DELETE CASCADE)
   - `transaction_date` (DATETIME, NOT NULL, Indexed)
   - `amount` (DECIMAL(12,2), CHECK `amount > 0`)
   - `payment_method` (VARCHAR(30), CHECK in `('UPI', 'Credit Card', 'Debit Card', 'Net Banking')`)
   - `transaction_status` (VARCHAR(30), CHECK in `('Success', 'Failed')`)
   - `failure_reason` (VARCHAR(100), NULL for successful payments)

### Performance Indexes

- `idx_transactions_date` on `transactions(transaction_date)`
- `idx_transactions_customer` on `transactions(customer_id)`
- `idx_transactions_merchant` on `transactions(merchant_id)`
- `idx_transactions_method` on `transactions(payment_method)`
- `idx_transactions_status` on `transactions(transaction_status)`
- `idx_transactions_status_date` on `transactions(transaction_status, transaction_date)`
- `idx_transactions_method_status` on `transactions(payment_method, transaction_status)`

### Production SQL Views

- `view_payment_summary`: 11 aggregate financial KPIs in a single view.
- `view_customer_summary`: Lifetime spend, transactions, and segment classification (`High Value`, `Medium Value`, `Low Value`, `Active`, `Inactive`).
- `view_merchant_summary`: Merchant volume, settlement value, success & failure rates.
- `view_payment_method_summary`: Mode-specific transaction volume, value, and success percentage.
- `view_failure_summary`: Cross-tabulation of failure reasons and payment modes.

---

## 📊 Dataset Statistics

- **Customers**: 120 verified customer profiles across Indian metropolitan cities (Mumbai, Bengaluru, Delhi, Hyderabad, Pune, Chennai).
- **Merchants**: 35 active merchants spanning E-Commerce, Food Delivery, Travel & Airlines, Electronics, Groceries, Entertainment, and Utilities.
- **Transactions**: 1,262 realistic payment records with seasonal spikes, failure reasons, and rule-triggering anomalies.

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/kpis` | Executive summary metrics with active filters |
| `GET` | `/api/dashboard/insights` | Database-derived automated business intelligence insights |
| `GET` | `/api/dashboard/filter-options` | Dropdown values for dynamic frontend filters |
| `GET` | `/api/transactions` | Paginated, filtered, and sorted transactions |
| `GET` | `/api/transactions/{id}` | Detailed single transaction metadata |
| `GET` | `/api/transactions/export/csv` | Filtered transaction dataset export in RFC 4180 CSV format |
| `GET` | `/api/customers` | Customer portfolio with spend segments and activity flags |
| `GET` | `/api/customers/{id}` | Individual customer metrics, top merchant, and transaction history |
| `GET` | `/api/merchants` | Merchant revenue, failure rate, and category metrics |
| `GET` | `/api/merchants/{id}` | Individual merchant metrics and top patron breakdown |
| `GET` | `/api/payment-methods` | Cross-mode comparative metrics (UPI, Credit Card, etc.) |
| `GET` | `/api/analytics/monthly` | Time-series monthly transaction volume and value progression |
| `GET` | `/api/analytics/payment-methods`| Filter-aware payment method metrics |
| `GET` | `/api/analytics/merchants` | Top merchant volume and settlement rankings |
| `GET` | `/api/analytics/customers` | Top spending customer rankings |
| `GET` | `/api/analytics/failures` | Decline reasons and financial impact breakdown |
| `GET` | `/api/analytics/hourly` | 24-hour diurnal concurrency pattern |
| `GET` | `/api/analytics/daily` | Last 30 days daily volume and gross revenue |
| `GET` | `/api/analytics/days-of-week` | Weekly volume distribution (Monday–Sunday) |
| `GET` | `/api/risk/suspicious-transactions` | Rule-flagged suspicious transactions with rule explanation |
| `GET` | `/api/risk/summary` | Risk metrics across rules and entity concentration |
| `GET` | `/api/system/status` | Database connectivity engine and health check |
| `GET` | `/api/system/tables` | Live record count across tables |

---

## 🚀 Step-by-Step Run Instructions

### 1. Database Initialization (MySQL 8.0+)

Ensure MySQL 8.0+ server is running. Then run the automated database initializer:

```bash
# From workspace root
python backend/init_db.py --user root --password YOUR_MYSQL_PASSWORD --host localhost --port 3306
```

Update `backend/.env` with your MySQL credentials:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=payment_analytics_db
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
```

*(Note: If MySQL is not configured or password is empty, the application will automatically fall back to the pre-seeded SQLite database `backend/payment_analytics.db` with identical schema and 1,262 transactions for instant zero-downtime evaluation!)*

### 2. Backend Server

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- API Server: `http://127.0.0.1:8000`
- Interactive OpenAPI Docs: `http://127.0.0.1:8000/docs`
- Redoc Documentation: `http://127.0.0.1:8000/redoc`

### 3. Frontend Dashboard

```bash
cd frontend
npm install
npm run dev
```

- Web Application: `http://localhost:5173`

---

## 🧪 Running Automated Tests

To run the complete test suite verifying all 16 endpoints, filtering, pagination, sorting, CSV export, error handling (404s), and risk detection:

```bash
python backend/test_backend.py
```

To build and validate the frontend production bundle:

```bash
cd frontend
npm run build
```
