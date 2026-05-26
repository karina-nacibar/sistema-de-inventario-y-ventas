from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.database import Base


class Venta(Base):

    __tablename__ = "ventas"

    id = Column(Integer, primary_key=True, index=True)

    usuario_id = Column(Integer, ForeignKey("usuarios.id"))

    total = Column(Float, nullable=False)

    fecha = Column(DateTime, default=datetime.utcnow)

    detalles = relationship("DetalleVenta", back_populates="venta")