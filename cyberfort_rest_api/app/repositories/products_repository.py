# products_repository.py
from sqlalchemy.orm import Session
import uuid
from app.models import models
from app.dtos import schemas
from sqlalchemy.orm import joinedload

# Product CRUD operations
def get_product(db: Session, product_id: uuid.UUID):
    return db.query(models.Products).filter(models.Products.id == product_id).first()

def get_products(db: Session, skip: int = 0, limit: int = 100):
    products = db.query(models.Products).offset(skip).limit(limit).all()

    # Enhance products with related information
    for product in products:
        # Get product status
        status = db.query(models.ProductStatuses).filter(models.ProductStatuses.id == product.product_status_id).first()
        if status:
            product.product_status = status.status

        # Get economic operator
        operator = db.query(models.EconomicOperators).filter(models.EconomicOperators.id == product.economic_operator_id).first()
        if operator:
            product.economic_operator = operator.name

        # Get product type
        product_type = db.query(models.ProductTypes).filter(models.ProductTypes.id == product.product_type_id).first()
        if product_type:
            product.product_type = product_type.name

    return products

def create_product(db: Session, product: dict):
    db_product = models.Products(
        product_name=product["product_name"],
        product_version=product["product_version"],
        justification=product["justification"],
        license_model=product["license_model"],
        description=product["description"],
        product_status_id=uuid.UUID(product["product_status_id"]),
        economic_operator_id=uuid.UUID(product["economic_operator_id"]),
        product_type_id=uuid.UUID(product["product_type_id"])
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: uuid.UUID, product: dict):
    db_product = get_product(db, product_id)
    if db_product:
        db_product.product_name = product["product_name"]
        db_product.product_version = product["product_version"]
        db_product.justification = product["justification"]
        db_product.license_model = product["license_model"]
        db_product.description = product["description"]
        db_product.product_status_id = uuid.UUID(product["product_status_id"])
        db_product.economic_operator_id = uuid.UUID(product["economic_operator_id"])
        db_product.product_type_id = uuid.UUID(product["product_type_id"])
        db.commit()
        db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: uuid.UUID):
    db_product = get_product(db, product_id)
    if db_product:
        db.delete(db_product)
        db.commit()
    return db_product

# Product Status CRUD operations
def get_product_status(db: Session, status_id: uuid.UUID):
    return db.query(models.ProductStatuses).filter(models.ProductStatuses.id == status_id).first()

def get_product_statuses(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.ProductStatuses).offset(skip).limit(limit).all()

# Economic Operator CRUD operations
def get_economic_operator(db: Session, operator_id: uuid.UUID):
    return db.query(models.EconomicOperators).filter(models.EconomicOperators.id == operator_id).first()

def get_economic_operators(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.EconomicOperators).offset(skip).limit(limit).all()

# Product Type CRUD operations
def get_product_type(db: Session, type_id: uuid.UUID):
    return db.query(models.ProductTypes).filter(models.ProductTypes.id == type_id).first()

def get_product_types(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.ProductTypes).offset(skip).limit(limit).all()
