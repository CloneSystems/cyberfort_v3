# products_repository.py
from sqlalchemy.orm import Session
import uuid
from app.models import models
from app.dtos import schemas
from sqlalchemy.orm import joinedload

# Product CRUD operations
def get_product(db: Session, product_id: uuid.UUID, current_user: schemas.UserBase = None):
    query = db.query(models.Products).filter(models.Products.id == product_id)
    
    # Filter by organization for non-super_admin users
    if current_user and current_user.role_name != "super_admin":
        query = query.filter(models.Products.organisation_id == current_user.organisation_id)
    
    return query.first()

def get_products(db: Session, current_user: schemas.UserBase = None, skip: int = 0, limit: int = 100):
    query = db.query(models.Products)
    
    # Filter by organization for non-super_admin users
    if current_user and current_user.role_name != "super_admin":
        query = query.filter(models.Products.organisation_id == current_user.organisation_id)
    
    products = query.offset(skip).limit(limit).all()

    # Enhance products with related information
    for product in products:
        # Get product status
        status = db.query(models.ProductStatuses).filter(models.ProductStatuses.id == product.product_status_id).first()
        if status:
            product.product_status = status.status

        # Get organization name
        organization = db.query(models.Organisations).filter(models.Organisations.id == product.organisation_id).first()
        if organization:
            product.organisation_name = organization.name

        # Get economic operator
        operator = db.query(models.EconomicOperators).filter(models.EconomicOperators.id == product.economic_operator_id).first()
        if operator:
            product.economic_operator = operator.name

        # Get product type
        product_type = db.query(models.ProductTypes).filter(models.ProductTypes.id == product.product_type_id).first()
        if product_type:
            product.product_type = product_type.name

        # Extract criticality_value from sbom field if stored there, otherwise use criticality label
        criticality_value = None
        original_sbom = product.sbom

        if product.sbom:
            try:
                import json
                sbom_data = json.loads(product.sbom)
                if isinstance(sbom_data, dict) and "criticality_value" in sbom_data:
                    criticality_value = sbom_data["criticality_value"]
                    original_sbom = sbom_data.get("sbom", "")
            except (json.JSONDecodeError, TypeError):
                # If it's not JSON, treat it as regular sbom
                pass

        # Restore original sbom value
        product.sbom = original_sbom

        # Set criticality display value
        if criticality_value:
            product.criticality = criticality_value
        elif product.criticality_id:
            criticality = db.query(models.Criticalities).filter(models.Criticalities.id == product.criticality_id).first()
            if criticality:
                product.criticality = criticality.label

    return products

def create_product(db: Session, product: dict, current_user: schemas.UserBase = None):
    criticality_id = None
    if product.get("criticality_id"):
        criticality_id = uuid.UUID(product["criticality_id"])

    # Store criticality_value in sbom field if provided, otherwise use the original sbom
    sbom_value = product.get("sbom", "")
    if product.get("criticality_value"):
        # Store both sbom and criticality_value in JSON format
        import json
        sbom_data = {
            "sbom": sbom_value,
            "criticality_value": product["criticality_value"]
        }
        sbom_value = json.dumps(sbom_data)

    db_product = models.Products(
        product_name=product["product_name"],
        product_version=product["product_version"],
        justification=product["justification"],
        license_model=product["license_model"],
        description=product["description"],
        sbom=sbom_value,
        product_status_id=uuid.UUID(product["product_status_id"]),
        economic_operator_id=uuid.UUID(product["economic_operator_id"]),
        product_type_id=uuid.UUID(product["product_type_id"]),
        criticality_id=criticality_id,
        organisation_id=current_user.organisation_id if current_user else None
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: uuid.UUID, product: dict, current_user: schemas.UserBase = None):
    db_product = get_product(db, product_id, current_user)
    if db_product:
        criticality_id = None
        if product.get("criticality_id"):
            criticality_id = uuid.UUID(product["criticality_id"])

        # Store criticality_value in sbom field if provided, otherwise use the original sbom
        sbom_value = product.get("sbom", "")
        if product.get("criticality_value"):
            # Store both sbom and criticality_value in JSON format
            import json
            sbom_data = {
                "sbom": sbom_value,
                "criticality_value": product["criticality_value"]
            }
            sbom_value = json.dumps(sbom_data)

        db_product.product_name = product["product_name"]
        db_product.product_version = product["product_version"]
        db_product.justification = product["justification"]
        db_product.license_model = product["license_model"]
        db_product.description = product["description"]
        db_product.sbom = sbom_value
        db_product.product_status_id = uuid.UUID(product["product_status_id"])
        db_product.economic_operator_id = uuid.UUID(product["economic_operator_id"])
        db_product.product_type_id = uuid.UUID(product["product_type_id"])
        db_product.criticality_id = criticality_id
        db.commit()
        db.refresh(db_product)

    return db_product

def delete_product(db: Session, product_id: uuid.UUID, current_user: schemas.UserBase = None):
    db_product = get_product(db, product_id, current_user)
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

# Criticality CRUD operations
def get_criticality(db: Session, criticality_id: uuid.UUID):
    return db.query(models.Criticalities).filter(models.Criticalities.id == criticality_id).first()

def get_criticalities(db: Session, skip: int = 0, limit: int = 100):
    criticalities = db.query(models.Criticalities).offset(skip).limit(limit).all()

    # Enhance criticalities with their options
    for criticality in criticalities:
        options = db.query(models.CriticalityOptions).filter(
            models.CriticalityOptions.criticality_id == criticality.id
        ).all()
        criticality.options = options

    return criticalities

def get_criticality_options(db: Session, criticality_id: uuid.UUID):
    return db.query(models.CriticalityOptions).filter(
        models.CriticalityOptions.criticality_id == criticality_id
    ).all()
