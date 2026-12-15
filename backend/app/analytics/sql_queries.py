# Centralized SQL query templates for FinTech Payment Analytics
# Guaranteed MySQL 8+ syntax (with fallback support)

SQL_OVERALL_KPIS = """
SELECT
    COUNT(*) AS total_transactions,
    SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(t.amount), 0.0) AS total_transaction_value,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.0) AS successful_transaction_value,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Failed' THEN t.amount ELSE 0 END), 0.0) AS failed_transaction_value,
    AVG(t.amount) AS average_transaction_value,
    MAX(t.amount) AS max_transaction_value,
    MIN(t.amount) AS min_transaction_value,
    COUNT(DISTINCT t.customer_id) AS total_active_in_scope,
    COUNT(DISTINCT t.merchant_id) AS total_merchants_in_scope
FROM transactions t
LEFT JOIN customers c ON t.customer_id = c.customer_id
LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
WHERE 1=1 {filters};
"""

SQL_MONTHLY_TREND = """
SELECT
    {date_expr} AS month_label,
    COUNT(*) AS transaction_count,
    SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(t.amount), 0.0) AS transaction_value,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.0) AS successful_transaction_value
FROM transactions t
LEFT JOIN customers c ON t.customer_id = c.customer_id
LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
WHERE 1=1 {filters}
GROUP BY {date_expr}
ORDER BY month_label ASC;
"""

SQL_PAYMENT_METHODS = """
SELECT
    t.payment_method,
    COUNT(*) AS transaction_count,
    SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(t.amount), 0.0) AS transaction_value,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.0) AS successful_transaction_value,
    AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END) AS avg_successful_value
FROM transactions t
LEFT JOIN customers c ON t.customer_id = c.customer_id
LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
WHERE 1=1 {filters}
GROUP BY t.payment_method
ORDER BY successful_transaction_value DESC;
"""

SQL_FAILURE_REASONS = """
SELECT
    t.failure_reason,
    COUNT(*) AS failure_count,
    COALESCE(SUM(t.amount), 0.0) AS failed_amount
FROM transactions t
LEFT JOIN customers c ON t.customer_id = c.customer_id
LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
WHERE t.transaction_status = 'Failed' {filters}
GROUP BY t.failure_reason
ORDER BY failure_count DESC;
"""

SQL_TOP_MERCHANTS = """
SELECT
    m.merchant_id,
    m.merchant_name,
    m.merchant_category,
    m.city,
    COUNT(t.transaction_id) AS transaction_count,
    SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(t.amount), 0.0) AS total_transaction_value,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.0) AS successful_transaction_value,
    AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END) AS avg_transaction_value
FROM merchants m
LEFT JOIN transactions t ON m.merchant_id = t.merchant_id
LEFT JOIN customers c ON t.customer_id = c.customer_id
WHERE 1=1 {filters}
GROUP BY m.merchant_id, m.merchant_name, m.merchant_category, m.city
ORDER BY successful_transaction_value DESC;
"""

SQL_CUSTOMER_ANALYTICS = """
SELECT
    c.customer_id,
    c.customer_name,
    c.city,
    c.signup_date,
    COUNT(t.transaction_id) AS total_transactions,
    SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(t.amount), 0.0) AS total_spending,
    COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.0) AS successful_spending,
    AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END) AS average_spending_value
FROM customers c
LEFT JOIN transactions t ON c.customer_id = t.customer_id
LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
WHERE 1=1 {filters}
GROUP BY c.customer_id, c.customer_name, c.city, c.signup_date
ORDER BY successful_spending DESC;
"""

SQL_PEAK_HOURS = """
SELECT
    {hour_expr} AS tx_hour,
    COUNT(*) AS transaction_volume,
    SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    COALESCE(SUM(t.amount), 0.0) AS transaction_value,
    AVG(t.amount) AS avg_transaction_value
FROM transactions t
LEFT JOIN customers c ON t.customer_id = c.customer_id
LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
WHERE 1=1 {filters}
GROUP BY {hour_expr}
ORDER BY tx_hour ASC;
"""

SQL_PEAK_DAYS = """
SELECT
    {day_expr} AS day_identifier,
    COUNT(*) AS transaction_count,
    SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    COALESCE(SUM(t.amount), 0.0) AS transaction_value
FROM transactions t
LEFT JOIN customers c ON t.customer_id = c.customer_id
LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
WHERE 1=1 {filters}
GROUP BY {day_expr}
ORDER BY transaction_count DESC;
"""
