from sqlalchemy.orm import Session
from sqlalchemy import text

class MerchantService:
    @staticmethod
    def get_merchants(db: Session, search: str = None, category: str = None, city: str = None):
        clauses = []
        params = {}
        if search:
            clauses.append("(m.merchant_name LIKE :search OR CAST(m.merchant_id AS CHAR) LIKE :search)")
            params["search"] = f"%{search}%"
        if category:
            clauses.append("m.merchant_category = :category")
            params["category"] = category
        if city:
            clauses.append("m.city = :city")
            params["city"] = city

        filter_str = (" WHERE " + " AND ".join(clauses)) if clauses else ""

        query = text(f"""
            SELECT
                m.merchant_id,
                m.merchant_name,
                m.merchant_category,
                m.city,
                COUNT(t.transaction_id) AS transaction_volume,
                SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
                SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
                COALESCE(SUM(t.amount), 0.0) AS transaction_value,
                COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.0) AS successful_transaction_value,
                AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END) AS average_transaction_value
            FROM merchants m
            LEFT JOIN transactions t ON m.merchant_id = t.merchant_id
            {filter_str}
            GROUP BY m.merchant_id, m.merchant_name, m.merchant_category, m.city
            ORDER BY successful_transaction_value DESC;
        """)

        rows = db.execute(query, params).mappings().all()
        result = []
        for r in rows:
            vol = r["transaction_volume"]
            succ = r["successful_transactions"]
            fail = r["failed_transactions"]
            s_rate = round((succ / vol * 100.0), 2) if vol > 0 else 0.0
            f_rate = round((fail / vol * 100.0), 2) if vol > 0 else 0.0

            row_dict = dict(r)
            row_dict["success_rate"] = s_rate
            row_dict["failure_rate"] = f_rate
            row_dict["transaction_value"] = round(float(row_dict["transaction_value"] or 0), 2)
            row_dict["successful_transaction_value"] = round(float(row_dict["successful_transaction_value"] or 0), 2)
            row_dict["average_transaction_value"] = round(float(row_dict["average_transaction_value"] or 0), 2)
            result.append(row_dict)
        return result

    @staticmethod
    def get_merchant_by_id(db: Session, merchant_id: int):
        info_query = text("""
            SELECT
                m.merchant_id,
                m.merchant_name,
                m.merchant_category,
                m.city,
                COUNT(t.transaction_id) AS transaction_volume,
                SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
                SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
                COALESCE(SUM(t.amount), 0.0) AS transaction_value,
                COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.0) AS successful_transaction_value,
                AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END) AS average_transaction_value
            FROM merchants m
            LEFT JOIN transactions t ON m.merchant_id = t.merchant_id
            WHERE m.merchant_id = :id
            GROUP BY m.merchant_id, m.merchant_name, m.merchant_category, m.city;
        """)
        info = db.execute(info_query, {"id": merchant_id}).mappings().first()
        if not info:
            return None

        # Top customers for this merchant
        top_cust_query = text("""
            SELECT c.customer_id, c.customer_name, c.city, COUNT(t.transaction_id) as tx_count, SUM(t.amount) as spend
            FROM transactions t
            JOIN customers c ON t.customer_id = c.customer_id
            WHERE t.merchant_id = :id AND t.transaction_status = 'Success'
            GROUP BY c.customer_id, c.customer_name, c.city
            ORDER BY spend DESC
            LIMIT 5;
        """)
        top_custs = [dict(r) for r in db.execute(top_cust_query, {"id": merchant_id}).mappings().all()]

        # Failure reasons for this merchant
        fail_reasons_query = text("""
            SELECT failure_reason, COUNT(*) as cnt, SUM(amount) as val
            FROM transactions
            WHERE merchant_id = :id AND transaction_status = 'Failed'
            GROUP BY failure_reason
            ORDER BY cnt DESC;
        """)
        fail_reasons = [dict(r) for r in db.execute(fail_reasons_query, {"id": merchant_id}).mappings().all()]

        res = dict(info)
        vol = res["transaction_volume"]
        succ = res["successful_transactions"]
        fail = res["failed_transactions"]
        res["success_rate"] = round((succ / vol * 100.0), 2) if vol > 0 else 0.0
        res["failure_rate"] = round((fail / vol * 100.0), 2) if vol > 0 else 0.0
        res["transaction_value"] = round(float(res["transaction_value"] or 0), 2)
        res["successful_transaction_value"] = round(float(res["successful_transaction_value"] or 0), 2)
        res["average_transaction_value"] = round(float(res["average_transaction_value"] or 0), 2)
        res["top_customers"] = top_custs
        res["failure_reasons"] = fail_reasons

        return res
