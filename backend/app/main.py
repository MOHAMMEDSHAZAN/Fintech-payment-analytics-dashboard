import os
import logging
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.database import engine, Base, SessionLocal
from app.models import Customer, Merchant, Transaction
from app.routers import (
    dashboard_router,
    transactions_router,
    customers_router,
    merchants_router,
    payment_methods_router,
    analytics_router,
    risk_router,
    system_router
)

# Load environment
backend_dir = Path(__file__).resolve().parent.parent
load_dotenv(backend_dir / ".env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("fintech_analytics")

app = FastAPI(
    title="💳 FinTech Payment Analytics API",
    description="Enterprise-grade Payment Analytics, KPI Dashboards, and Anomaly Detection API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration
origins_env = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173")
origins = [o.strip() for o in origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled Exception at %s: %s", request.url, str(exc), exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": str(exc),
            "path": str(request.url.path)
        }
    )

# Include Routers
app.include_router(dashboard_router)
app.include_router(transactions_router)
app.include_router(customers_router)
app.include_router(merchants_router)
app.include_router(payment_methods_router)
app.include_router(analytics_router)
app.include_router(risk_router)
app.include_router(system_router)

# Ensure tables exist
Base.metadata.create_all(bind=engine)

def auto_seed_if_empty():
    db = SessionLocal()
    try:
        count = db.query(Transaction).count()
        if count == 0:
            logger.info("Database is empty. Populating initial seed data...")
            from seed_runner import run_seed
            run_seed(db)
            logger.info("Automatic seed data completed.")
        else:
            logger.info("Database contains %d transactions.", count)
    except Exception as seed_err:
        logger.warning("Auto-seed notice: %s", str(seed_err))
    finally:
        db.close()

# Auto-seed check
auto_seed_if_empty()

@app.on_event("startup")
def on_startup():
    logger.info("Starting up FinTech Payment Analytics API...")
    auto_seed_if_empty()

@app.get("/")
def root():
    return {
        "message": "Welcome to 💳 FinTech Payment Analytics API",
        "documentation": "/docs",
        "status": "/api/system/status"
    }
