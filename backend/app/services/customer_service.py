from sqlalchemy.orm import Session
from sqlalchemy import text
from app.analytics.metrics import build_filter_clauses

class CustomerService:
    @staticmethod
    def get_customers(db: Session, search: str = None, city: str = None, segment: str = None):
        clauses = []
        params = {}
        if search:
            clauses.append("(c.customer_name LIKE :search OR CAST(c.customer_id AS CHAR) LIKE :search)")
            params["search"] = f"%{search}%"
        if city:
            clauses.append("c.city = :city")
            params["city"] = city

        filter_str = (" WHERE " + " AND ".join(clauses)) if clauses else ""

        query = text(f"""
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
                AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END) AS average_transaction_value,
                CASE 
                    WHEN SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) > 0 THEN 'Active'
                    ELSE 'Inactive'
                END AS status,
                CASE 
                    WHEN SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END) >= 10000.00 THEN 'High Value'
                    WHEN SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END) >= 3000.00 THEN 'Medium Value'
                    ELSE 'Low Value'
                END AS segment
            FROM customers c
            LEFT JOIN transactions t ON c.customer_id = t.customer_id
            {filter_str}
            GROUP BY c.customer_id, c.customer_name, c.city, c.signup_date
            ORDER BY successful_spending DESC;
        """)
        rows = db.execute(query, params).mappings().all()
        result = []
        for r in rows:
            row_dict = dict(r)
            row_dict["total_spending"] = round(float(row_dict["total_spending"] or 0), 2)
            row_dict["successful_spending"] = round(float(row_dict["successful_spending"] or 0), 2)
            row_dict["average_transaction_value"] = round(float(row_dict["average_transaction_value"] or 0), 2)
            if segment and row_dict["segment"] != segment:
                continue
            result.append(row_dict)
        return result

    @staticmethod
    def get_customer_by_id(db: Session, customer_id: int):
        info_query = text("""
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
                AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END) AS average_transaction_value
            FROM customers c
            LEFT JOIN transactions t ON c.customer_id = t.customer_id
            WHERE c.customer_id = :id
            GROUP BY c.customer_id, c.customer_name, c.city, c.signup_date;
        """)
        info = db.execute(info_query, {"id": customer_id}).mappings().first()
        if not info:
            return None

        # Payment methods used
        pm_query = text("""
            SELECT payment_method, COUNT(*) as cnt
            FROM transactions
            WHERE customer_id = :id
            GROUP BY payment_method
            ORDER BY cnt DESC;
        """)
        pm_rows = db.execute(pm_query, {"id": customer_id}).mappings().all()

        # Favorite merchant
        fav_merch_query = text("""
            SELECT m.merchant_name, COUNT(t.transaction_id) as cnt
            FROM transactions t
            JOIN merchants m ON t.merchant_id = m.merchant_id
            WHERE t.customer_id = :id AND t.transaction_status = 'Success'
            GROUP BY m.merchant_name
            ORDER BY cnt DESC
            LIMIT 1;
        """)
        fav_merch = db.execute(fav_merch_query, {"id": customer_id}).mappings().first()

        # Recent transactions
        recent_tx_query = text("""
            SELECT t.transaction_id, m.merchant_name, t.transaction_date, t.amount, t.payment_method, t.transaction_status, t.failure_reason
            FROM transactions t
            JOIN merchants m ON t.merchant_id = m.merchant_id
            WHERE t.customer_id = :id
            ORDER BY t.transaction_date DESC
            LIMIT 10;
        """)
        recent_txs = [dict(r) for r in db.execute(recent_tx_query, {"id": customer_id}).mappings().all()]

        res = dict(info)
        res["total_spending"] = round(float(res["total_spending"] or 0), 2)
        res["successful_spending"] = round(float(res["successful_spending"] or 0), 2)
        res["average_transaction_value"] = round(float(res["average_transaction_value"] or 0), 2)
        res["favorite_merchant"] = fav_merch["merchant_name"] if fav_merch else "N/A"
        res["payment_methods_used"] = [r["payment_method"] for r in pm_rows]
        res["recent_transactions"] = recent_txs
        res["status"] = "Active" if res["successful_transactions"] > 0 else "Inactive"
        res["segment"] = "High Value" if res["successful_spending"] >= 10000.0 else ("Medium Value" if res["successful_spending"] >= 3000.0 else "Low Value")

        return res
