# routers/notifications.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from ..repositories import crud
from ..dtos import schemas
from .. import models
from ..database.database import get_db

router = APIRouter(
    prefix="/notifications",
    tags=["notifications"],
    responses={404: {"description": "Not found"}},
)


@router.post("/", response_model=schemas.NotificationResponse, status_code=status.HTTP_201_CREATED)
def create_notification(notification: schemas.NotificationCreate, db: Session = Depends(get_db)):
    # Verify user exists
    db_user = crud.get_user(db, user_id=notification.user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    return crud.create_notification(db=db, notification=notification)


@router.get("/{notification_id}", response_model=schemas.NotificationResponse)
def read_notification(notification_id: uuid.UUID, db: Session = Depends(get_db)):
    notification = db.query(models.Notification).filter(models.Notification.id == notification_id).first()
    if notification is None:
        raise HTTPException(status_code=404, detail="Notification not found")
    return notification


@router.patch("/{notification_id}/read", response_model=schemas.NotificationResponse)
def mark_notification_read(notification_id: uuid.UUID, db: Session = Depends(get_db)):
    notification = db.query(models.Notification).filter(models.Notification.id == notification_id).first()
    if notification is None:
        raise HTTPException(status_code=404, detail="Notification not found")

    notification = crud.mark_notification_as_read(db, notification_id=notification_id)
    return notification


@router.delete("/{notification_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_notification(notification_id: uuid.UUID, db: Session = Depends(get_db)):
    notification = db.query(models.Notification).filter(models.Notification.id == notification_id).first()
    if notification is None:
        raise HTTPException(status_code=404, detail="Notification not found")

    db.delete(notification)
    db.commit()
    return None


@router.get("/user/{user_id}", response_model=List[schemas.NotificationResponse])
def read_user_notifications(
        user_id: uuid.UUID,
        skip: int = 0,
        limit: int = 100,
        unread_only: bool = False,
        db: Session = Depends(get_db)
):
    # Verify user exists
    db_user = crud.get_user(db, user_id=user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    query = db.query(models.Notification).filter(models.Notification.user_id == user_id)

    if unread_only:
        query = query.filter(models.Notification.is_read == False)

    notifications = query.offset(skip).limit(limit).all()
    return notifications


@router.post("/user/{user_id}/mark-all-read", status_code=status.HTTP_204_NO_CONTENT)
def mark_all_notifications_read(user_id: uuid.UUID, db: Session = Depends(get_db)):
    # Verify user exists
    db_user = crud.get_user(db, user_id=user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Mark all notifications as read
    db.query(models.Notification).filter(
        models.Notification.user_id == user_id,
        models.Notification.is_read == False
    ).update({"is_read": True})

    db.commit()
    return None