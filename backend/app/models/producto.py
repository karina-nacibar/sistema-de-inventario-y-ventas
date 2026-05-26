from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Date,
    ForeignKey
)

from app.database import Base


class Producto(Base):

    __tablename__ = "productos"

    # 🆔 ID
    id = Column(Integer, primary_key=True, index=True)

    # 👤 USUARIO DUEÑO DEL PRODUCTO
    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False   # 🔥 IMPORTANTE
    )

    # 🛒 INFORMACIÓN
    nombre = Column(String, nullable=False)

    categoria = Column(String, nullable=False)

    descripcion = Column(String, nullable=True)

    # 📦 INVENTARIO
    codigo_barras = Column(
        String,
        unique=True,
        index=True,
        nullable=False   #IMPORTANTE
    )

    precio = Column(Float, nullable=False)

    stock = Column(Integer, default=0)

    stock_minimo = Column(Integer, default=5)

    # 📅 FECHA
    fecha_vencimiento = Column(Date, nullable=True)