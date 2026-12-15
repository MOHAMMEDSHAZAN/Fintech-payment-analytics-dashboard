import unittest
import sys
from pathlib import Path

backend_path = Path(__file__).resolve().parent
sys.path.append(str(backend_path))

from fastapi.testclient import TestClient
from app.main import app

class TestFintechBackend(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_system_status(self):
        response = self.client.get("/api/system/status")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "healthy")
        self.assertIn("database", data)

    def test_table_counts(self):
        response = self.client.get("/api/system/tables")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertGreaterEqual(data["customers"], 100)
        self.assertGreaterEqual(data["merchants"], 30)
        self.assertGreaterEqual(data["transactions"], 1000)

    def test_dashboard_kpis(self):
        response = self.client.get("/api/dashboard/kpis")
        self.assertEqual(response.status_code, 200)
        kpis = response.json()
        self.assertGreaterEqual(kpis["total_transactions"], 1000)
        self.assertGreater(kpis["successful_transactions"], 0)
        self.assertGreater(kpis["failed_transactions"], 0)
        self.assertTrue(0 <= kpis["success_rate"] <= 100)
        self.assertTrue(0 <= kpis["failure_rate"] <= 100)
        self.assertIn(round(kpis["success_rate"] + kpis["failure_rate"]), (99, 100, 101))
        self.assertGreater(kpis["successful_transaction_value"], 0)
        self.assertGreater(kpis["average_transaction_value"], 0)
        self.assertGreater(kpis["active_customers"], 0)
        self.assertGreater(kpis["high_value_customers"], 0)

    def test_dashboard_automated_insights(self):
        response = self.client.get("/api/dashboard/insights")
        self.assertEqual(response.status_code, 200)
        insights = response.json()
        self.assertGreaterEqual(len(insights), 3)
        for ins in insights:
            self.assertIn("title", ins)
            self.assertIn("metric", ins)
            self.assertIn("category", ins)

    def test_payment_methods_analytics(self):
        response = self.client.get("/api/payment-methods")
        self.assertEqual(response.status_code, 200)
        methods = response.json()
        self.assertEqual(len(methods), 4)
        method_names = {m["payment_method"] for m in methods}
        self.assertEqual(method_names, {"UPI", "Credit Card", "Debit Card", "Net Banking"})
        for m in methods:
            self.assertGreater(m["transaction_count"], 0)
            self.assertGreater(m["success_rate"], 0)

    def test_transactions_pagination_and_sorting(self):
        response = self.client.get("/api/transactions?page=1&page_size=10&sort_by=amount&sort_order=desc")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(len(data["items"]), 10)
        self.assertGreaterEqual(data["total"], 1000)
        self.assertEqual(data["page"], 1)
        amounts = [item["amount"] for item in data["items"]]
        self.assertEqual(amounts, sorted(amounts, reverse=True))

    def test_transactions_filtering(self):
        response = self.client.get("/api/transactions?payment_method=UPI&page_size=10")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        for item in data["items"]:
            self.assertEqual(item["payment_method"], "UPI")

    def test_transactions_csv_export(self):
        response = self.client.get("/api/transactions/export/csv?payment_method=UPI")
        self.assertEqual(response.status_code, 200)
        self.assertIn("text/csv", response.headers["content-type"])
        self.assertIn("Transaction ID,Customer ID,Customer Name", response.text)

    def test_customers_analytics(self):
        response = self.client.get("/api/customers")
        self.assertEqual(response.status_code, 200)
        custs = response.json()
        self.assertGreaterEqual(len(custs), 100)
        for c in custs[:5]:
            self.assertIn("customer_id", c)
            self.assertIn("total_spending", c)
            self.assertIn(c["status"], ("Active", "Inactive"))

    def test_merchants_analytics(self):
        response = self.client.get("/api/merchants")
        self.assertEqual(response.status_code, 200)
        merchants = response.json()
        self.assertGreaterEqual(len(merchants), 30)
        for m in merchants[:5]:
            self.assertIn("merchant_id", m)
            self.assertIn("transaction_volume", m)
            self.assertIn("success_rate", m)

    def test_risk_anomalies_and_summary(self):
        response = self.client.get("/api/risk/summary")
        self.assertEqual(response.status_code, 200)
        summary = response.json()
        self.assertIn("total_flagged_transactions", summary)
        self.assertIn("high_value_anomalies", summary)

        anomalies = self.client.get("/api/risk/suspicious-transactions?only_suspicious=true")
        self.assertEqual(anomalies.status_code, 200)
        records = anomalies.json()
        self.assertGreater(len(records), 0)
        for r in records:
            self.assertEqual(r["suspicious_flag"], 1)
            self.assertIn("Rule", r["suspicious_reason"])

    def test_single_entity_detail_endpoints(self):
        # 1. Transaction detail
        tx_resp = self.client.get("/api/transactions/1001")
        self.assertEqual(tx_resp.status_code, 200)
        tx = tx_resp.json()
        self.assertEqual(tx["transaction_id"], 1001)
        self.assertIn("customer_name", tx)
        self.assertIn("merchant_name", tx)

        # 404 for non-existent transaction
        tx_404 = self.client.get("/api/transactions/999999")
        self.assertEqual(tx_404.status_code, 404)

        # 2. Customer detail
        cust_resp = self.client.get("/api/customers/1")
        self.assertEqual(cust_resp.status_code, 200)
        cust = cust_resp.json()
        self.assertEqual(cust["customer_id"], 1)
        self.assertIn("recent_transactions", cust)

        # 404 for non-existent customer
        cust_404 = self.client.get("/api/customers/999999")
        self.assertEqual(cust_404.status_code, 404)

        # 3. Merchant detail
        merch_resp = self.client.get("/api/merchants/101")
        self.assertEqual(merch_resp.status_code, 200)
        merch = merch_resp.json()
        self.assertEqual(merch["merchant_id"], 101)
        self.assertIn("top_customers", merch)

        # 404 for non-existent merchant
        merch_404 = self.client.get("/api/merchants/999999")
        self.assertEqual(merch_404.status_code, 404)

    def test_additional_analytics_endpoints(self):
        # Monthly analytics
        monthly_resp = self.client.get("/api/analytics/monthly")
        self.assertEqual(monthly_resp.status_code, 200)
        monthly = monthly_resp.json()
        self.assertGreater(len(monthly), 0)
        self.assertIn("month", monthly[0])
        self.assertIn("transaction_count", monthly[0])

        # Payment methods analytics
        pm_resp = self.client.get("/api/analytics/payment-methods")
        self.assertEqual(pm_resp.status_code, 200)
        pms = pm_resp.json()
        self.assertEqual(len(pms), 4)

        # Merchants analytics
        merch_resp = self.client.get("/api/analytics/merchants?limit=5")
        self.assertEqual(merch_resp.status_code, 200)
        merchs = merch_resp.json()
        self.assertLessEqual(len(merchs), 5)
        self.assertGreater(len(merchs), 0)

        # Customers analytics
        cust_resp = self.client.get("/api/analytics/customers?limit=5")
        self.assertEqual(cust_resp.status_code, 200)
        custs = cust_resp.json()
        self.assertLessEqual(len(custs), 5)
        self.assertGreater(len(custs), 0)

        # Failures analytics
        fail_resp = self.client.get("/api/analytics/failures")
        self.assertEqual(fail_resp.status_code, 200)
        fails = fail_resp.json()
        self.assertGreater(len(fails), 0)
        self.assertIn("failure_reason", fails[0])
        self.assertIn("failure_count", fails[0])

        # Hourly analytics
        hourly_resp = self.client.get("/api/analytics/hourly")
        self.assertEqual(hourly_resp.status_code, 200)
        hours = hourly_resp.json()
        self.assertGreater(len(hours), 0)

        # Daily analytics
        daily_resp = self.client.get("/api/analytics/daily?limit=15")
        self.assertEqual(daily_resp.status_code, 200)
        daily = daily_resp.json()
        self.assertLessEqual(len(daily), 15)
        self.assertGreater(len(daily), 0)

        # Days of week analytics
        days_resp = self.client.get("/api/analytics/days-of-week")
        self.assertEqual(days_resp.status_code, 200)
        days = days_resp.json()
        self.assertEqual(len(days), 7)

        # Dashboard filter options
        filter_resp = self.client.get("/api/dashboard/filter-options")
        self.assertEqual(filter_resp.status_code, 200)
        opts = filter_resp.json()
        self.assertIn("cities", opts)
        self.assertIn("merchants", opts)
        self.assertIn("payment_methods", opts)
        self.assertIn("statuses", opts)
        self.assertIn("failure_reasons", opts)

if __name__ == "__main__":
    unittest.main()
