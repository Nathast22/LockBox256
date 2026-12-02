"""Modelos Pydantic de entrada y salida de la API."""

from pydantic import BaseModel, Field

MIN_PASSWORD_LENGTH = 8
MAX_PASSWORD_LENGTH = 1024
MAX_TEXT_LENGTH = 100_000


class TextEncryptRequest(BaseModel):
    text: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH)
    password: str = Field(min_length=MIN_PASSWORD_LENGTH, max_length=MAX_PASSWORD_LENGTH)


class TextEncryptResponse(BaseModel):
    ciphertext: str
    sha256: str


class TextDecryptRequest(BaseModel):
    ciphertext: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH * 2)
    password: str = Field(min_length=1, max_length=MAX_PASSWORD_LENGTH)


class TextDecryptResponse(BaseModel):
    text: str
    stored_sha256: str
    computed_sha256: str
    integrity: bool


class ErrorResponse(BaseModel):
    code: str
    detail: str
