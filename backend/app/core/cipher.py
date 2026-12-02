"""Cifrado y descifrado con AES-256-GCM."""

import os

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from app.core.exceptions import DecryptionError

NONCE_LENGTH = 12  # 96 bits, el tamaño recomendado para GCM
TAG_LENGTH = 16  # GCM añade un tag de autenticación de 128 bits al final


def generate_nonce() -> bytes:
    """Nonce aleatorio; nunca debe repetirse con la misma clave."""
    return os.urandom(NONCE_LENGTH)


def encrypt(key: bytes, nonce: bytes, plaintext: bytes, aad: bytes) -> bytes:
    """Cifra y autentica. Devuelve el texto cifrado con el tag al final.

    `aad` (associated data) no se cifra pero sí se autentica: si alguien lo
    modifica, el descifrado falla. Se usa para proteger la cabecera.
    """
    return AESGCM(key).encrypt(nonce, plaintext, aad)


def decrypt(key: bytes, nonce: bytes, ciphertext: bytes, aad: bytes) -> bytes:
    """Verifica el tag y descifra. Lanza DecryptionError si la clave es incorrecta
    o si el texto cifrado o la cabecera fueron alterados."""
    try:
        return AESGCM(key).decrypt(nonce, ciphertext, aad)
    except InvalidTag as exc:
        raise DecryptionError("Contraseña incorrecta o datos alterados") from exc
