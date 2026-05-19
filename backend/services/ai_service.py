import os
from dotenv import load_dotenv
load_dotenv()

from groq import Groq

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

async def chat_with_ai(messages: list, system_prompt: str = None, mode: str = "chat") -> str:
    """
    messages: lista de {role, content}
    mode: "chat" | "code"
    """
    if mode == "code":
        base_system = (
            "Voce e um assistente especialista em programacao de alto nivel. "
            "Sempre formate codigo em blocos markdown com a linguagem especificada. "
            "Explique o codigo linha a linha quando pedido. "
            "Sugira melhorias e boas praticas. "
            "Quando criar estrutura de projeto, liste todos os arquivos e seus conteudos completos."
        )
    else:
        base_system = (
            "Voce e NeuraChat, uma IA avancada, inteligente e prestativa. "
            "Responda sempre em portugues do Brasil de forma clara e objetiva. "
            "Voce tem acesso a conhecimento amplo e pode ajudar com qualquer tarefa."
        )

    if system_prompt:
        base_system = system_prompt + "\n\n" + base_system

    groq_messages = [{"role": "system", "content": base_system}]
    for m in messages:
        groq_messages.append({"role": m["role"], "content": m["content"]})

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=groq_messages,
        max_tokens=4096,
        temperature=0.7,
    )
    return response.choices[0].message.content


async def generate_code(messages: list, language: str = "", project_context: str = "") -> dict:
    """Modo especial para aba de codigo - retorna codigo estruturado"""
    system = f"""Voce e um programador senior especialista. 
Linguagem principal: {language if language else 'qualquer'}.
{f'Contexto do projeto: {project_context}' if project_context else ''}

Regras:
1. Sempre coloque codigo em blocos ```linguagem ... ```
2. Para estruturas de projeto, use formato JSON alem do codigo:
   {{
     "files": [
       {{"path": "caminho/arquivo.ext", "content": "conteudo completo"}},
       ...
     ],
     "description": "descricao do que foi criado"
   }}
3. Explique cada parte importante
4. Sugira proximos passos"""

    result = await chat_with_ai(messages, system_prompt=system, mode="code")
    return {"response": result}