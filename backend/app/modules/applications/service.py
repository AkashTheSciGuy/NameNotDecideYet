from math import ceil
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.modules.applications.models import (
    Application,
    ApplicationStatus,
)
from app.modules.applications.schemas import (
    ApplicationCreate,
    ApplicationUpdate,
)


def create_application(
    db: Session,
    user_id: UUID,
    data: ApplicationCreate,
) -> Application:
    application = Application(
        user_id=user_id,
        **data.model_dump(mode="json", exclude={"applied_date"}),
        applied_date=data.applied_date,
    )

    db.add(application)
    db.commit()
    db.refresh(application)

    return application


def get_application(
    db: Session,
    user_id: UUID,
    application_id: UUID,
) -> Application:
    application = db.scalar(
        select(Application).where(
            Application.id == application_id,
            Application.user_id == user_id,
        )
    )

    if application is None:
        raise HTTPException(
            status_code=404,
            detail="Application not found",
        )

    return application


def list_applications(
    db: Session,
    user_id: UUID,
    page: int = 1,
    page_size: int = 10,
    status: ApplicationStatus | None = None,
    search: str | None = None,
):
    filters = [Application.user_id == user_id]

    if status is not None:
        filters.append(Application.status == status)

    if search and search.strip():
        term = search.strip()
        filters.append(
            or_(
                Application.company_name.icontains(
                    term, autoescape=True
                ),
                Application.job_role.icontains(
                    term, autoescape=True
                ),
            )
        )

    total = db.scalar(
        select(func.count(Application.id)).where(*filters)
    ) or 0

    applications = db.scalars(
        select(Application)
        .where(*filters)
        .order_by(
            Application.created_at.desc(),
            Application.id.desc(),
        )
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    return {
        "items": applications,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": ceil(total / page_size),
    }


def update_application(
    db: Session,
    user_id: UUID,
    application_id: UUID,
    data: ApplicationUpdate,
) -> Application:
    application = get_application(
        db, user_id, application_id
    )

    updates = data.model_dump(exclude_unset=True)

    if updates.get("job_link") is not None:
        updates["job_link"] = str(updates["job_link"])

    for field, value in updates.items():
        setattr(application, field, value)

    db.commit()
    db.refresh(application)

    return application


def delete_application(
    db: Session,
    user_id: UUID,
    application_id: UUID,
) -> None:
    application = get_application(
        db, user_id, application_id
    )

    db.delete(application)
    db.commit()


def get_application_stats(
    db: Session,
    user_id: UUID,
) -> dict:
    rows = db.execute(
        select(
            Application.status,
            func.count(Application.id),
        )
        .where(Application.user_id == user_id)
        .group_by(Application.status)
    ).all()

    counts = {
        status.value: 0
        for status in ApplicationStatus
    }

    for status, count in rows:
        counts[status.value] = count

    total = sum(counts.values())

    active = (
        counts["applied"] +
        counts["interview"]
    )

    offer_rate = (
        round(counts["offer"] / total * 100, 2)
        if total > 0 else 0.0
    )

    return {
        "total": total,
        **counts,
        "active": active,
        "offer_rate": offer_rate,
    }
