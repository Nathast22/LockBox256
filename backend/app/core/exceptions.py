"""Errores propios del núcleo criptográfico."""


class LockBoxError(Exception):
    """Base de todos los errores de LockBox256."""


class InvalidFileFormat(LockBoxError):
    """Los datos no tienen el formato de un archivo cifrado por LockBox256."""


class DecryptionError(LockBoxError):
    """No se pudo descifrar: contraseña incorrecta o datos alterados.

    AES-GCM no permite distinguir entre los dos casos, y no conviene hacerlo:
    un mensaje distinto para cada uno le daría pistas a un atacante.
    """
