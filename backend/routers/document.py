from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from services.document_service import create_document
from services.ai_service import chat_with_ai

router = APIRouter()

class DocumentRequest(BaseModel):
    type: str  # "slide" | "spreadsheet" | "powershell" | "markdown" | "csv"
    title: str
    prompt: str
    user_id: Optional[str] = None

@router.post("/create")
async def create_doc(req: DocumentRequest):
    try:
        # Pede para a IA gerar o conteudo
        system_map = {
            "slide": "Gere conteudo para uma apresentacao de slides. Separe cada slide com linha em branco dupla. Maximo 8 slides.",
            "spreadsheet": "Gere dados em formato de tabela com | separando colunas. Primeira linha sao os cabecalhos.",
            "powershell": "Gere um script PowerShell completo, comentado e funcional.",
            "csv": "Gere dados em formato CSV. Primeira linha sao os cabecalhos.",
            "markdown": "Gere um documento Markdown bem estruturado."
        }
        
        system = system_map.get(req.type, "Gere o conteudo solicitado.")
        messages = [{"role": "user", "content": req.prompt}]
        ai_content = await chat_with_ai(messages, system_prompt=system)
        
        result = await create_document(req.type, req.title, req.prompt, ai_content)
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))