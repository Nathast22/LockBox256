"""Orquesta el núcleo: cifrar/descifrar archivos y textos."""

import base64
import binascii
from dataclasses import dataclass

from app.core import cipher, file_format, hashing, kdf
from app.core.exceptions import InvalidFileFormat

# Los textos cifrados se devuelven como "LB256:<base64>", para poder copiarlos y
# para que la app reconozca un texto cifrado al pegarlo.
TEXT_PREFIX = "LB256:"


@dataclass(frozen=True)
class EncryptResult:
    data: bytes
    plaintext_sha256: bytes


@dataclass(frozen=True)
class DecryptResult:
    data: bytes
    stored_sha256: bytes
    computed_sha256: bytes

    @property
    def integrity_ok(self) -> bool:
        return hashing.hashes_match(self.stored_sha256, self.computed_sha256)


def encrypt_bytes(
    plaintext: bytes, password: str, iterations: int = kdf.DEFAULT_ITERATIONS
) -> EncryptResult:
    """Cifra cualquier contenido y devuelve el archivo .enc completo (cabecera + datos)."""
    digest = hashing.sha256(plaintext)
    salt = kdf.generate_salt()
    nonce = cipher.generate_nonce()
    key = kdf.derive_key(password, salt, iterations)

    header = file_format.Header(
        iterations=iterations, salt=salt, nonce=nonce, plaintext_sha256=digest
    ).pack()
    ciphertext = cipher.encrypt(key, nonce, plaintext, aad=header)
    return EncryptResult(data=header + ciphertext, plaintext_sha256=digest)


def decrypt_bytes(blob: bytes, password: str) -> DecryptResult:
    """Descifra un .enc y recalcula el SHA-256 para verificar la integridad.

    Lanza InvalidFileFormat si no es un archivo de LockBox256, y DecryptionError
    si la contraseña es incorrecta o el archivo fue alterado.
    """
    header, raw_header, ciphertext = file_format.split(blob)
    key = kdf.derive_key(password, header.salt, header.iterations)
    plaintext = cipher.decrypt(key, header.nonce, ciphertext, aad=raw_header)
    return DecryptResult(
        data=plaintext,
        stored_sha256=header.plaintext_sha256,
        computed_sha256=hashing.sha256(plaintext),
    )


def encrypt_text(text: str, password: str, iterations: int = kdf.DEFAULT_ITERATIONS) -> tuple[str, bytes]:
    """Cifra un texto y lo devuelve como 'LB256:<base64>' junto con su SHA-256."""
    result = encrypt_bytes(text.encode("utf-8"), password, iterations)
    token = TEXT_PREFIX + base64.urlsafe_b64encode(result.data).decode("ascii")
    return token, result.plaintext_sha256


def decrypt_text(token: str, password: str) -> tuple[str, DecryptResult]:
    """Descifra un texto con formato 'LB256:<base64>'."""
    token = token.strip()
    if not token.startswith(TEXT_PREFIX):
        raise InvalidFileFormat("El texto no empieza por LB256:")
    try:
        blob = base64.urlsafe_b64decode(token[len(TEXT_PREFIX):])
    except (binascii.Error, ValueError) as exc:
        raise InvalidFileFormat("El texto cifrado no es Base64 válido") from exc

    result = decrypt_bytes(blob, password)
    try:
        text = result.data.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise InvalidFileFormat("El contenido descifrado no es texto") from exc
    return text, result
