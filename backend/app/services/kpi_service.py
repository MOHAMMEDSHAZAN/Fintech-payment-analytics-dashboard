from sqlalchemy.orm import Session
from sqlalchemy import text
from app.analytics.sql_queries import SQL_OVERALL_KPIS
from app.analytics.metrics import build_filter_clauses
from app.schemas.analytics import KPIResponse, AutomatedInsightItem

class KPIService:
    @staticmethod
    def get_kpis(db: Session, **filter_kwargs) -> KPIResponse:
        filter_str, params = build_filter_clauses(**filter_kwargs)
        query = text(SQL_OVERALL_KPIS.format(filters=filter_str))
        res = db.execute(query, params).mappings().first()

        total = int(res["total_transactions"] or 0)
        success = int(res["successful_transactions"] or 0)
        failed = int(res["failed_transactions"] or 0)
        total_val = float(res["total_transaction_value"] or 0.0)
        success_val = float(res["successful_transaction_value"] or 0.0)
        failed_val = float(res["failed_transaction_value"] or 0.0)
        avg_val = float(res["average_transaction_value"] or 0.0)
        max_val = float(res["max_transaction_value"] or 0.0)
        min_val = float(res["min_transaction_value"] or 0.0)

        success_rate = round((success / total * 100.0), 2) if total > 0 else 0.0
        failure_rate = round((failed / total * 100.0), 2) if total > 0 else 0.0

        # Calculate Active Customers & High Value Customers in Database
        active_cust_query = text("""
            SELECT COUNT(DISTINCT customer_id) AS active_cnt
            FROM transactions
            WHERE transaction_status = 'Success';
        """)
        active_cnt = db.execute(active_cust_query).scalar() or 0

        high_val_query = text("""
            SELECT COUNT(*) AS high_val_cnt
            FROM (
                SELECT customer_id
                FROM transactions
                WHERE transaction_status = 'Success'
                GROUP BY customer_id
                HAVING SUM(amount) > 10000.00
            ) AS hv;
        """)
        high_val_cnt = db.execute(high_val_query).scalar() or 0

        total_cust_cnt = db.execute(text("SELECT COUNT(*) FROM customers;")).scalar() or 0
        total_merch_cnt = db.execute(text("SELECT COUNT(*) FROM merchants;")).scalar() or 0

        return KPIResponse(
            total_transactions=total,
            successful_transactions=success,
            failed_transactions=failed,
            success_rate=success_rate,
            failure_rate=failure_rate,
            total_transaction_value=round(total_val, 2),
            successful_transaction_value=round(success_val, 2),
            failed_transaction_value=round(failed_val, 2),
            average_transaction_value=round(avg_val, 2),
            active_customers=int(active_cnt),
            high_value_customers=int(high_val_cnt),
            total_customers=int(total_cust_cnt),
            total_merchants=int(total_merch_cnt),
            max_transaction_value=round(max_val, 2),
            min_transaction_value=round(min_val, 2)
        )

    @staticmethod
    def get_automated_insights(db: Session) -> list[AutomatedInsightItem]:
        insights = []

        # 1. Top Volume & Value Payment Method
        pm_res = db.execute(text("""
            SELECT 
                payment_method,
                COUNT(*) AS cnt,
                SUM(CASE WHEN transaction_status = 'Success' THEN amount ELSE 0 END) AS val,
                ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) / COUNT(*), 2) AS s_rate
            FROM transactions
            GROUP BY payment_method
            ORDER BY cnt DESC;
        """)).mappings().all()

        if pm_res:
            top_vol_pm = pm_res[0]
            insights.append(AutomatedInsightItem(
                id="top-vol-pm",
                category="Payment Method",
                title="Dominant Payment Channel",
                description=f"{top_vol_pm['payment_method']} is the primary driver of transaction volume, accounting for {top_vol_pm['cnt']:,} transactions with a {top_vol_pm['s_rate']}% success rate.",
                metric=f"{top_vol_pm['payment_method']} ({top_vol_pm['cnt']:,} txs)",
                type="highlight"
            ))

            top_val_pm = sorted(pm_res, key=lambda x: x["val"] or 0, reverse=True)[0]
            insights.append(AutomatedInsightItem(
                id="top-val-pm",
                category="Payment Method",
                title="Highest Settlement Value",
                description=f"{top_val_pm['payment_method']} generated the highest successful gross volume totaling ₹{float(top_val_pm['val'] or 0):,.2f}.",
                metric=f"₹{float(top_val_pm['val'] or 0):,.2f}",
                type="positive"
            ))

        # 2. Most common failure reason
        fail_res = db.execute(text("""
            SELECT failure_reason, COUNT(*) as cnt, SUM(amount) as val
            FROM transactions
            WHERE transaction_status = 'Failed'
            GROUP BY failure_reason
            ORDER BY cnt DESC
            LIMIT 1;
        """)).mappings().first()

        if fail_res and fail_res["failure_reason"]:
            insights.append(AutomatedInsightItem(
                id="top-fail-reason",
                category="Risk & Failures",
                title="Primary Failure Bottleneck",
                description=f"'{fail_res['failure_reason']}' is the most recurrent failure cause with {fail_res['cnt']} aborted attempts totaling ₹{float(fail_res['val'] or 0):,.2f}.",
                metric=f"{fail_res['failure_reason']} ({fail_res['cnt']} failures)",
                type="warning"
            ))

        # 3. Top Merchant by Revenue
        top_merch = db.execute(text("""
            SELECT m.merchant_name, m.merchant_category, SUM(t.amount) as val, COUNT(t.transaction_id) as cnt
            FROM merchants m
            JOIN transactions t ON m.merchant_id = t.merchant_id
            WHERE t.transaction_status = 'Success'
            GROUP BY m.merchant_id, m.merchant_name, m.merchant_category
            ORDER BY val DESC
            LIMIT 1;
        """)).mappings().first()

        if top_merch:
            insights.append(AutomatedInsightItem(
                id="top-merchant",
                category="Merchant Performance",
                title="Highest Revenue Merchant",
                description=f"{top_merch['merchant_name']} ({top_merch['merchant_category']}) processed the highest successful gross volume with {top_merch['cnt']} transactions.",
                metric=f"{top_merch['merchant_name']} (₹{float(top_merch['val'] or 0):,.2f})",
                type="positive"
            ))

        # 4. Top Spending Customer
        top_cust = db.execute(text("""
            SELECT c.customer_name, c.city, SUM(t.amount) as val, COUNT(t.transaction_id) as cnt
            FROM customers c
            JOIN transactions t ON c.customer_id = t.customer_id
            WHERE t.transaction_status = 'Success'
            GROUP BY c.customer_id, c.customer_name, c.city
            ORDER BY val DESC
            LIMIT 1;
        """)).mappings().first()

        if top_cust:
            insights.append(AutomatedInsightItem(
                id="top-customer",
                category="Customer Insights",
                title="Top High-Value Spender",
                description=f"{top_cust['customer_name']} from {top_cust['city']} is the top patron with {top_cust['cnt']} successful purchases totaling ₹{float(top_cust['val'] or 0):,.2f}.",
                metric=f"{top_cust['customer_name']} (₹{float(top_cust['val'] or 0):,.2f})",
                type="highlight"
            ))

        # 5. Peak Hour Analysis
        hour_query = """
            SELECT HOUR(transaction_date) as tx_hr, COUNT(*) as cnt
            FROM transactions
            GROUP BY HOUR(transaction_date)
            ORDER BY cnt DESC
            LIMIT 1;
        """
        try:
            peak_hr = db.execute(text(hour_query)).mappings().first()
            if peak_hr:
                hr_num = int(peak_hr["tx_hr"])
                hr_str = f"{hr_num:02d}:00 - {(hr_num+1)%24:02d}:00"
                insights.append(AutomatedInsightItem(
                    id="peak-hour",
                    category="Temporal Dynamics",
                    title="Peak Traffic Window",
                    description=f"Transaction concurrency surges during the {hr_str} window with {peak_hr['cnt']} incoming requests.",
                    metric=f"{hr_str} ({peak_hr['cnt']} txs)",
                    type="info"
                ))
        except Exception:
            pass

        return insights
