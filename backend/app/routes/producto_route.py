from fastapi import APIRouter, Depends
from app.database import SessionLocal

from app.models.producto import Producto
from app.models.usuario import Usuario

from app.schemas.producto_schema import ProductoCreate
from app.auth.auth_handler import verify_token

router = APIRouter()

# =========================
# CREAR PRODUCTO
# =========================
@router.post("/productos")
def crear_producto(producto: ProductoCreate, usuario=Depends(verify_token)):
    db = SessionLocal()

    try:
        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return {"error": "Usuario no encontrado"}

        nuevo_producto = Producto(
            usuario_id=usuario_db.id,
            nombre=producto.nombre,
            categoria=producto.categoria,
            descripcion=producto.descripcion,
            codigo_barras=producto.codigo_barras,
            precio=producto.precio,
            stock=producto.stock,
            stock_minimo=producto.stock_minimo,
            fecha_vencimiento=producto.fecha_vencimiento
        )

        db.add(nuevo_producto)
        db.commit()
        db.refresh(nuevo_producto)

        return {
            "mensaje": "Producto creado correctamente",
            "producto": {
                "id": nuevo_producto.id,
                "nombre": nuevo_producto.nombre
            }
        }

    except Exception as e:
        db.rollback()
        return {"error": str(e)}

    finally:
        db.close()


# =========================
# LISTAR PRODUCTOS
# =========================
@router.get("/productos")
def listar_productos(usuario=Depends(verify_token)):
    db = SessionLocal()

    try:
        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return []

        productos = db.query(Producto).filter(
            Producto.usuario_id == usuario_db.id
        ).all()

        return productos

    finally:
        db.close()


# =========================
# ACTUALIZAR PRODUCTO
# =========================
@router.put("/productos/{producto_id}")
def actualizar_producto(producto_id: int, producto: ProductoCreate, usuario=Depends(verify_token)):
    db = SessionLocal()

    try:
        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return {"error": "Usuario no encontrado"}

        producto_db = db.query(Producto).filter(
            Producto.id == producto_id,
            Producto.usuario_id == usuario_db.id
        ).first()

        if not producto_db:
            return {"error": "Producto no encontrado"}

        producto_db.nombre = producto.nombre
        producto_db.categoria = producto.categoria
        producto_db.descripcion = producto.descripcion
        producto_db.codigo_barras = producto.codigo_barras
        producto_db.precio = producto.precio
        producto_db.stock = producto.stock
        producto_db.stock_minimo = producto.stock_minimo
        producto_db.fecha_vencimiento = producto.fecha_vencimiento

        db.commit()
        db.refresh(producto_db)

        return {"mensaje": "Producto actualizado correctamente"}

    except Exception as e:
        db.rollback()
        return {"error": str(e)}

    finally:
        db.close()


# =========================
# ELIMINAR PRODUCTO
# =========================
@router.delete("/productos/{producto_id}")
def eliminar_producto(producto_id: int, usuario=Depends(verify_token)):
    db = SessionLocal()

    try:
        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return {"error": "Usuario no encontrado"}

        producto_db = db.query(Producto).filter(
            Producto.id == producto_id,
            Producto.usuario_id == usuario_db.id
        ).first()

        if not producto_db:
            return {"error": "Producto no encontrado"}

        db.delete(producto_db)
        db.commit()

        return {"mensaje": "Producto eliminado correctamente"}

    except Exception as e:
        db.rollback()
        return {"error": str(e)}

    finally:
        db.close()