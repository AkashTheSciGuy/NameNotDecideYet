from datetime import date, datetime
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    HttpUrl,
    field_validator,
)

from app.modules.applications.models import ApplicationStatus


class ApplicationCreate(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
    )

    company_name: str = Field(min_length=1, max_length=255)
    job_role: str = Field(min_length=1, max_length=255)
    job_link: HttpUrl | None = None
    applied_date: date = Field(default_factory=date.today)
    status: ApplicationStatus = ApplicationStatus.APPLIED
    notes: str | None = Field(default=None, max_length=5000)


class ApplicationUpdate(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
    )

    company_name: str | None = Field(
        default=None, min_length=1, max_length=255
    )
    job_role: str | None = Field(
        default=None, min_length=1, max_length=255
    )
    job_link: HttpUrl | None = None
    applied_date: date | None = None
    status: ApplicationStatus | None = None
    notes: str | None = Field(default=None, max_length=5000)

    @field_validator(
        "company_name", "job_role", "applied_date", "status"
    )
    @classmethod
    def reject_null(cls, value):
        if value is None:
            raise ValueError("This field cannot be null")
        return value


class ApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    company_name: str
    job_role: str
    job_link: str | None
    applied_date: date
    status: ApplicationStatus
    notes: str | None
    created_at: datetime
    updated_at: datetime


class ApplicationListResponse(BaseModel):
    items: list[ApplicationResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class ApplicationStatsResponse(BaseModel):
    total: int
    applied: int
    interview: int
    offer: int
    rejected: int
    withdrawn: int
    active: int
    offer_rate: float
