# routers/products_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from ..repositories import products_repository
from ..dtos import schemas
from ..database.database import get_db
from ..services.auth_service import get_current_active_user

router = APIRouter(prefix="/products", tags=["products"], responses={404: {"description": "Not found"}})

@router.get("", response_model=List[schemas.ProductResponse])
def get_all_products(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        products = products_repository.get_products(db, current_user, skip=skip, limit=limit)
        return products
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching products: {str(e)}"
        )

@router.get("/statuses", response_model=List[schemas.ProductStatusResponse])
def get_all_product_statuses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        statuses = products_repository.get_product_statuses(db, skip=skip, limit=limit)
        return statuses
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching product statuses: {str(e)}"
        )

@router.get("/economic-operators", response_model=List[schemas.EconomicOperatorResponse])
def get_all_economic_operators(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        operators = products_repository.get_economic_operators(db, skip=skip, limit=limit)
        return operators
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching economic operators: {str(e)}"
        )

@router.get("/types", response_model=List[schemas.ProductTypeResponse])
def get_all_product_types(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        types = products_repository.get_product_types(db, skip=skip, limit=limit)
        return types
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching product types: {str(e)}"
        )

@router.get("/criticalities", response_model=List[schemas.CriticalityResponse])
def get_all_criticalities(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        criticalities = products_repository.get_criticalities(db, skip=skip, limit=limit)
        return criticalities
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching criticalities: {str(e)}"
        )

@router.post("", response_model=schemas.ProductResponse)
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        return products_repository.create_product(db=db, product=product.model_dump(), current_user=current_user)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while creating the product: {str(e)}"
        )

@router.put("/{product_id}", response_model=schemas.ProductResponse)
def update_product(product_id: str, product: schemas.ProductUpdate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        product_data = product.model_dump()
        return products_repository.update_product(db=db, product_id=uuid.UUID(product_id), product=product_data, current_user=current_user)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while updating the product: {str(e)}"
        )

@router.delete("/{product_id}")
def delete_product(product_id: str, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        product = products_repository.delete_product(db=db, product_id=uuid.UUID(product_id), current_user=current_user)
        if product is None:
            raise HTTPException(status_code=404, detail="Product not found")
        return {"message": "Product deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while deleting the product: {str(e)}"
        )
