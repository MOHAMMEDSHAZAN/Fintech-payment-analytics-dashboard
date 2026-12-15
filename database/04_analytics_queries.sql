-- =============================================================================
-- FinTech Payment Analytics System
-- Script: 04_analytics_queries.sql
-- Description: Complete SQL Analytics Suite for MySQL 8.0+
-- Demonstrates: SELECT, WHERE, ORDER BY, GROUP BY, HAVING, INNER JOIN, LEFT JOIN,
--               CASE WHEN, Aggregate Functions, Conditional Aggregation, CTEs,
--               Subqueries, RANK(), DENSE_RANK(), Window Functions, Date Functions,
--               String Formatting, NULL Handling, and Anomaly Detection.
-- =============================================================================

USE payment_analytics_db;

-- =============================================================================
-- SECTION 1: OVERALL EXECUTIVE KPIS (Sections 9 & 10)
-- Conditional aggregation to compute all 11 core financial metrics in one query
-- =============================================================================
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


-- =============================================================================
-- SECTION 2: PAYMENT METHOD PERFORMANCE & METRICS (Sections 11 & 12)
-- Breakdown by UPI, Credit Card, Debit Card, Net Banking
-- =============================================================================
SELECT
    payment_method,
    COUNT(*) AS total_transactions,
    SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) / COUNT(*), 2) AS success_rate_pct,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) / COUNT(*), 2) AS failure_rate_pct,
    COALESCE(SUM(amount), 0.00) AS total_transaction_value,
    COALESCE(SUM(CASE WHEN transaction_status = 'Success' THEN amount ELSE 0 END), 0.00) AS successful_transaction_value,
    ROUND(AVG(CASE WHEN transaction_status = 'Success' THEN amount ELSE NULL END), 2) AS average_successful_tx_value
FROM transactions
GROUP BY payment_method
ORDER BY successful_transaction_value DESC;


-- =============================================================================
-- SECTION 3: FAILURE ANALYSIS (Sections 13, 24, 25)
-- Analyze failure reasons, payment method failures, merchant failures
-- =============================================================================

-- 3A. Failure Reason Breakdown with Percentage of Total Failures
WITH failure_summary AS (
    SELECT COUNT(*) AS total_failures FROM transactions WHERE transaction_status = 'Failed'
)
SELECT
    t.failure_reason,
    COUNT(*) AS failure_count,
    COALESCE(SUM(t.amount), 0.00) AS failed_amount,
    ROUND(100.0 * COUNT(*) / fs.total_failures, 2) AS failure_share_pct
FROM transactions t
CROSS JOIN failure_summary fs
WHERE t.transaction_status = 'Failed'
GROUP BY t.failure_reason, fs.total_failures
ORDER BY failure_count DESC;

-- 3B. Failure Rate by Payment Method
SELECT
    payment_method,
    COUNT(*) AS total_transactions,
    SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) / COUNT(*), 2) AS failure_rate_pct,
    COALESCE(SUM(CASE WHEN transaction_status = 'Failed' THEN amount ELSE 0 END), 0.00) AS failed_transaction_value
FROM transactions
GROUP BY payment_method
ORDER BY failure_rate_pct DESC;

-- 3C. Failure Rate by Merchant (Preserving merchants with zero failures via LEFT JOIN)
SELECT
    m.merchant_id,
    m.merchant_name,
    m.merchant_category,
    COUNT(t.transaction_id) AS total_transactions,
    SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    ROUND(
        CASE 
            WHEN COUNT(t.transaction_id) = 0 THEN 0.00 
            ELSE 100.0 * SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) / COUNT(t.transaction_id) 
        END, 2
    ) AS failure_rate_pct,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Failed' THEN t.amount ELSE 0 END), 0.00) AS failed_transaction_value
FROM merchants m
LEFT JOIN transactions t ON m.merchant_id = t.merchant_id
GROUP BY m.merchant_id, m.merchant_name, m.merchant_category
ORDER BY failure_rate_pct DESC, failed_transactions DESC;


-- =============================================================================
-- SECTION 4: MERCHANT ANALYTICS & TOP PERFORMERS (Sections 14 & 15)
-- Left join guarantees reporting even for newly onboarded merchants with 0 volume
-- =============================================================================

-- 4A. Comprehensive Merchant Summary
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
    COALESCE(SUM(t.amount), 0.00) AS total_transaction_value,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.00) AS successful_transaction_value,
    ROUND(COALESCE(AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END), 0.00), 2) AS average_transaction_value
