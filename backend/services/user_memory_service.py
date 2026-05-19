"""
Servico de memoria/aprendizado por usuario.
Armazena preferencias e contexto de cada usuario no Firestore.
"""
import os
import json
from datetime import datetime

# Tenta usar Firestore, cai para arquivo local se nao configurado
def get_firestore():
    try:
        import firebase_admin
        from firebase_admin import firestore
        return firestore.client()
    except:
        return None

def load_local_memory(user_id: str) -> dict:
    path = f"data/memory_{user_id}.json"
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except:
        return {"preferences": {}, "history_summary": "", "topics": []}

def save_local_memory(user_id: str, memory: dict):
    import os
    os.makedirs("data", exist_ok=True)
    path = f"data/memory_{user_id}.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(memory, f, ensure_ascii=False, indent=2)

async def get_user_memory(user_id: str) -> dict:
    db = get_firestore()
    if db:
        try:
            doc = db.collection("user_memory").document(user_id).get()
            if doc.exists:
                return doc.to_dict()
        except:
            pass
    return load_local_memory(user_id)

async def update_user_memory(user_id: str, message: str, response: str):
    """Atualiza memoria do usuario com base na conversa"""
    memory = await get_user_memory(user_id)
    
    # Extrai topicos da mensagem (simples)
    topics = memory.get("topics", [])
    keywords = [w for w in message.lower().split() if len(w) > 4][:3]
    topics.extend(keywords)
    memory["topics"] = list(set(topics))[-20:]  # max 20 topicos
    memory["last_interaction"] = datetime.now().isoformat()
    memory["total_messages"] = memory.get("total_messages", 0) + 1
    
    db = get_firestore()
    if db:
        try:
            db.collection("user_memory").document(user_id).set(memory)
            return
        except:
            pass
    save_local_memory(user_id, memory)

async def build_user_context(user_id: str) -> str:
    """Constroi contexto personalizado para a IA"""
    memory = await get_user_memory(user_id)
    topics = memory.get("topics", [])
    total = memory.get("total_messages", 0)
    
    if total == 0:
        return ""
    
    return f"Este usuario ja fez {total} mensagens. Topicos de interesse: {', '.join(topics[:10])}."