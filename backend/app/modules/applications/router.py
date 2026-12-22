from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.auth.dependencies import get_current_user
from app.modules.auth.models import User
from app.modules.applications.models import ApplicationStatus
from app.modules.applications.schemas import (
    ApplicationCreate,
    ApplicationUpdate,
    ApplicationResponse,
    ApplicationListResponse,
    ApplicationStatsResponse,
)
from app.modules.applications.service import (
    create_application,
    get_application,
    list_applications,
    update_application,
    delete_application,
    get_application_stats,
)


router = APIRouter(
    prefix="/api/applications",
    tags=["Application Tracker"],
)


@router.post(
    "",
    response_model=ApplicationResponse,
    status_code=201,
)
def create(
    data: ApplicationCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return create_application(db, user.id, data)


@router.get("", response_model=ApplicationListResponse)
def list_all(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    status: ApplicationStatus | None = None,
    search: str | None = Query(default=None, max_length=255),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return list_applications(
        db,
        user.id,
        page,
        page_size,
        status,
        search,
    )


@router.get(
    "/stats",
    response_model=ApplicationStatsResponse,
)
def get_stats(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return get_application_stats(db, user.id)


@router.get(
    "/{application_id}",
    response_model=ApplicationResponse,
)
def get_one(
    application_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return get_application(db, user.id, application_id)


@router.patch(
    "/{application_id}",
    response_model=ApplicationResponse,
)
def update(
    application_id: UUID,
    data: ApplicationUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return update_application(
        db, user.id, application_id, data
    )


@router.delete(
    "/{application_id}",
    status_code=204,
    response_class=Response,
)
def delete(
    application_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    delete_application(db, user.id, application_id)
    return Response(status_code=204)
