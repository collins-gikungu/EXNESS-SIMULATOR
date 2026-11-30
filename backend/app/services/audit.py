import uuid

from sqlalchemy.orm import Session

from ..models import AuditLog


def audit(
    db: Session,
    *,
    actor_id: uuid.UUID | None,
    action: str,
    entity: str,
    entity_id: str | None = None,
    meta: dict | None = None,
    ip: str | None = None,
) -> None:
    """Never put passwords or tokens in meta."""
    db.add(AuditLog(actor_id=actor_id, action=action, entity=entity, entity_id=entity_id, meta=meta or {}, ip=ip))
