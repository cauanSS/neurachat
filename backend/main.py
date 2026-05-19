from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

load_dotenv()

# Inicializa Firebase Admin (opcional)
def init_firebase():
    try:
        import firebase_admin
        from firebase_admin import credentials
        if not firebase_admin._apps:
            sa_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "./firebase_service_account.json")
            if os.path.exists(sa_path):
                cred = credentials.Certificate(sa_path)
                firebase_admin.initialize_app(cred)
                print("Firebase inicializado com sucesso")
            else:
                print("Aviso: firebase_service_account.json nao encontrado")
    except Exception as e:
        print(f"Aviso: Firebase nao configurado: {e}")

init_firebase()

app = FastAPI(title="NeuraChat API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from routers import chat, auth, document

app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(document.router, prefix="/api/document", tags=["document"])

@app.get("/")
def root():
    return {"status": "NeuraChat API online", "version": "2.0.0"}

@app.get("/health")
def health():
    return {"ok": True}