"""Hash SHA-256 de los datos sin cifrar."""

import hashlib
import hmac

SHA256_LENGTH = 32


def sha256(data: bytes) -> bytes:
    """Devuelve el SHA-256 de los datos (32 bytes)."""
    return hashlib.sha256(data).digest()


def hashes_match(a: bytes, b: bytes) -> bool:
    """Compara dos hashes en tiempo constante, para evitar ataques de temporización."""
    return hmac.compare_digest(a, b)
