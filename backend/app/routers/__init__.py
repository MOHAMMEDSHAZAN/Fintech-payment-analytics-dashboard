from app.routers.dashboard import router as dashboard_router
from app.routers.transactions import router as transactions_router
from app.routers.customers import router as customers_router
from app.routers.merchants import router as merchants_router
from app.routers.payment_methods import router as payment_methods_router
from app.routers.analytics import router as analytics_router
from app.routers.risk import router as risk_router
from app.routers.system import router as system_router

__all__ = [
    "dashboard_router",
    "transactions_router",
    "customers_router",
    "merchants_router",
    "payment_methods_router",
    "analytics_router",
    "risk_router",
    "system_router"
]
