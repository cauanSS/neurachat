import httpx
import urllib.parse
import os
import base64
from pathlib import Path

async def generate_image(prompt: str, width: int = 1024, height: int = 1024, style: str = "realistic") -> dict:
    """
    Gera imagem usando Pollinations.ai (GRATIS, sem chave)
    Retorna URL e base64 da imagem
    """
    style_prompts = {
        "realistic": "photorealistic, ultra detailed, 8k, professional photography",
        "artistic": "digital art, artistic, vibrant colors, masterpiece",
        "anime": "anime style, manga, detailed illustration",
        "minimal": "minimalist design, clean, simple, modern"
    }
    
    enhanced = f"{prompt}, {style_prompts.get(style, style_prompts['realistic'])}"
    encoded = urllib.parse.quote(enhanced)
    
    url = f"https://image.pollinations.ai/prompt/{encoded}?width={width}&height={height}&nologo=true&enhance=true"
    
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.get(url)
            if response.status_code == 200:
                img_bytes = response.content
                b64 = base64.b64encode(img_bytes).decode("utf-8")
                return {
                    "success": True,
                    "url": url,
                    "base64": b64,
                    "prompt": enhanced,
                    "width": width,
                    "height": height
                }
    except Exception as e:
        print(f"Erro ao gerar imagem: {e}")
    
    return {"success": False, "error": "Falha ao gerar imagem"}