FROM merchants m
LEFT JOIN transactions t ON m.merchant_id = t.merchant_id
GROUP BY m.merchant_id, m.merchant_name, m.merchant_category, m.city
ORDER BY successful_transaction_value DESC;

-- 4B. Top 5 Merchants by Successful Transaction Value
SELECT
    m.merchant_id,
    m.merchant_name,
    m.merchant_category,
    COUNT(t.transaction_id) AS transaction_count,
    COALESCE(SUM(t.amount), 0.00) AS successful_transaction_value,
    ROUND(AVG(t.amount), 2) AS average_transaction_value
FROM merchants m
INNER JOIN transactions t ON m.merchant_id = t.merchant_id
WHERE t.transaction_status = 'Success'
GROUP BY m.merchant_id, m.merchant_name, m.merchant_category
ORDER BY successful_transaction_value DESC
LIMIT 5;

-- 4C. Top 5 Merchants by Transaction Volume
SELECT
    m.merchant_id,
    m.merchant_name,
    m.merchant_category,
    COUNT(t.transaction_id) AS transaction_count,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.00) AS successful_value
FROM merchants m
INNER JOIN transactions t ON m.merchant_id = t.merchant_id
GROUP BY m.merchant_id, m.merchant_name, m.merchant_category
ORDER BY transaction_count DESC
LIMIT 5;


-- =============================================================================
-- SECTION 5: CUSTOMER ANALYTICS & SEGMENTATION (Sections 16, 17, 18, 19)
-- Active, Repeat, and High-Value Customer identification
-- =============================================================================

-- 5A. Customer Portfolio Performance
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
    ROUND(COALESCE(AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END), 0.00), 2) AS average_spending_value
FROM customers c
LEFT JOIN transactions t ON c.customer_id = t.customer_id
GROUP BY c.customer_id, c.customer_name, c.city, c.signup_date
ORDER BY successful_spending DESC;

-- 5B. High-Value Customers (Successful Spend > ₹10,000)
SELECT
    c.customer_id,
    c.customer_name,
    c.city,
    SUM(t.amount) AS total_spending,
    COUNT(t.transaction_id) AS successful_transactions
FROM customers c
INNER JOIN transactions t ON c.customer_id = t.customer_id
WHERE t.transaction_status = 'Success'
GROUP BY c.customer_id, c.customer_name, c.city
HAVING SUM(t.amount) > 10000.00
ORDER BY total_spending DESC;

-- 5C. Repeat Customers (More than 1 successful transaction)
SELECT
    c.customer_id,
    c.customer_name,
    c.city,
    COUNT(t.transaction_id) AS successful_transactions,
    SUM(t.amount) AS total_spending
FROM customers c
INNER JOIN transactions t ON c.customer_id = t.customer_id
WHERE t.transaction_status = 'Success'
GROUP BY c.customer_id, c.customer_name, c.city
HAVING COUNT(t.transaction_id) > 1
ORDER BY successful_transactions DESC, total_spending DESC;

-- 5D. Active vs Inactive Customer Ratios
WITH customer_activity AS (
    SELECT
        c.customer_id,
        CASE 
            WHEN SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) > 0 THEN 1 
            ELSE 0 
        END AS is_active
    FROM customers c
    LEFT JOIN transactions t ON c.customer_id = t.customer_id
    GROUP BY c.customer_id
)
SELECT
    COUNT(*) AS total_customers,
    SUM(is_active) AS active_customers,
    COUNT(*) - SUM(is_active) AS inactive_customers,
    ROUND(100.0 * SUM(is_active) / COUNT(*), 2) AS active_customer_percentage
FROM customer_activity;


-- =============================================================================
-- SECTION 6: TEMPORAL ANALYTICS - MONTHLY, DAILY, HOURLY (Sections 20, 21, 22, 23)
-- MySQL Compatible Date Functions: DATE_FORMAT, HOUR, DAYNAME, DATE
-- =============================================================================

-- 6A. Monthly Transaction Trend
SELECT
    DATE_FORMAT(transaction_date, '%Y-%m') AS transaction_month,
    COUNT(*) AS total_transactions,
    SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(amount), 0.00) AS total_transaction_value,
    COALESCE(SUM(CASE WHEN transaction_status = 'Success' THEN amount ELSE 0 END), 0.00) AS successful_transaction_value,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) / COUNT(*), 2) AS success_rate_pct
