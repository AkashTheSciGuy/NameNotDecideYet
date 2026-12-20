from fastapi import FastAPI

app = FastAPI(
    title="AI Job Scam Detector API",
    description="Application Tracker and Shared Backend Infrastructure",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "message": "Application Tracker Backend is Running",
        "version": "1.0.0"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "application-tracker"
    }
