"""
Servico para criacao de documentos (PPTX, XLSX, CSV, PS1, etc)
"""
import os
import base64
import json
import io
from datetime import datetime

async def create_document(doc_type: str, title: str, content: str, ai_response: str) -> dict:
    """
    Cria documento baseado no tipo
    doc_type: "slide" | "spreadsheet" | "powershell" | "markdown" | "csv"
    """
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{title.replace(' ', '_')}_{timestamp}"
    
    if doc_type == "powershell":
        return _create_ps1(filename, content, ai_response)
    elif doc_type == "markdown":
        return _create_markdown(filename, content, ai_response)
    elif doc_type == "csv":
        return _create_csv(filename, content, ai_response)
    elif doc_type == "slide":
        return _create_slide_html(filename, title, ai_response)
    elif doc_type == "spreadsheet":
        return _create_spreadsheet_html(filename, title, ai_response)
    else:
        return _create_markdown(filename, content, ai_response)

def _create_ps1(filename, prompt, content):
    script = f"""# {prompt}
# Gerado por NeuraChat em {datetime.now().strftime("%d/%m/%Y %H:%M")}

{content}
"""
    b64 = base64.b64encode(script.encode("utf-8")).decode()
    return {"filename": f"{filename}.ps1", "content_b64": b64, "type": "powershell", "mime": "text/plain"}

def _create_markdown(filename, prompt, content):
    md = f"""# {prompt}

{content}

---
*Gerado por NeuraChat em {datetime.now().strftime("%d/%m/%Y %H:%M")}*
"""
    b64 = base64.b64encode(md.encode("utf-8")).decode()
    return {"filename": f"{filename}.md", "content_b64": b64, "type": "markdown", "mime": "text/markdown"}

def _create_csv(filename, prompt, content):
    b64 = base64.b64encode(content.encode("utf-8")).decode()
    return {"filename": f"{filename}.csv", "content_b64": b64, "type": "csv", "mime": "text/csv"}

def _create_slide_html(filename, title, content):
    """Cria apresentacao HTML simples"""
    slides_text = content.split("\n\n")
    slides_html = ""
    for i, slide in enumerate(slides_text[:10]):
        if slide.strip():
            slides_html += f"""
        <div class="slide" id="slide-{i}">
            <div class="slide-content">
                <p>{slide.replace(chr(10), '<br>')}</p>
            </div>
            <div class="slide-number">{i+1}/{min(len(slides_text), 10)}</div>
        </div>"""
    
    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>{title}</title>
<style>
body {{ margin:0; font-family: 'Segoe UI', sans-serif; background:#1a1a2e; color:#fff; }}
.presentation {{ width:100vw; height:100vh; display:flex; flex-direction:column; }}
.slide {{ display:none; flex:1; padding:60px; align-items:center; justify-content:center; flex-direction:column; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); }}
.slide.active {{ display:flex; }}
.slide-content {{ max-width:800px; font-size:1.4rem; line-height:1.8; text-align:center; }}
h2 {{ font-size:2.5rem; margin-bottom:30px; color:#e94560; }}
.controls {{ position:fixed; bottom:30px; width:100%; text-align:center; }}
.btn {{ background:#e94560; color:#fff; border:none; padding:12px 30px; border-radius:25px; cursor:pointer; margin:0 10px; font-size:1rem; }}
.btn:hover {{ background:#c73652; }}
.slide-number {{ position:absolute; bottom:80px; right:40px; opacity:0.5; }}
.title-slide {{ font-size:3rem; font-weight:700; }}
</style>
</head>
<body>
<div class="presentation">
    <div class="slide active" id="slide-title">
        <h2 class="title-slide">{title}</h2>
        <p>Gerado por NeuraChat</p>
    </div>
    {slides_html}
</div>
<div class="controls">
    <button class="btn" onclick="prevSlide()">&#8592; Anterior</button>
    <button class="btn" onclick="nextSlide()">Proximo &#8594;</button>
</div>
<script>
let current = 0;
const slides = document.querySelectorAll('.slide');
function showSlide(n) {{
    slides.forEach(s => s.classList.remove('active'));
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
}}
function nextSlide() {{ showSlide(current + 1); }}
function prevSlide() {{ showSlide(current - 1); }}
document.addEventListener('keydown', e => {{
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
}});
</script>
</body>
</html>"""
    b64 = base64.b64encode(html.encode("utf-8")).decode()
    return {"filename": f"{filename}.html", "content_b64": b64, "type": "slide", "mime": "text/html"}

def _create_spreadsheet_html(filename, title, content):
    """Cria planilha HTML"""
    rows = [r for r in content.split("\n") if r.strip()]
    table_rows = ""
    for i, row in enumerate(rows[:50]):
        cells = row.split("|") if "|" in row else row.split(",")
        tag = "th" if i == 0 else "td"
        cells_html = "".join(f"<{tag}>{c.strip()}</{tag}>" for c in cells)
        table_rows += f"<tr>{cells_html}</tr>"
    
    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>{title}</title>
<style>
body {{ font-family: 'Segoe UI', sans-serif; background:#f5f5f5; padding:20px; }}
h1 {{ color:#333; }} 
table {{ border-collapse:collapse; width:100%; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,0.1); border-radius:8px; overflow:hidden; }}
th {{ background:#4a90e2; color:#fff; padding:12px 16px; text-align:left; }}
td {{ padding:10px 16px; border-bottom:1px solid #eee; }}
tr:hover td {{ background:#f0f7ff; }}
</style></head>
<body><h1>{title}</h1>
<table><tbody>{table_rows}</tbody></table>
<p style="color:#999;margin-top:20px;font-size:0.85rem">Gerado por NeuraChat</p>
</body></html>"""
    b64 = base64.b64encode(html.encode("utf-8")).decode()
    return {"filename": f"{filename}.html", "content_b64": b64, "type": "spreadsheet", "mime": "text/html"}