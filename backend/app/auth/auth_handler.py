from datetime import datetime, timedelta
from jose import jwt, JWTError
from dotenv import load_dotenv

from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

import os

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")

security = HTTPBearer()

# =========================
# CREAR TOKEN JWT
# =========================
def create_access_token(data: dict):

    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=1)

    to_encode.update({"exp": expire})

    encoded_jwt = jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return encoded_jwt

# =========================
# VERIFICAR TOKEN
# =========================
def verify_token(
    credentials: HTTPAuthorizationCredentials = Security(security)
):

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        correo = payload.get("sub")

        if correo is None:
            raise HTTPException(
                status_code=401,
                detail="Token inválido"
            )

        return correo  

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Token inválido"
        )