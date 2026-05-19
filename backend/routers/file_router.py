# backend/routers/files.py
import os, shutil, zipfile, uuid
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from fastapi.responses import FileResponse
from services.firebase_service import get_current_user

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_TYPES = {
    "image/png", "image/jpeg", "image/gif", "image/webp",
    "application/pdf", "application/zip", "application/x-zip-compressed",
    "text/plain", "text/csv", "text/html", "text/css", "text/javascript",
    "application/json", "application/octet-stream",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}

@router.post("/upload")
async def upload_file(file: UploadFile = File(...), user=Depends(get_current_user)):
    if file.content_type not in ALLOWED_TYPES and not file.filename.endswith(('.py', '.js', '.jsx', '.ts', '.tsx', '.java', '.cpp', '.c', '.go', '.rs')):
        raise HTTPException(400, "Tipo de arquivo não suportado")

    file_id = str(uuid.uuid4())
    ext = os.path.splitext(file.filename)[1]
    save_path = os.path.join(UPLOAD_DIR, f"{file_id}{ext}")

    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Se for ZIP, extrai e lista conteúdo
    structure = None
    if file.filename.endswith('.zip'):
        extract_dir = os.path.join(UPLOAD_DIR, file_id)
        os.makedirs(extract_dir, exist_ok=True)
        with zipfile.ZipFile(save_path, 'r') as zf:
            zf.extractall(extract_dir)
            structure = zf.namelist()

    return {
        "file_id": file_id,
        "filename": file.filename,
        "path": save_path,
        "size": os.path.getsize(save_path),
        "type": file.content_type,
        "structure": structure,
    }

@router.get("/download/{file_id}")
async def download_file(file_id: str, user=Depends(get_current_user)):
    for f in os.listdir(UPLOAD_DIR):
        if f.startswith(file_id):
            return FileResponse(os.path.join(UPLOAD_DIR, f), filename=f)
    raise HTTPException(404, "Arquivo não encontrado")