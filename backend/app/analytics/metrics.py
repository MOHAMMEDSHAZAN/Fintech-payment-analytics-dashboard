from app.database import current_db_type

def get_dialect_expressions():
    is_mysql = "MySQL" in current_db_type
    if is_mysql:
        return {
            "date_expr": "DATE_FORMAT(t.transaction_date, '%Y-%m')",
            "hour_expr": "HOUR(t.transaction_date)",
            "day_expr": "DAYNAME(t.transaction_date)"
        }
    else:
        return {
            "date_expr": "strftime('%Y-%m', t.transaction_date)",
            "hour_expr": "CAST(strftime('%H', t.transaction_date) AS INTEGER)",
            "day_expr": "CASE strftime('%w', t.transaction_date) WHEN '0' THEN 'Sunday' WHEN '1' THEN 'Monday' WHEN '2' THEN 'Tuesday' WHEN '3' THEN 'Wednesday' WHEN '4' THEN 'Thursday' WHEN '5' THEN 'Friday' ELSE 'Saturday' END"
        }

def build_filter_clauses(
    date_from: str = None,
    date_to: str = None,
    city: str = None,
    merchant_id: int = None,
    category: str = None,
    payment_method: str = None,
    status: str = None,
    failure_reason: str = None,
    search: str = None
):
    clauses = []
    params = {}

    if date_from:
        clauses.append("t.transaction_date >= :date_from")
        params["date_from"] = f"{date_from} 00:00:00"
    if date_to:
        clauses.append("t.transaction_date <= :date_to")
        params["date_to"] = f"{date_to} 23:59:59"
    if city:
        clauses.append("(c.city = :city OR m.city = :city)")
        params["city"] = city
    if merchant_id:
        clauses.append("t.merchant_id = :merchant_id")
        params["merchant_id"] = merchant_id
    if category:
        clauses.append("m.merchant_category = :category")
        params["category"] = category
    if payment_method:
        clauses.append("t.payment_method = :payment_method")
        params["payment_method"] = payment_method
    if status:
        clauses.append("t.transaction_status = :status")
        params["status"] = status
    if failure_reason:
        clauses.append("t.failure_reason = :failure_reason")
        params["failure_reason"] = failure_reason
    if search:
        clauses.append("(c.customer_name LIKE :search OR m.merchant_name LIKE :search OR CAST(t.transaction_id AS CHAR) LIKE :search)")
        params["search"] = f"%{search}%"

    filter_str = (" AND " + " AND ".join(clauses)) if clauses else ""
    return filter_str, params