FROM transactions
GROUP BY DATE_FORMAT(transaction_date, '%Y-%m')
ORDER BY transaction_month ASC;

-- 6B. Daily Transaction Analysis (Last 30 Active Days)
SELECT
    DATE(transaction_date) AS transaction_day,
    COUNT(*) AS daily_transaction_count,
    SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(amount), 0.00) AS daily_transaction_value,
    COALESCE(SUM(CASE WHEN transaction_status = 'Success' THEN amount ELSE 0 END), 0.00) AS successful_transaction_value
FROM transactions
GROUP BY DATE(transaction_date)
ORDER BY transaction_day DESC
LIMIT 30;

-- 6C. Peak Transaction Hours (0 to 23)
SELECT
    HOUR(transaction_date) AS transaction_hour,
    COUNT(*) AS transaction_volume,
    SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(amount), 0.00) AS total_transaction_value,
    ROUND(AVG(amount), 2) AS avg_transaction_value
FROM transactions
GROUP BY HOUR(transaction_date)
ORDER BY transaction_volume DESC;

-- 6D. Peak Transaction Days of the Week
SELECT
    DAYNAME(transaction_date) AS day_of_week,
    DAYOFWEEK(transaction_date) AS day_num,
    COUNT(*) AS transaction_count,
    SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    COALESCE(SUM(amount), 0.00) AS total_transaction_value,
    ROUND(AVG(amount), 2) AS avg_transaction_value
FROM transactions
GROUP BY DAYNAME(transaction_date), DAYOFWEEK(transaction_date)
ORDER BY transaction_count DESC;


-- =============================================================================
-- SECTION 7: WINDOW FUNCTIONS & RANKING (Sections 26 & 27)
-- Demonstration of RANK() vs DENSE_RANK() with architectural explanation
-- =============================================================================

/*
EXPLANATION OF DIFFERENCE BETWEEN RANK() AND DENSE_RANK():
- RANK(): Assigns rank based on ordering. In case of ties, items receive identical ranks,
  but the subsequent rank skips numbers (e.g., 1, 2, 2, 4).
- DENSE_RANK(): Assigns consecutive rank numbers without any gaps even when ties occur
  (e.g., 1, 2, 2, 3).
*/

-- 7A. Merchant Ranking using CTE and Window Functions
WITH merchant_summary AS (
    SELECT
        m.merchant_id,
        m.merchant_name,
        m.merchant_category,
        COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.00) AS successful_value,
        COUNT(t.transaction_id) AS total_transactions
    FROM merchants m
    LEFT JOIN transactions t ON m.merchant_id = t.merchant_id
    GROUP BY m.merchant_id, m.merchant_name, m.merchant_category
)
SELECT
    merchant_id,
    merchant_name,
    merchant_category,
    successful_value,
    total_transactions,
    RANK() OVER (ORDER BY successful_value DESC) AS value_rank,
    DENSE_RANK() OVER (ORDER BY successful_value DESC) AS value_dense_rank
FROM merchant_summary
ORDER BY value_dense_rank ASC;

-- 7B. Customer Ranking by Successful Spend
WITH customer_summary AS (
    SELECT
        c.customer_id,
        c.customer_name,
        c.city,
        COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.00) AS total_spending,
        COUNT(t.transaction_id) AS total_transactions
    FROM customers c
    LEFT JOIN transactions t ON c.customer_id = t.customer_id
    GROUP BY c.customer_id, c.customer_name, c.city
)
SELECT
    customer_id,
    customer_name,
    city,
    total_spending,
    total_transactions,
    RANK() OVER (ORDER BY total_spending DESC) AS spending_rank,
    DENSE_RANK() OVER (ORDER BY total_spending DESC) AS spending_dense_rank
FROM customer_summary
ORDER BY spending_dense_rank ASC;


-- =============================================================================
-- SECTION 8: SUBQUERY ANALYTICS (Section 30)
-- Benchmark analysis against overall and category averages
-- =============================================================================

-- 8A. Customers spending above the overall customer average spending
SELECT
    c.customer_id,
    c.customer_name,
    c.city,
    SUM(t.amount) AS total_spend
FROM customers c
INNER JOIN transactions t ON c.customer_id = t.customer_id
WHERE t.transaction_status = 'Success'
GROUP BY c.customer_id, c.customer_name, c.city
HAVING SUM(t.amount) > (
    SELECT AVG(customer_spend)
    FROM (
        SELECT SUM(amount) AS customer_spend
        FROM transactions
        WHERE transaction_status = 'Success'
        GROUP BY customer_id
    ) AS avg_cust_calc
)
ORDER BY total_spend DESC;

