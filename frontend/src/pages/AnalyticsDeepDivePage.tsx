import React, { useState } from 'react';
import { Database, Code2, Copy, Check, Terminal, Layers } from 'lucide-react';

export const AnalyticsDeepDivePage: React.FC = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const queries = [
    {
      id: 'cte_dense_rank',
      title: 'Merchant Ranking: RANK() vs DENSE_RANK()',
      category: 'Window Functions & CTEs',
      description: 'Demonstrates Common Table Expressions and contrasting ranking semantics on settled revenue.',
      explanation: 'RANK() skips positions after ties (e.g. 1, 2, 2, 4), while DENSE_RANK() provides uninterrupted sequence (1, 2, 2, 3).',
      sql: `-- Merchant Ranking using CTE and Window Functions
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
ORDER BY value_dense_rank ASC;`
    },
    {
      id: 'conditional_aggregation',
      title: 'Executive Financial KPIs with Conditional Aggregation',
      category: 'Conditional Aggregates',
      description: 'Calculates all 11 core KPIs simultaneously in a single scan of the transactions table.',
      explanation: 'Uses SUM(CASE WHEN ...) to count and aggregate amounts conditionally without multiple queries.',
      sql: `-- Executive Financial KPIs in Single-Pass
SELECT
    COUNT(*) AS total_transactions,
    SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) / COUNT(*), 2) AS success_rate_pct,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) / COUNT(*), 2) AS failure_rate_pct,
    COALESCE(SUM(amount), 0.00) AS total_transaction_value,
    COALESCE(SUM(CASE WHEN transaction_status = 'Success' THEN amount ELSE 0 END), 0.00) AS successful_transaction_value,
    ROUND(AVG(amount), 2) AS average_transaction_value
FROM transactions;`
    },
    {
      id: 'subquery_benchmarks',
      title: 'Above-Average Spender Identification',
      category: 'Subquery Analytics',
      description: 'Identifies customers whose lifetime spend exceeds the global cohort average.',
      explanation: 'Uses a nested scalar subquery inside HAVING clause to compare against dynamic mean.',
      sql: `-- Customers spending above cohort average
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
ORDER BY total_spend DESC;`
    },
    {
      id: 'temporal_date_format',
      title: 'Monthly Aggregation using MySQL DATE_FORMAT',
      category: 'MySQL Temporal Functions',
      description: 'Groups temporal records strictly adhering to MySQL 8+ syntax rather than Postgres DATE_TRUNC.',
      explanation: 'Uses DATE_FORMAT(transaction_date, "%Y-%m") to maintain native MySQL engine performance and index utilization.',
      sql: `-- Monthly volume and revenue progression (MySQL 8.0+)
SELECT
    DATE_FORMAT(transaction_date, '%Y-%m') AS transaction_month,
    COUNT(*) AS total_transactions,
    SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
    COALESCE(SUM(amount), 0.00) AS total_value,
    COALESCE(SUM(CASE WHEN transaction_status = 'Success' THEN amount ELSE 0 END), 0.00) AS settled_value,
    ROUND(100.0 * SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) / COUNT(*), 2) AS success_rate_pct
FROM transactions
GROUP BY DATE_FORMAT(transaction_date, '%Y-%m')
ORDER BY transaction_month ASC;`
    }
  ];

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          SQL Analytics Lab & Query Architecture
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Production MySQL 8+ analytics demonstrating CTEs, Window functions, Subqueries, and Conditional Aggregations
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {queries.map((q) => (
          <div key={q.id} className="fintech-card overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-fintech-500 dark:text-fintech-400">
                  {q.category}
                </span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                  {q.title}
                </h3>
              </div>

              <button
                onClick={() => handleCopy(q.id, q.sql)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
              >
                {copiedKey === q.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy SQL</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 bg-slate-50/50 dark:bg-slate-900/40 text-xs border-b border-slate-200 dark:border-slate-800 space-y-1">
              <p className="text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">Purpose: </span>
                {q.description}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-white">Technical Concept: </span>
                {q.explanation}
              </p>
            </div>

            <div className="p-4 bg-slate-950 font-mono text-[11px] text-slate-200 overflow-x-auto leading-relaxed">
              <pre className="text-emerald-400">{q.sql}</pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
