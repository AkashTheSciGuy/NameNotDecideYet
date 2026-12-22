from app.modules.applications.router import router as applications_router
from app.modules.auth.router import router as auth_router
from fastapi import FastAPI, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.core.database import engine


app = FastAPI(
    title=settings.APP_NAME,
    description="Application Tracker and Shared Backend Infrastructure",
    version="1.0.0",
)


@app.get("/")
def root():
    return {
        "message": "Application Tracker Backend is Running",
        "version": "1.0.0",
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "application-tracker",
    }


@app.get("/api/health/db")
def database_health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "postgresql",
            "connection": "successful",
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection unavailable",
        )


app.include_router(auth_router)

app.include_router(applications_router)
