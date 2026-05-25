import firebase_admin
from firebase_admin import credentials, storage
from app.config import settings
import os

firebase_app = None

def init_firebase():
    global firebase_app
    if firebase_app:
        return firebase_app
        
    if not settings.FIREBASE_CREDENTIALS_PATH or not os.path.exists(settings.FIREBASE_CREDENTIALS_PATH):
        print("[WARNING] Firebase credentials not found. File uploads will fail.")
        return None
        
    cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
    firebase_app = firebase_admin.initialize_app(cred, {
        'storageBucket': settings.FIREBASE_STORAGE_BUCKET
    })
    return firebase_app

def get_bucket():
    if not firebase_app:
        init_firebase()
    if not firebase_app:
        return None
    return storage.bucket()
