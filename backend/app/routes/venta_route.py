from fastapi import APIRouter, Depends
from sqlalchemy import func
from datetime import date

from app.database import SessionLocal

from app.models.producto import Producto
from app.models.venta import Venta
from app.models.detalle_venta import DetalleVenta
from app.models.usuario import Usuario

from app.schemas.venta_schema import VentaCreate

from app.auth.auth_handler import verify_token

router = APIRouter()

# ======================================================
# REGISTRAR VENTA
# ======================================================
@router.post("/ventas")
def crear_venta(datos: VentaCreate, usuario=Depends(verify_token)):

    db = SessionLocal()

    try:
        total = 0
        detalles = []

        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return {"error": "Usuario no encontrado"}

        for item in datos.productos:

            producto = db.query(Producto).filter(
                Producto.id == item.producto_id,
                Producto.usuario_id == usuario_db.id
            ).first()

            if not producto:
                return {"error": "Producto no existe o no es tuyo"}

            if producto.stock < item.cantidad:
                return {"error": f"Stock insuficiente para {producto.nombre}"}

            subtotal = producto.precio * item.cantidad
            total += subtotal

            producto.stock -= item.cantidad

            detalles.append({
                "producto_id": producto.id,
                "producto": producto.nombre,
                "cantidad": item.cantidad,
                "precio_unitario": producto.precio,
                "subtotal": subtotal
            })

        nueva_venta = Venta(
            usuario_id=usuario_db.id,
            total=total
        )

        db.add(nueva_venta)
        db.commit()
        db.refresh(nueva_venta)

        for item in detalles:
            detalle = DetalleVenta(
                venta_id=nueva_venta.id,
                producto_id=item["producto_id"],
                cantidad=item["cantidad"],
                precio_unitario=item["precio_unitario"],
                subtotal=item["subtotal"]
            )
            db.add(detalle)

        db.commit()

        return {
            "mensaje": "Venta registrada",
            "venta_id": nueva_venta.id,
            "total": total
        }

    except Exception as e:
        db.rollback()
        return {"error": str(e)}

    finally:
        db.close()


# ======================================================
# LISTAR VENTAS (POR USUARIO)
# ======================================================
@router.get("/ventas")
def listar_ventas(usuario=Depends(verify_token)):

    db = SessionLocal()

    try:
        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return []

        ventas = db.query(Venta).filter(
            Venta.usuario_id == usuario_db.id
        ).all()

        resultado = []

        for venta in ventas:

            detalles = db.query(DetalleVenta).filter(
                DetalleVenta.venta_id == venta.id
            ).all()

            productos = []

            for d in detalles:
                producto = db.query(Producto).filter(
                    Producto.id == d.producto_id
                ).first()

                productos.append({
                    "producto": producto.nombre,
                    "cantidad": d.cantidad,
                    "precio_unitario": d.precio_unitario,
                    "subtotal": d.subtotal
                })

            resultado.append({
                "id": venta.id,
                "total": venta.total,
                "fecha": venta.fecha,
                "detalles": productos
            })

        return resultado

    finally:
        db.close()


# ======================================================
# ELIMINAR VENTA
# ======================================================
@router.delete("/ventas/{venta_id}")
def eliminar_venta(venta_id: int, usuario=Depends(verify_token)):

    db = SessionLocal()

    try:
        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return {"error": "Usuario no encontrado"}

        venta = db.query(Venta).filter(
            Venta.id == venta_id,
            Venta.usuario_id == usuario_db.id
        ).first()

        if not venta:
            return {"error": "Venta no encontrada"}

        detalles = db.query(DetalleVenta).filter(
            DetalleVenta.venta_id == venta_id
        ).all()

        for detalle in detalles:
            producto = db.query(Producto).filter(
                Producto.id == detalle.producto_id
            ).first()

            producto.stock += detalle.cantidad
            db.delete(detalle)

        db.delete(venta)
        db.commit()

        return {"mensaje": "Venta eliminada"}

    finally:
        db.close()


# ======================================================
# REPORTE HOY
# ======================================================
@router.get("/ventas/reportes/hoy")
def ventas_hoy(usuario=Depends(verify_token)):

    db = SessionLocal()

    try:
        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return {"cantidad_ventas": 0, "total_vendido": 0}

        hoy = date.today()

        ventas = db.query(Venta).filter(
            Venta.usuario_id == usuario_db.id,
            func.date(Venta.fecha) == hoy
        ).all()

        total = sum(v.total for v in ventas)

        return {
            "cantidad_ventas": len(ventas),
            "total_vendido": total
        }

    finally:
        db.close()


# ======================================================
# PRODUCTOS MÁS VENDIDOS
# ======================================================
@router.get("/ventas/reportes/productos-mas-vendidos")
def productos_mas_vendidos(usuario=Depends(verify_token)):

    db = SessionLocal()

    try:
        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return []

        resultados = db.query(
            Producto.nombre,
            func.sum(DetalleVenta.cantidad).label("cantidad_vendida")
        ).join(DetalleVenta, Producto.id == DetalleVenta.producto_id)\
         .join(Venta, Venta.id == DetalleVenta.venta_id)\
         .filter(Venta.usuario_id == usuario_db.id)\
         .group_by(Producto.nombre)\
         .all()

        return [
            {
                "producto": r[0],
                "cantidad_vendida": int(r[1])
            }
            for r in resultados
        ]

    finally:
        db.close()






# ======================================================
# 📊 VENTAS POR DÍA (PARA GRÁFICO)
# ======================================================
@router.get("/ventas/reportes/ventas-por-dia")
def ventas_por_dia(usuario=Depends(verify_token)):

    db = SessionLocal()

    try:
        usuario_db = db.query(Usuario).filter(
            Usuario.correo == usuario
        ).first()

        if not usuario_db:
            return []

        resultados = db.query(
            func.date(Venta.fecha).label("dia"),
            func.sum(Venta.total).label("total")
        ).filter(
            Venta.usuario_id == usuario_db.id
        ).group_by(
            func.date(Venta.fecha)
        ).order_by(
            func.date(Venta.fecha)
        ).all()

        return [
            {
                "dia": str(r.dia),
                "total": float(r.total)
            }
            for r in resultados
        ]

    finally:
        db.close()