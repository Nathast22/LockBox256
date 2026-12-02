"""Punto de entrada de la API: crea la app FastAPI, configura CORS e incluye los routers.

Ejecutar (desde backend/):  uvicorn app.main:app --reload --port 8000
"""

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address
from starlette.formparsers import MultiPartParser

from app.api.routes import files, health, text
from app.config import get_settings
from app.core.exceptions import DecryptionError, InvalidFileFormat

settings = get_settings()

# Starlette pasa a disco los archivos subidos de más de 1 MB. Subimos el umbral
# al tamaño máximo permitido para que los archivos nunca se escriban en disco.
MultiPartParser.spool_max_size = settings.max_file_bytes

app = FastAPI(
    title="LockBox256 API",
    description="Cifrado de archivos y textos con AES-256-GCM, PBKDF2 y SHA-256.",
    version="1.0.0",
)

# --- Limitación de peticiones por IP (evita fuerza bruta y abuso) ---
limiter = Limiter(key_func=get_remote_address, default_limits=[settings.rate_limit])
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# --- CORS: solo el frontend puede llamar a la API desde el navegador ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
    expose_headers=[
        "Content-Disposition",
        "X-Original-SHA256",
        "X-Stored-SHA256",
        "X-Computed-SHA256",
        "X-Integrity",
    ],
)


# --- Rechazo temprano de subidas demasiado grandes ---
@app.middleware("http")
async def limit_upload_size(request: Request, call_next):
    content_length = request.headers.get("content-length")
    # Margen de 1 MB para los demás campos del formulario
    if content_length and int(content_length) > settings.max_file_bytes + 1024 * 1024:
        return JSONResponse(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            content={
                "code": "file_too_large",
                "detail": f"El archivo supera el máximo de {settings.max_file_mb} MB",
            },
        )
    return await call_next(request)


# --- Errores del núcleo -> respuestas HTTP con mensajes genéricos ---
@app.exception_handler(InvalidFileFormat)
async def invalid_format_handler(_: Request, exc: InvalidFileFormat) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={"code": "invalid_format", "detail": str(exc)},
    )


@app.exception_handler(DecryptionError)
async def decryption_error_handler(_: Request, __: DecryptionError) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "code": "decryption_failed",
            "detail": "Contraseña incorrecta o archivo alterado",
        },
    )


app.include_router(health.router, prefix="/api")
app.include_router(files.router, prefix="/api")
app.include_router(text.router, prefix="/api")
