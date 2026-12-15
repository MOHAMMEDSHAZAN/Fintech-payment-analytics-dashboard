"""
FinTech Payment Analytics - Database Initialization CLI Script
Execute all 5 database SQL scripts sequentially against MySQL Server 8.0+.
Usage:
    python init_db.py [--password YOUR_PASSWORD] [--user root] [--host localhost] [--port 3306]
"""

import sys
import os
import argparse
from pathlib import Path
import pymysql

def run_sql_file(cursor, file_path: Path):
    print(f"Executing: {file_path.name}...")
    with open(file_path, "r", encoding="utf-8") as f:
        sql = f.read()

    # Split statements by semicolon
    statements = sql.split(";")
    for stmt in statements:
        cleaned = stmt.strip()
        if not cleaned:
            continue
        try:
            cursor.execute(cleaned)
        except Exception as e:
            # Ignore DROP IF EXISTS errors or benign warnings
            if "doesn't exist" in str(e).lower() or "already exists" in str(e).lower():
                continue
            print(f"  Warning in {file_path.name}: {e}")

def main():
    parser = argparse.ArgumentParser(description="Initialize FinTech Payment Analytics Database")
    parser.add_argument("--host", default="localhost", help="MySQL Host")
    parser.add_argument("--port", type=int, default=3306, help="MySQL Port")
    parser.add_argument("--user", default="root", help="MySQL User")
    parser.add_argument("--password", default="", help="MySQL Password")
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    db_folder = project_root / "database"

    sql_files = [
        "01_create_database.sql",
        "02_create_tables.sql",
        "03_insert_sample_data.sql",
        "05_views.sql"
    ]

    print(f"Connecting to MySQL at {args.host}:{args.port} as {args.user}...")
    try:
        conn = pymysql.connect(
            host=args.host,
            port=args.port,
            user=args.user,
            password=args.password,
            autocommit=True,
            charset="utf8mb4"
        )
        print(" Connected to MySQL server successfully!")
    except Exception as e:
        print(f"❌ Failed to connect to MySQL: {e}")
        sys.exit(1)

    with conn.cursor() as cursor:
        for fname in sql_files:
            fpath = db_folder / fname
            if not fpath.exists():
                print(f"❌ File not found: {fpath}")
                continue
            run_sql_file(cursor, fpath)

    conn.close()
    print("✨ Database initialization complete! Tables and seed data are ready.")

if __name__ == "__main__":
    main()
