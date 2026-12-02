"""POST /api/files/encrypt y POST /api/files/decrypt

Las rutas son funciones normales (no async): FastAPI las ejecuta en un hilo
aparte, así PBKDF2 (que tarda a propósito) no bloquea al resto del servidor.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Response, UploadFile

from app.api.deps import content_disposition, read_upload, safe_filename
from app.config import Settings, get_settings
from app.schemas.responses import MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH
from app.services import crypto_service

router = APIRouter(prefix="/files", tags=["files"])

ENC_EXTENSION = ".enc"


@router.post("/encrypt", response_class=Response)
def encrypt_file(
    file: Annotated[UploadFile, File()],
    password: Annotated[
        str, Form(min_length=MIN_PASSWORD_LENGTH, max_length=MAX_PASSWORD_LENGTH)
    ],
    settings: Annotated[Settings, Depends(get_settings)],
) -> Response:
    """Cifra cualquier archivo. Devuelve el .enc y el SHA-256 del original en X-Original-SHA256."""
    data = read_upload(file, settings.max_file_bytes)
    result = crypto_service.encrypt_bytes(data, password, settings.pbkdf2_iterations)

    filename = safe_filename(file.filename) + ENC_EXTENSION
    return Response(
        content=result.data,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": content_disposition(filename),
            "X-Original-SHA256": result.plaintext_sha256.hex(),
        },
    )


@router.post("/decrypt", response_class=Response)
def decrypt_file(
    file: Annotated[UploadFile, File()],
    password: Annotated[str, Form(min_length=1, max_length=MAX_PASSWORD_LENGTH)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> Response:
    """Descifra un .enc y compara el SHA-256 guardado con el del resultado.

    Devuelve el archivo original y, en cabeceras, los dos hashes y X-Integrity (ok/fail).
    """
    data = read_upload(file, settings.max_file_bytes)
    result = crypto_service.decrypt_bytes(data, password)

    name = safe_filename(file.filename, fallback="archivo.enc")
    if name.lower().endswith(ENC_EXTENSION) and len(name) > len(ENC_EXTENSION):
        name = name[: -len(ENC_EXTENSION)]
    else:
        name += ".descifrado"

    return Response(
        content=result.data,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": content_disposition(name),
            "X-Stored-SHA256": result.stored_sha256.hex(),
            "X-Computed-SHA256": result.computed_sha256.hex(),
            "X-Integrity": "ok" if result.integrity_ok else "fail",
        },
    )
