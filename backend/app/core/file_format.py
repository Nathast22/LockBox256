"""Formato del .enc: empaqueta y lee la cabecera.

Estructura (big-endian):

    | magic "LKBX" | versión | iteraciones | salt | nonce | SHA-256 del original | datos cifrados + tag |
    |      4B      |   1B    |     4B      | 16B  |  12B  |         32B          |         ...          |

La cabecera ocupa 69 bytes y no va cifrada (salt, nonce e iteraciones no son
secretos), pero se autentica con AES-GCM como associated data.
"""

import struct
from dataclasses import dataclass

from app.core.cipher import NONCE_LENGTH, TAG_LENGTH
from app.core.exceptions import InvalidFileFormat
from app.core.hashing import SHA256_LENGTH
from app.core.kdf import SALT_LENGTH

MAGIC = b"LKBX"
VERSION = 1

# Límites para las iteraciones leídas de un archivo: evita que un archivo
# manipulado pida millones de millones de iteraciones y bloquee el servidor.
MIN_ITERATIONS = 1_000
MAX_ITERATIONS = 10_000_000

_HEADER_FORMAT = f">4sBI{SALT_LENGTH}s{NONCE_LENGTH}s{SHA256_LENGTH}s"
HEADER_SIZE = struct.calcsize(_HEADER_FORMAT)


@dataclass(frozen=True)
class Header:
    iterations: int
    salt: bytes
    nonce: bytes
    plaintext_sha256: bytes

    def pack(self) -> bytes:
        return struct.pack(
            _HEADER_FORMAT,
            MAGIC,
            VERSION,
            self.iterations,
            self.salt,
            self.nonce,
            self.plaintext_sha256,
        )


def split(blob: bytes) -> tuple[Header, bytes, bytes]:
    """Separa un archivo cifrado en (cabecera, bytes de la cabecera, datos cifrados)."""
    if len(blob) < HEADER_SIZE + TAG_LENGTH:
        raise InvalidFileFormat("El archivo es demasiado corto para ser de LockBox256")

    raw_header = blob[:HEADER_SIZE]
    magic, version, iterations, salt, nonce, digest = struct.unpack(_HEADER_FORMAT, raw_header)

    if magic != MAGIC:
        raise InvalidFileFormat("No es un archivo cifrado por LockBox256")
    if version != VERSION:
        raise InvalidFileFormat(f"Versión de formato no soportada: {version}")
    if not MIN_ITERATIONS <= iterations <= MAX_ITERATIONS:
        raise InvalidFileFormat("Número de iteraciones fuera de rango")

    header = Header(iterations=iterations, salt=salt, nonce=nonce, plaintext_sha256=digest)
    return header, raw_header, blob[HEADER_SIZE:]
