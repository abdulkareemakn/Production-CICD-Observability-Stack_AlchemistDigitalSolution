from app.models.base import Base
from app.models.item import Item

# Import every model module here so Base.metadata knows about all tables
# (needed for create_all and Alembic autogenerate).

__all__ = ["Base", "Item"]
