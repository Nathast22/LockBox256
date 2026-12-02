"""Utilidades compartidas por las rutas: lectura de archivos subidos y nombres seguros."""

import re
from urllib.parse import quote

from fastapi import HTTPException, UploadFile, status

_UNSAFE_CHARS = re.compile(r'[\x00-\x1f\x7f"\\/:*?<>|]')


def read_upload(file: UploadFile, max_bytes: int) -> bytes:
    """Lee el archivo subido completo en memoria, respetando el tamaño máximo."""
    data = file.file.read(max_bytes + 1)
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"El archivo supera el máximo de {max_bytes // (1024 * 1024)} MB",
        )
    return data


def safe_filename(name: str | None, fallback: str = "archivo") -> str:
    """Deja solo el nombre base y quita caracteres peligrosos (evita path traversal)."""
    if not name:
        return fallback
    base = name.replace("\\", "/").rsplit("/", 1)[-1]
    base = _UNSAFE_CHARS.sub("_", base).strip(" .")
    return base[:200] or fallback


def content_disposition(filename: str) -> str:
    """Cabecera de descarga que soporta nombres con tildes o emojis (RFC 6266)."""
    ascii_name = filename.encode("ascii", "replace").decode("ascii").replace("?", "_")
    return f"attachment; filename=\"{ascii_name}\"; filename*=UTF-8''{quote(filename)}"
