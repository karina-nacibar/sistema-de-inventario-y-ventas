from pydantic import BaseModel


class ProductoCreate(BaseModel):

    nombre: str

    categoria: str

    descripcion: str

    codigo_barras: str

    precio: float

    stock: int

    stock_minimo: int

    fecha_vencimiento: str