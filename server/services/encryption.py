"""
API key encryption/decryption using Fernet (AES-128-CBC + HMAC-SHA256).
Keys are encrypted before storing in MongoDB and decrypted on demand.
"""

from cryptography.fernet import Fernet, InvalidToken
from config import APP_ENCRYPTION_KEY

_fernet: Fernet | None = None


def get_fernet() -> Fernet:
    """Initialise the Fernet cipher from the app encryption key."""
    global _fernet
    if _fernet is None:
        if not APP_ENCRYPTION_KEY:
            raise ValueError(
                "APP_ENCRYPTION_KEY is not set. Generate one with: "
                "python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\""
            )
        _fernet = Fernet(APP_ENCRYPTION_KEY.encode())
    return _fernet


def encrypt_key(plaintext: str) -> str:
    """Encrypt an API key for storage. Returns a base64 ciphertext string."""
    return get_fernet().encrypt(plaintext.encode("utf-8")).decode("utf-8")


def decrypt_key(ciphertext: str) -> str:
    """Decrypt an API key from storage. Returns the plaintext key."""
    try:
        return get_fernet().decrypt(ciphertext.encode("utf-8")).decode("utf-8")
    except InvalidToken:
        raise ValueError("Failed to decrypt API key — the encryption key may have changed")
