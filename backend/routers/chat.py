from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional, List
from services.ai_service import chat_with_ai, generate_code
from services.web_search_service import search_web
from services.user_memory_service import build_user_context, update_user_memory
from services.image_service import generate_image

router = APIRouter()

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    project_context: Optional[str] = None
    mode: Optional[str] = "chat"  # "chat" | "code"
    search_web: Optional[bool] = False
    user_id: Optional[str] = None

class ImageRequest(BaseModel):
    prompt: str
    width: Optional[int] = 1024
    height: Optional[int] = 1024
    style: Optional[str] = "realistic"

@router.post("/message")
async def send_message(req: ChatRequest):
    try:
        messages = [{"role": m.role, "content": m.content} for m in req.messages]
        
        # Contexto do usuario
        user_context = ""
        if req.user_id:
            user_context = await build_user_context(req.user_id)
        
        # Busca web se solicitado
        search_context = ""
        if req.search_web and messages:
            last_msg = messages[-1]["content"]
            results = await search_web(last_msg[:200])
            if results:
                search_context = "Resultados da web:\n" + "\n".join(
                    f"- {r['title']}: {r['snippet'][:200]}" for r in results[:3]
                )
        
        # Monta system prompt
        system = ""
        if req.project_context:
            system += f"Contexto do projeto: {req.project_context}\n\n"
        if user_context:
            system += user_context + "\n\n"
        if search_context:
            system += search_context + "\n\n"
        
        if req.mode == "code":
            result = await generate_code(messages, project_context=req.project_context or "")
            response_text = result["response"]
        else:
            response_text = await chat_with_ai(messages, system_prompt=system if system else None)
        
        # Atualiza memoria do usuario
        if req.user_id and messages:
            await update_user_memory(req.user_id, messages[-1]["content"], response_text)
        
        return {"response": response_text, "mode": req.mode}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/image")
async def create_image(req: ImageRequest):
    try:
        result = await generate_image(req.prompt, req.width, req.height, req.style)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))