import firebase_admin
from firebase_admin import credentials, auth as fb_auth
from fastapi import HTTPException, Header
from typing import Optional
import os, json

_initialized = False

def _init():
    global _initialized
    if _initialized:
        return
    path = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "firebase_service_account.json")
    if os.path.exists(path):
        cred = credentials.Certificate(path)
        firebase_admin.initialize_app(cred)
        _initialized = True

def verify_token(id_token: str):
    _init()
    try:
        decoded = fb_auth.verify_id_token(id_token)
        return {"uid": decoded["uid"], "email": decoded.get("email"), "name": decoded.get("name")}
    except Exception:
        return None

async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Token não fornecido")
    token = authorization.split(" ")[1]
    user = verify_token(token)
    if not user:
        raise HTTPException(401, "Token inválido")
    return user
