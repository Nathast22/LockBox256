"""Derivación de la clave: PBKDF2-HMAC-SHA256 -> clave de 256 bits."""

import os

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

KEY_LENGTH = 32  # 256 bits, para AES-256
SALT_LENGTH = 16  # 128 bits
DEFAULT_ITERATIONS = 600_000  # Recomendación de OWASP para PBKDF2-HMAC-SHA256


def generate_salt() -> bytes:
    """Salt aleatorio criptográficamente seguro, distinto para cada cifrado."""
    return os.urandom(SALT_LENGTH)


def derive_key(password: str, salt: bytes, iterations: int = DEFAULT_ITERATIONS) -> bytes:
    """Deriva una clave de 256 bits a partir de la contraseña y el salt.

    La misma contraseña con el mismo salt e iteraciones produce siempre la misma
    clave; por eso basta con guardar el salt y las iteraciones junto al archivo.
    """
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=KEY_LENGTH,
        salt=salt,
        iterations=iterations,
    )
    return kdf.derive(password.encode("utf-8"))
