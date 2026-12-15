import os
import logging
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base

# Load environment variables
backend_dir = Path(__file__).resolve().parent.parent
load_dotenv(backend_dir / ".env")

logger = logging.getLogger("fintech_analytics.database")
logging.basicConfig(level=logging.INFO)

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_NAME = os.getenv("DB_NAME", "payment_analytics_db")
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")

MYSQL_URL = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}?charset=utf8mb4"
SQLITE_PATH = backend_dir / "payment_analytics.db"
SQLITE_URL = f"sqlite:///{SQLITE_PATH}"

engine = None
current_db_type = "unknown"

# Try connecting to MySQL first
try:
    mysql_engine = create_engine(
        MYSQL_URL,
        pool_pre_ping=True,
        pool_recycle=3600,
        connect_args={"connect_timeout": 3}
    )
    with mysql_engine.connect() as conn:
        conn.execute(text("SELECT 1;"))
    engine = mysql_engine
    current_db_type = "MySQL 8.0+"
    logger.info("Successfully connected to MySQL 8+ database: %s", DB_NAME)
except Exception as e:
    logger.warning("MySQL connection failed (%s). Falling back to SQLite local database for instant zero-downtime availability.", str(e))
    sqlite_engine = create_engine(
        SQLITE_URL,
        connect_args={"check_same_thread": False}
    )
    engine = sqlite_engine
    current_db_type = "SQLite (Fallback mode)"
    logger.info("Using fallback database: %s", SQLITE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_db_status():
    is_connected = False
    details = ""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1;"))
        is_connected = True
        details = f"Active ({current_db_type})"
    except Exception as exc:
        is_connected = False
        details = str(exc)

    return {
        "connected": is_connected,
        "engine": current_db_type,
        "host": DB_HOST if "MySQL" in current_db_type else "Local file",
        "database": DB_NAME if "MySQL" in current_db_type else str(SQLITE_PATH.name),
        "details": details
    }
