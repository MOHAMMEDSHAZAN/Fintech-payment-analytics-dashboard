-- =============================================================================
-- FinTech Payment Analytics System
-- Script: 05_views.sql
-- Description: Creates standardized analytics views in MySQL 8.0+
-- Views: view_payment_summary, view_customer_summary, view_merchant_summary,
--        view_payment_method_summary, view_failure_summary
-- =============================================================================

USE payment_analytics_db;

-- -----------------------------------------------------------------------------
-- 1. View: view_payment_summary (Overall Executive KPIs)
-- -----------------------------------------------------------------------------
DROP VIEW IF EXISTS view_payment_summary;
CREATE VIEW view_payment_summary AS
SELECT
    COUNT(*) AS total_transactions,
    SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) / COUNT(*), 2) AS success_rate_pct,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) / COUNT(*), 2) AS failure_rate_pct,
    COALESCE(SUM(amount), 0.00) AS total_transaction_value,
    COALESCE(SUM(CASE WHEN transaction_status = 'Success' THEN amount ELSE 0 END), 0.00) AS successful_transaction_value,
    COALESCE(SUM(CASE WHEN transaction_status = 'Failed' THEN amount ELSE 0 END), 0.00) AS failed_transaction_value,
    ROUND(AVG(amount), 2) AS average_transaction_value,
    MAX(amount) AS max_transaction_value,
    MIN(amount) AS min_transaction_value
FROM transactions;

-- -----------------------------------------------------------------------------
-- 2. View: view_customer_summary (Customer Lifetime & Activity Metrics)
-- -----------------------------------------------------------------------------
DROP VIEW IF EXISTS view_customer_summary;
CREATE VIEW view_customer_summary AS
SELECT
    c.customer_id,
    c.customer_name,
    c.city,
    c.signup_date,
    COUNT(t.transaction_id) AS total_transactions,
    SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(t.amount), 0.00) AS total_spending,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.00) AS successful_spending,
    ROUND(COALESCE(AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END), 0.00), 2) AS average_transaction_value,
    CASE 
        WHEN SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) > 0 THEN 'Active'
        ELSE 'Inactive'
    END AS customer_status,
    CASE 
        WHEN SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END) >= 10000.00 THEN 'High Value'
        WHEN SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END) >= 3000.00 THEN 'Medium Value'
        ELSE 'Low Value'
    END AS customer_segment
FROM customers c
LEFT JOIN transactions t ON c.customer_id = t.customer_id
GROUP BY c.customer_id, c.customer_name, c.city, c.signup_date;

-- -----------------------------------------------------------------------------
-- 3. View: view_merchant_summary (Merchant Volume, Revenue, & Failure Rates)
-- -----------------------------------------------------------------------------
DROP VIEW IF EXISTS view_merchant_summary;
CREATE VIEW view_merchant_summary AS
SELECT
    m.merchant_id,
    m.merchant_name,
    m.merchant_category,
    m.city,
    COUNT(t.transaction_id) AS total_transactions,
    SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    ROUND(
        CASE 
            WHEN COUNT(t.transaction_id) = 0 THEN 0.00 
            ELSE 100.0 * SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) / COUNT(t.transaction_id) 
        END, 2
    ) AS success_rate_pct,
    ROUND(
        CASE 
            WHEN COUNT(t.transaction_id) = 0 THEN 0.00 
            ELSE 100.0 * SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) / COUNT(t.transaction_id) 
        END, 2
    ) AS failure_rate_pct,
    COALESCE(SUM(t.amount), 0.00) AS total_transaction_value,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.00) AS successful_transaction_value,
    ROUND(COALESCE(AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END), 0.00), 2) AS average_transaction_value
FROM merchants m
LEFT JOIN transactions t ON m.merchant_id = t.merchant_id
GROUP BY m.merchant_id, m.merchant_name, m.merchant_category, m.city;

-- -----------------------------------------------------------------------------
-- 4. View: view_payment_method_summary (Payment Channel Breakdown)
-- -----------------------------------------------------------------------------
DROP VIEW IF EXISTS view_payment_method_summary;
CREATE VIEW view_payment_method_summary AS
SELECT
    payment_method,
    COUNT(*) AS total_transactions,
    SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) / COUNT(*), 2) AS success_rate_pct,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) / COUNT(*), 2) AS failure_rate_pct,
    COALESCE(SUM(amount), 0.00) AS total_transaction_value,
    COALESCE(SUM(CASE WHEN transaction_status = 'Success' THEN amount ELSE 0 END), 0.00) AS successful_transaction_value,
    ROUND(AVG(CASE WHEN transaction_status = 'Success' THEN amount ELSE NULL END), 2) AS average_transaction_value
FROM transactions
GROUP BY payment_method;

-- -----------------------------------------------------------------------------
-- 5. View: view_failure_summary (Failure Causes & Value Impact)
-- -----------------------------------------------------------------------------
DROP VIEW IF EXISTS view_failure_summary;
CREATE VIEW view_failure_summary AS
SELECT
    failure_reason,
    payment_method,
    COUNT(*) AS failure_count,
    COALESCE(SUM(amount), 0.00) AS failed_amount,
    ROUND(AVG(amount), 2) AS avg_failed_amount
FROM transactions
WHERE transaction_status = 'Failed'
GROUP BY failure_reason, payment_method;
