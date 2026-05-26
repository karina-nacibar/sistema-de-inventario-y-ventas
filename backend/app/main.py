from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.database import engine, Base

from app.models.usuario import Usuario
from app.models.producto import Producto
from app.models.venta import Venta
from app.models.detalle_venta import DetalleVenta

from app.utils.security import hash_password

from app.routes.usuario_route import router as usuario_router
from app.routes.producto_route import router as producto_router
from app.routes.venta_route import router as venta_router

from app.auth.auth_handler import verify_token

app = FastAPI()

# ✅ CORS CORRECTO
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ROUTERS
app.include_router(usuario_router)
app.include_router(producto_router)
app.include_router(venta_router)

# CREAR TABLAS
Base.metadata.create_all(bind=engine)

# RUTAS
@app.get("/")
def inicio():
    return {"mensaje": "Backend funcionando"}

@app.get("/test-db")
def test_db():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"mensaje": "Conexión exitosa a PostgreSQL"}
    except Exception as e:
        return {"error": str(e)}

@app.get("/hash")
def generar_hash():
    password = "123"
    hashed = hash_password(password)

    return {
        "password_original": password,
        "password_encriptada": hashed
    }

@app.get("/perfil")
def perfil(usuario=Depends(verify_token)):
    return {
        "mensaje": "Ruta protegida",
        "usuario": usuario
    }