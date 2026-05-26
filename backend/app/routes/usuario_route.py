from fastapi import APIRouter

from app.schemas.usuario_schema import UsuarioCreate
from app.schemas.login_schema import LoginSchema

from app.models.usuario import Usuario

from app.database import SessionLocal

from app.utils.security import (
    hash_password,
    verify_password
)

from app.auth.auth_handler import create_access_token


router = APIRouter()


# =========================
# REGISTRO DE USUARIO
# =========================
@router.post("/register")
def register(usuario: UsuarioCreate):

    db = SessionLocal()

    # Encriptar contraseña
    hashed_password = hash_password(usuario.password)

    # Crear usuario
    nuevo_usuario = Usuario(
        nombre=usuario.nombre,
        correo=usuario.correo,
        password=hashed_password
    )

    # Guardar en PostgreSQL
    db.add(nuevo_usuario)

    db.commit()

    db.refresh(nuevo_usuario)

    return {
        "mensaje": "Usuario creado correctamente"
    }


# =========================
# LOGIN
# =========================
@router.post("/login")
def login(datos: LoginSchema):

    db = SessionLocal()

    # Buscar usuario
    usuario = db.query(Usuario).filter(
        Usuario.correo == datos.correo
    ).first()

    # Validar correo
    if not usuario:
        return {
            "error": "Correo incorrecto"
        }

    # Validar contraseña
    password_correcta = verify_password(
        datos.password,
        usuario.password
    )

    if not password_correcta:
        return {
            "error": "Contraseña incorrecta"
        }

    # Crear token JWT
    token = create_access_token(
        data={
            "sub": usuario.correo
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }