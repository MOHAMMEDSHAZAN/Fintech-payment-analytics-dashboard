import os
import re
from sqlalchemy.orm import Session
from sqlalchemy import text

def run_seed(db: Session):
    sql_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "database", "03_insert_sample_data.sql")
    if not os.path.exists(sql_path):
        return

    with open(sql_path, "r", encoding="utf-8") as f:
        content = f.read()

    # Split into statements
    statements = content.split(";")
    for stmt in statements:
        # Strip comments
        lines = [l for l in stmt.splitlines() if not l.strip().startswith("--")]
        cleaned = "\n".join(lines).strip()
        if not cleaned:
            continue

        # Skip MySQL specific session commands on non-MySQL
        if any(cleaned.upper().startswith(k) for k in ["USE ", "SET ", "TRUNCATE"]):
            try:
                db.execute(text(cleaned + ";"))
                db.commit()
            except Exception:
                db.rollback()
            continue

        if cleaned.upper().startswith("INSERT INTO"):
            try:
                db.execute(text(cleaned + ";"))
                db.commit()
            except Exception as e:
                db.rollback()
                print(f"Error seeding statement: {e}")
