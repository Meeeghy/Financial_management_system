import random
import string

def generate_client_code() -> str:
    """Generates a plain text code like CLI-4821"""
    digits = ''.join(random.choices(string.digits, k=4))
    return f"CLI-{digits}"

def generate_worker_code() -> str:
    """Generates a plain text code like WRK-5521"""
    digits = ''.join(random.choices(string.digits, k=4))
    return f"WRK-{digits}"
