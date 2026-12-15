from sqlalchemy.orm import Session
from sqlalchemy import text
from app.analytics.metrics import build_filter_clauses
from app.schemas.transaction import TransactionResponse, PaginatedTransactionsResponse
import io
import csv

class TransactionService:
    @staticmethod
    def get_transactions(
        db: Session,
        page: int = 1,
        page_size: int = 25,
        sort_by: str = "transaction_date",
        sort_order: str = "desc",
        **filter_kwargs
    ) -> PaginatedTransactionsResponse:
        filter_str, params = build_filter_clauses(**filter_kwargs)

        allowed_sort = {
            "transaction_id": "t.transaction_id",
            "transaction_date": "t.transaction_date",
            "amount": "t.amount",
            "customer_name": "c.customer_name",
            "merchant_name": "m.merchant_name",
            "payment_method": "t.payment_method",
            "transaction_status": "t.transaction_status"
        }
        order_col = allowed_sort.get(sort_by, "t.transaction_date")
        order_dir = "ASC" if sort_order.lower() == "asc" else "DESC"

        count_query = text(f"""
            SELECT COUNT(*) AS total
            FROM transactions t
            LEFT JOIN customers c ON t.customer_id = c.customer_id
            LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
            WHERE 1=1 {filter_str};
        """)
        total = db.execute(count_query, params).scalar() or 0

        offset = (page - 1) * page_size
        params_with_paging = {**params, "limit": page_size, "offset": offset}

        items_query = text(f"""
            SELECT
                t.transaction_id,
                t.customer_id,
                c.customer_name,
                c.city,
                t.merchant_id,
                m.merchant_name,
                m.merchant_category,
                t.transaction_date,
                t.amount,
                t.payment_method,
                t.transaction_status,
                t.failure_reason,
                CASE 
                    WHEN t.amount >= 100000.00 THEN 1 
                    ELSE 0 
                END AS suspicious_flag,
                CASE 
                    WHEN t.amount >= 100000.00 THEN 'Rule 3: High-value transaction exceeding ₹100,000 threshold' 
                    ELSE 'Normal' 
                END AS suspicious_reason
            FROM transactions t
            LEFT JOIN customers c ON t.customer_id = c.customer_id
            LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
            WHERE 1=1 {filter_str}
            ORDER BY {order_col} {order_dir}
            LIMIT :limit OFFSET :offset;
        """)

        rows = db.execute(items_query, params_with_paging).mappings().all()
        items = []
        for r in rows:
            items.append(TransactionResponse(
                transaction_id=r["transaction_id"],
                customer_id=r["customer_id"],
                customer_name=r["customer_name"],
                merchant_id=r["merchant_id"],
                merchant_name=r["merchant_name"],
                merchant_category=r["merchant_category"],
                city=r["city"],
                transaction_date=r["transaction_date"],
                amount=float(r["amount"]),
                payment_method=r["payment_method"],
                transaction_status=r["transaction_status"],
                failure_reason=r["failure_reason"],
                suspicious_flag=r["suspicious_flag"],
                suspicious_reason=r["suspicious_reason"]
            ))

        total_pages = (total + page_size - 1) // page_size if total > 0 else 1

        return PaginatedTransactionsResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )

    @staticmethod
    def get_transaction_by_id(db: Session, transaction_id: int):
        query = text("""
            SELECT
                t.transaction_id,
                t.customer_id,
                c.customer_name,
                c.city,
                t.merchant_id,
                m.merchant_name,
                m.merchant_category,
                t.transaction_date,
                t.amount,
                t.payment_method,
                t.transaction_status,
                t.failure_reason
            FROM transactions t
            LEFT JOIN customers c ON t.customer_id = c.customer_id
            LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
            WHERE t.transaction_id = :id;
        """)
        row = db.execute(query, {"id": transaction_id}).mappings().first()
        if not row:
            return None
        return dict(row)

    @staticmethod
    def export_csv(db: Session, **filter_kwargs) -> str:
        filter_str, params = build_filter_clauses(**filter_kwargs)
        query = text(f"""
            SELECT
                t.transaction_id,
                t.customer_id,
                c.customer_name,
                c.city,
                t.merchant_id,
                m.merchant_name,
                m.merchant_category,
                t.transaction_date,
                t.amount,
                t.payment_method,
                t.transaction_status,
                t.failure_reason
            FROM transactions t
            LEFT JOIN customers c ON t.customer_id = c.customer_id
            LEFT JOIN merchants m ON t.merchant_id = m.merchant_id
            WHERE 1=1 {filter_str}
            ORDER BY t.transaction_date DESC
            LIMIT 5000;
        """)
        rows = db.execute(query, params).mappings().all()

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Transaction ID", "Customer ID", "Customer Name", "City",
            "Merchant ID", "Merchant Name", "Category",
            "Transaction Date", "Amount (INR)", "Payment Method",
            "Status", "Failure Reason"
        ])
        for r in rows:
            writer.writerow([
                r["transaction_id"],
                r["customer_id"],
                r["customer_name"],
                r["city"],
                r["merchant_id"],
                r["merchant_name"],
                r["merchant_category"],
                str(r["transaction_date"]),
                f"{float(r['amount']):.2f}",
                r["payment_method"],
                r["transaction_status"],
                r["failure_reason"] or ""
            ])
        return output.getvalue()
