
from fastapi import FastAPI

from app.models.schemas import (
    JobAnalysisRequest,
    DetectionResponse
)

from app.services.rule_engine import analyze_job_description
from app.services.company_verification import verify_company_website

from app.services.recruiter_verification import (
    verify_recruiter_email,
    compare_company_and_recruiter_domains
)


app = FastAPI(
    title="AI Job Scam Detection API",
    description="API for analysing suspicious job and internship listings",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "AI Job Scam Detection API is running"
    }


@app.post(
    "/api/v1/analyze",
    response_model=DetectionResponse
)
def analyze_job(request: JobAnalysisRequest):

    # Analyse the job description
    result = analyze_job_description(
        request.job_description
    )

    # Verify the company website
    company_result = verify_company_website(
        request.company_website
    )

    # Verify the recruiter email
    recruiter_result = verify_recruiter_email(
        request.recruiter_email
    )

    # Compare company website and recruiter email domains
    domain_comparison = compare_company_and_recruiter_domains(
        company_result.get("website_domain"),
        request.recruiter_email
    )

    # Add verification results to the API response
    result["company_verification"] = company_result
    result["recruiter_verification"] = recruiter_result
    result["recruiter_company_domain_comparison"] = domain_comparison

    return result
