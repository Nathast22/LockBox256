"""POST /api/text/encrypt y POST /api/text/decrypt"""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.schemas.responses import (
    TextDecryptRequest,
    TextDecryptResponse,
    TextEncryptRequest,
    TextEncryptResponse,
)
from app.services import crypto_service

router = APIRouter(prefix="/text", tags=["text"])


@router.post("/encrypt")
def encrypt_text(
    body: TextEncryptRequest, settings: Annotated[Settings, Depends(get_settings)]
) -> TextEncryptResponse:
    """Cifra un texto y lo devuelve como 'LB256:<base64>'."""
    token, digest = crypto_service.encrypt_text(body.text, body.password, settings.pbkdf2_iterations)
    return TextEncryptResponse(ciphertext=token, sha256=digest.hex())


@router.post("/decrypt")
def decrypt_text(body: TextDecryptRequest) -> TextDecryptResponse:
    """Descifra un texto 'LB256:...' y verifica su integridad con SHA-256."""
    text, result = crypto_service.decrypt_text(body.ciphertext, body.password)
    return TextDecryptResponse(
        text=text,
        stored_sha256=result.stored_sha256.hex(),
        computed_sha256=result.computed_sha256.hex(),
        integrity=result.integrity_ok,
    )