-- 8B. Individual transactions with amounts above the global average amount
SELECT
    transaction_id,
    customer_id,
    merchant_id,
    transaction_date,
    amount,
    payment_method
FROM transactions
WHERE amount > (SELECT AVG(amount) FROM transactions)
ORDER BY amount DESC;

-- 8C. Merchants with average transaction value above global merchant average
SELECT
    m.merchant_id,
    m.merchant_name,
    ROUND(AVG(t.amount), 2) AS merchant_avg_amount
FROM merchants m
INNER JOIN transactions t ON m.merchant_id = t.merchant_id
GROUP BY m.merchant_id, m.merchant_name
HAVING AVG(t.amount) > (
    SELECT AVG(amount) FROM transactions
)
ORDER BY merchant_avg_amount DESC;

-- 8D. Payment methods with failure rates above global average failure rate
SELECT
    payment_method,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) / COUNT(*), 2) AS method_failure_rate
FROM transactions
GROUP BY payment_method
HAVING method_failure_rate > (
    SELECT 100.0 * SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) / COUNT(*)
    FROM transactions
)
ORDER BY method_failure_rate DESC;


-- =============================================================================
-- SECTION 9: SUSPICIOUS TRANSACTION DETECTION (Section 31)
-- Rule-based anomaly detection engine (Rules 1 - 5)
-- NOTE: This implements multi-tier deterministic rules rather than machine learning.
-- =============================================================================
WITH customer_averages AS (
    SELECT customer_id, AVG(amount) AS avg_customer_amount
    FROM transactions
    WHERE transaction_status = 'Success'
    GROUP BY customer_id
),
customer_failure_counts AS (
    SELECT customer_id, COUNT(*) AS failed_attempt_count
    FROM transactions
    WHERE transaction_status = 'Failed'
    GROUP BY customer_id
),
rapid_transactions AS (
    SELECT 
        t1.transaction_id,
        COUNT(t2.transaction_id) AS rapid_count
    FROM transactions t1
    JOIN transactions t2 ON t1.customer_id = t2.customer_id
        AND t2.transaction_date BETWEEN DATE_SUB(t1.transaction_date, INTERVAL 3 MINUTE) AND t1.transaction_date
        AND t1.transaction_id != t2.transaction_id
    GROUP BY t1.transaction_id
    HAVING COUNT(t2.transaction_id) >= 2
)
SELECT
    t.transaction_id,
    t.customer_id,
    c.customer_name,
    t.merchant_id,
    m.merchant_name,
    t.transaction_date,
    t.amount,
    t.payment_method,
    t.transaction_status,
    t.failure_reason,
    CASE
        WHEN t.amount >= 100000.00 
            THEN 1
        WHEN ca.avg_customer_amount IS NOT NULL AND t.amount > (ca.avg_customer_amount * 3) AND t.amount > 15000.00
            THEN 1
        WHEN rt.transaction_id IS NOT NULL
            THEN 1
        WHEN cfc.failed_attempt_count >= 3 AND t.transaction_status = 'Failed'
            THEN 1
        ELSE 0
    END AS suspicious_flag,
    CASE
        WHEN t.amount >= 100000.00 
            THEN 'Rule 3: High-value transaction exceeding ₹100,000 threshold'
        WHEN ca.avg_customer_amount IS NOT NULL AND t.amount > (ca.avg_customer_amount * 3) AND t.amount > 15000.00
            THEN 'Rule 1: Transaction amount significantly above customer historical average (3x+)'
        WHEN rt.transaction_id IS NOT NULL
            THEN 'Rule 4: Multiple rapid transactions within short 3-minute window'
        WHEN cfc.failed_attempt_count >= 3 AND t.transaction_status = 'Failed'
            THEN 'Rule 2: Repeated payment failures by customer (>=3 failures)'
        ELSE 'Normal'
    END AS suspicious_reason
FROM transactions t
INNER JOIN customers c ON t.customer_id = c.customer_id
INNER JOIN merchants m ON t.merchant_id = m.merchant_id
LEFT JOIN customer_averages ca ON t.customer_id = ca.customer_id
LEFT JOIN customer_failure_counts cfc ON t.customer_id = cfc.customer_id
LEFT JOIN rapid_transactions rt ON t.transaction_id = rt.transaction_id
ORDER BY suspicious_flag DESC, t.transaction_date DESC;
