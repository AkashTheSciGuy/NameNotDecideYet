from pydantic import BaseModel, Field
from typing import Optional


class JobAnalysisRequest(BaseModel):
    job_title: str
    company_name: str
    job_description: str

    company_website: Optional[str] = None
    recruiter_email: Optional[str] = None
    job_url: Optional[str] = None


class DetectionResponse(BaseModel):
    verdict: str
    risk_score: int = Field(ge=0, le=100)
    reasons: list[str]
    evidence: list[str]
    recommendation: str
    company_verification: dict | None = None
    recruiter_verification: dict | None = None
    recruiter_company_domain_comparison: dict | None = None