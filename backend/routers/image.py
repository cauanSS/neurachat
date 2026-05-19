from fastapi import APIRouter, Depends
from pydantic import BaseModel
from services.image_service import generate_image
from services.firebase_service import get_current_user

router = APIRouter()

class ImageRequest(BaseModel):
    prompt: str

@router.post("/generate")
async def gen_image(body: ImageRequest, user=Depends(get_current_user)):
    url = await generate_image(body.prompt)
    return {"url": url}
